package com.interviewmind;

import java.util.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/recruit")
class Recruiting extends Base {
  static String value(Map<String,Object> body,String field,int max){
    String text=required(body,field).strip();
    check(text.length()<=max);
    return text;
  }

  @GetMapping("/companies")
  Object companies(){
    admin();
    return rows("SELECT * FROM recruiting_company ORDER BY state='待审核' DESC, submitted DESC");
  }

  @PostMapping("/companies/{owner}")
  Object review(@PathVariable int owner,@RequestBody Map<String,Object> b){
    admin();
    String state=str(b,"state");
    check(Set.of("已通过","已退回").contains(state) && uid(true)!=owner);
    check(db.update("UPDATE recruiting_company SET state=?,reviewer=?,reviewed=NOW() WHERE owner_id=? AND state='待审核'",
        state,uid(true),owner)==1);
    return map("success",true);
  }

  @PostMapping("/company")
  @Transactional
  public Object applyCompany(@RequestBody Map<String,Object> b){
    long user=uid(true);
    String name=value(b,"name",180), code=value(b,"credential",80), contact=value(b,"contact",120);
    if(count("SELECT COUNT(*) FROM recruiting_company WHERE owner_id=?",user)==0)
      db.update("INSERT INTO recruiting_company(owner_id,name,credential,contact) VALUES(?,?,?,?)",user,name,code,contact);
    else check(db.update("""
        UPDATE recruiting_company SET name=?,credential=?,contact=?,state='待审核',reviewer=NULL,reviewed=NULL,submitted=NOW()
        WHERE owner_id=? AND state='已退回'
        """,name,code,contact,user)==1);
    return map("success",true);
  }

  @GetMapping("/workspace")
  Object workspace(){
    long user=uid(true);
    var company=rows("SELECT * FROM recruiting_company WHERE owner_id=?",user);
    if(company.isEmpty())return map("company",null);
    if(!"已通过".equals(company.get(0).get("state")))return map("company",company.get(0));
    return map("company",company.get(0),"jobs",rows("""
      SELECT j.id,j.title,j.city,r.salary,j.active FROM recruiting_job r JOIN job_posting j ON j.id=r.job_id
      WHERE r.owner_id=? ORDER BY j.id DESC
      """,user),"applications",rows("""
      SELECT a.*,j.title FROM recruiting_application a JOIN recruiting_job r ON r.job_id=a.job_id
      JOIN job_posting j ON j.id=r.job_id WHERE r.owner_id=? ORDER BY a.id DESC
      """,user));
  }

  @PostMapping("/jobs")
  @Transactional
  public Object publish(@RequestBody Map<String,Object> b){
    long user=uid(true);
    var company=rows("SELECT name FROM recruiting_company WHERE owner_id=? AND state='已通过'",user);
    if(company.isEmpty())throw new Failure(403,"企业尚未通过审核");
    db.update("""
        INSERT INTO job_posting(source,external_id,title,company,city,description,published_at)
        VALUES('企业直招',UUID(),?,?,?,?,NOW())
        """,value(b,"title",150),company.get(0).get("name"),value(b,"city",80),value(b,"description",5000));
    long id=db.queryForObject("SELECT LAST_INSERT_ID()",Long.class);
    db.update("INSERT INTO recruiting_job(job_id,owner_id,salary) VALUES(?,?,?)",id,user,value(b,"salary",60));
    return map("id",id);
  }

  @PostMapping("/jobs/{id}/close")
  Object close(@PathVariable long id){
    check(db.update("""
      UPDATE job_posting j JOIN recruiting_job r ON r.job_id=j.id SET j.active=0
      WHERE j.id=? AND r.owner_id=? AND j.active=1
      """,id,uid(true))==1);
    return map("success",true);
  }

  @GetMapping("/board")
  Object board(){
    long user=uid(true);
    return map("jobs",rows("""
      SELECT j.id,j.title,j.company,j.city,j.description,r.salary FROM job_posting j
      JOIN recruiting_job r ON r.job_id=j.id WHERE j.active=1 AND r.owner_id<>?
      AND (j.expires_at IS NULL OR j.expires_at>NOW()) AND j.published_at<=NOW()
      ORDER BY j.id DESC
      """,user),"applications",rows("""
      SELECT a.id,a.job_id,a.state,a.score,a.feedback,a.location,DATE_FORMAT(a.meeting,'%Y-%m-%d %H:%i') meeting,
      j.company,j.title FROM recruiting_application a JOIN job_posting j ON j.id=a.job_id
      WHERE a.candidate=? ORDER BY a.id DESC
      """,user));
  }

  @PostMapping("/jobs/{id}/apply")
  @Transactional
  public Object apply(@PathVariable long id,@RequestBody Map<String,Object> b){
    long user=uid(true);
    if(rows("""
      SELECT j.id FROM job_posting j JOIN recruiting_job r ON r.job_id=j.id
      WHERE j.id=? AND r.owner_id<>? AND j.active=1 AND j.published_at<=NOW()
      AND (j.expires_at IS NULL OR j.expires_at>NOW()) FOR UPDATE
      """,id,user).isEmpty())throw new Failure(409,"该岗位已不可投递");
    db.update("INSERT INTO recruiting_application(job_id,candidate,applicant,contact,resume) VALUES(?,?,?,?,?)",
        id,user,value(b,"applicant",60),value(b,"contact",120),value(b,"resume",5000));
    return map("id",db.queryForObject("SELECT LAST_INSERT_ID()",Long.class));
  }

  @PostMapping("/applications/{id}")
  Object update(@PathVariable long id,@RequestBody Map<String,Object> b){
    long user=uid(true);
    String state=required(b,"state");
    String owned="UPDATE recruiting_application a JOIN recruiting_job r ON r.job_id=a.job_id ";
    int changed=switch(state){
      case "已确认","已婉拒" -> db.update("""
        UPDATE recruiting_application SET state=? WHERE id=? AND candidate=? AND state='已邀约'
        """,state,id,user);
      case "已邀约" -> {
        String time=value(b,"meeting",16);
        check(time.matches("[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}"));
        yield db.update(owned+"""
          SET a.state=?,a.meeting=?,a.location=? WHERE a.id=? AND r.owner_id=? AND a.state='已投递'
          AND CAST(? AS DATETIME)>NOW()
          """,state,time,value(b,"location",255),id,user,time);
      }
      case "已通过","未通过" -> {
        int score=num(required(b,"score"));
        check(score>=0 && score<=100);
        yield db.update(owned+"""
          SET a.state=?,a.score=?,a.feedback=? WHERE a.id=? AND r.owner_id=? AND a.state='已确认'
          """,state,score,value(b,"feedback",2000),id,user);
      }
      default -> 0;
    };
    if(changed!=1)throw new Failure(409,"请检查操作权限、当前进度和邀约时间");
    return map("success",true);
  }

  @GetMapping("/metrics")
  Object metrics(){
    return map("counts",one("""
      SELECT (SELECT COUNT(*) FROM users) usersCount,(SELECT COUNT(*) FROM mind_attempt) attempts,
      (SELECT COUNT(*) FROM mind_topic) topics,(SELECT COUNT(*) FROM smart_interview_questions) questions,
      (SELECT COUNT(*) FROM recruiting_company WHERE state='已通过') companies,
      (SELECT COUNT(*) FROM recruiting_job r JOIN job_posting j ON j.id=r.job_id WHERE j.active=1
       AND (j.expires_at IS NULL OR j.expires_at>NOW()) AND j.published_at<=NOW()) jobs,
      COUNT(*) applications,COUNT(meeting) invites,COUNT(score) reviews,
      COUNT(CASE WHEN state='已通过' THEN 1 END) passed FROM recruiting_application
      """),"trend",rows("""
      WITH RECURSIVE dates AS (SELECT CURDATE()-INTERVAL 6 DAY d UNION ALL
        SELECT d+INTERVAL 1 DAY FROM dates WHERE d<CURDATE())
      SELECT DATE_FORMAT(d,'%m/%d') label,COUNT(a.id) n FROM dates LEFT JOIN mind_attempt a
      ON a.created_at>=d AND a.created_at<d+INTERVAL 1 DAY GROUP BY d ORDER BY d
      """),"modules",rows("""
      SELECT q.module label,COUNT(*) n FROM mind_attempt a JOIN smart_interview_questions q
      ON q.id=a.question_id GROUP BY q.module ORDER BY n DESC LIMIT 6
      """));
  }
}
