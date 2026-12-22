package com.interviewmind;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.test.context.jdbc.Sql;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import org.springframework.beans.factory.annotation.Value;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ManagementIT {
  @Autowired MockMvc mvc;
  @Autowired JdbcTemplate db;
  @Autowired ObjectMapper mapper;
  @Value("${JWT_SECRET}") String secret;

  @Test void review() throws Exception {
    db.update("INSERT INTO users(username,password_hash,email,role,created_at,updated_at) VALUES(UUID(),'disabled',CONCAT(UUID(),'@example.invalid'),'admin',NOW(),NOW())");
    long id=db.queryForObject("SELECT LAST_INSERT_ID()",Long.class);
    String auth="Bearer "+JWT.create().withClaim("ID",id).sign(Algorithm.HMAC256(secret));
    int q=db.queryForObject("SELECT id FROM smart_interview_questions LIMIT 1",Integer.class);
    db.update("DELETE FROM interview_rubric WHERE question_id=?",q);
    db.update("INSERT INTO interview_rubric(question_id,point,weight,synonyms) VALUES(?,'cache',3,JSON_ARRAY('缓存')),(?,'disk',1,NULL)",q,q);
    String path="/api/smart-interview/questions/";
    mvc.perform(post(path+"ai-interviewer").header("Authorization",auth).contentType("application/json")
        .content(mapper.writeValueAsString(Base.map("questionId",q,"answer","缓存"))))
        .andExpect(status().isOk()).andExpect(jsonPath("$.score").value(60));
    mvc.perform(get(path+"history").header("Authorization",auth)).andExpect(status().isOk())
        .andExpect(jsonPath("$[0].answer").value("缓存"));
    long other=db.queryForObject("SELECT ID FROM users WHERE ID<>? LIMIT 1",Long.class,id);
    String second="Bearer "+JWT.create().withClaim("ID",other).sign(Algorithm.HMAC256(secret));
    mvc.perform(get(path+"history").header("Authorization",second)).andExpect(status().isOk())
        .andExpect(jsonPath("$[?(@.answer == '缓存')]").isEmpty());
    mvc.perform(get(path+"jobs").param("role","前端开发")).andExpect(status().isOk());
  }

  String actor(String role){
    db.update("INSERT INTO users(username,password_hash,email,role,created_at,updated_at) VALUES(UUID(),'disabled',CONCAT(UUID(),'@example.invalid'),?,NOW(),NOW())",role);
    long id=db.queryForObject("SELECT LAST_INSERT_ID()",Long.class);
    return "Bearer "+JWT.create().withClaim("ID",id).sign(Algorithm.HMAC256(secret));
  }

  com.fasterxml.jackson.databind.JsonNode send(String user,String path,int code,Object... fields) throws Exception {
    var result=mvc.perform(post("/api/recruit/"+path).header("Authorization",user).contentType("application/json")
      .content(mapper.writeValueAsBytes(Base.map(fields)))).andExpect(status().is(code)).andReturn();
    return mapper.readTree(result.getResponse().getContentAsByteArray());
  }

  @Test void recruiting() throws Exception {
    String admin=actor("admin"), owner=actor("user");
    long id=db.queryForObject("SELECT LAST_INSERT_ID()",Long.class);
    String candidate=actor("user"),other=actor("user");
    send(owner,"company",200,"name","企业","credential","A","contact","HR");
    send(owner,"jobs",403);
    send(other,"companies/"+id,403,"state","已通过");
    send(admin,"companies/"+id,200,"state","已通过");
    long job=send(owner,"jobs",200,"title","Java","description","开发","salary","面议","city","北京").get("id").asLong();
    String apply="jobs/"+job+"/apply";
    long aid=send(candidate,apply,200,"applicant","A","contact","B","resume","C").get("id").asLong();
    send(candidate,apply,400,"applicant","A","contact","B","resume","C");
    mvc.perform(get("/api/recruit/workspace").header("Authorization",other)).andExpect(jsonPath("$.applications").doesNotExist());
    mvc.perform(get("/api/recruit/workspace").header("Authorization",owner)).andExpect(jsonPath("$.applications[0].resume").value("C"));
    String action="applications/"+aid;
    send(other,action,409,"state","已邀约","meeting","2090-01-01T10:00","location","A");
    send(owner,action,200,"state","已邀约","meeting","2090-01-01T10:00","location","A");
    send(other,action,409,"state","已确认");
    send(candidate,action,200,"state","已确认");
    send(owner,action,200,"state","已通过","score",90,"feedback","优秀");
    mvc.perform(get("/api/recruit/board").header("Authorization",candidate)).andExpect(jsonPath("$.applications[0].score").value(90));
    send(owner,"jobs/"+job+"/close",200);
    send(other,apply,409);
    mvc.perform(get("/api/recruit/metrics")).andExpect(status().isOk()).andExpect(jsonPath("$.trend.length()").value(7));
  }

  @Test void catalog() throws Exception {
    db.update("INSERT INTO users(username,password_hash,email,role,created_at,updated_at) VALUES(UUID(),'disabled',CONCAT(UUID(),'@example.invalid'),'admin',NOW(),NOW())");
    var id=db.queryForObject("SELECT LAST_INSERT_ID()",Long.class);
    var auth="Bearer "+JWT.create().withClaim("ID",id).sign(Algorithm.HMAC256(secret));
    for(String path: java.util.List.of("/api/question-categories","/api/question-tags","/api/question-os-new","/api/question-options")){
      String data=mapper.writeValueAsString(Base.map("name",java.util.UUID.randomUUID().toString(),"chapter","A","question_type","问答题","question_content","A","answer","A","question_id",db.queryForObject("SELECT id FROM questions LIMIT 1",String.class),"option_text","A","is_correct",false));
      var r=mvc.perform(post(path).header("Authorization",auth).contentType("application/json").content(data)).andExpect(status().isCreated()).andReturn();
      String url=path+"/"+mapper.readTree(r.getResponse().getContentAsByteArray()).get("id").asLong();
      mvc.perform(put(url).header("Authorization",auth).contentType("application/json").content(data.replace("\"A\"","\"B\"").replace("\"name\":\"","\"name\":\"B"))).andExpect(status().isOk());
      mvc.perform(delete(url).header("Authorization",auth)).andExpect(status().isOk());
      mvc.perform(get(url)).andExpect(status().isNotFound());
    }
    mvc.perform(get("/api/admin/error-records").header("Authorization",auth)).andExpect(status().isOk());
  }
}
