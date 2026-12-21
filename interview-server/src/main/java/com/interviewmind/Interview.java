package com.interviewmind;

import static com.interviewmind.Base.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/smart-interview/questions")
class Interview extends Base {
  @Autowired ObjectMapper json;
  @Autowired Coach coach;
  static final String SELECT =
      "SELECT id,module,role,company_size companySize,company_type"
          + " companyType,difficulty,question,answer,key_points keyPoints,scoring_keywords"
          + " scoringKeywords,source_name sourceName,source_url sourceUrl,source_date"
          + " sourceDate,trend_year trendYear FROM smart_interview_questions";

  Map<String, Object> decode(Map<String, Object> q) {
    for (String k : List.of("keyPoints", "scoringKeywords"))
      try {
        q.put(k, json.readValue(str(q, k), String[].class));
      } catch (Exception e) {
        throw new Failure(500, "题目关键点格式异常");
      }
    return q;
  }

  @GetMapping("/facets")
  Object facets() {
    return map(
        "success",
        true,
        "modules",
        db.queryForList("SELECT DISTINCT module FROM smart_interview_questions", String.class),
        "roles",
        db.queryForList("SELECT DISTINCT role FROM smart_interview_questions", String.class),
        "companySizes",
        List.of("small", "medium", "large"),
        "companyTypes",
        List.of("state_owned", "private", "foreign"));
  }

  @GetMapping({"", "/", "/recommend"})
  Object list(@RequestParam Map<String, String> p) {
    boolean rec = request.getRequestURI().endsWith("recommend");
    int limit = Math.min(100, Math.max(1, num(p.getOrDefault("limit", rec ? "10" : "20")))),
        page = Math.max(1, num(p.getOrDefault("page", "1")));
    String where = " WHERE 1=1";
    var args = new ArrayList<Object>();
    for (var entry :
        Map.of("module", "module", "companySize", "company_size", "companyType", "company_type")
            .entrySet()) {
      if (!str(p, entry.getKey()).isBlank()) {
        where += " AND " + entry.getValue() + "=?";
        args.add(p.get(entry.getKey()));
      }
    }
    if (!rec) {
      where += " AND trend_year=?";
      args.add(p.getOrDefault("year", "2026"));
    }
    if (!str(p, "role").isBlank()) {
      where += " AND role LIKE ?";
      args.add("%" + p.get("role") + "%");
    }
    if (!str(p, "keyword").isBlank()) {
      where += " AND (question LIKE ? OR answer LIKE ? OR module LIKE ? OR role LIKE ?)";
      for (int i = 0; i < 4; i++) args.add("%" + p.get("keyword") + "%");
    }
    int total = count("SELECT COUNT(*) FROM smart_interview_questions" + where, args.toArray());
    args.add(limit);
    args.add((page - 1L) * limit);
    var qs =
        rows(
            SELECT + where + " ORDER BY difficulty DESC,updated_time DESC,id LIMIT ? OFFSET ?",
            args.toArray());
    var modules = new LinkedHashMap<String, Integer>();
    for (var q : qs) modules.merge(str(decode(q), "module"), 1, Integer::sum);
    var hot =
        modules.entrySet().stream()
            .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
            .map(e -> map("name", e.getKey(), "count", e.getValue()))
            .toList();
    return map(
        "success",
        true,
        "questions",
        qs,
        "total",
        total,
        "page",
        page,
        "limit",
        limit,
        "matchProfile",
        map(
            "role",
            str(p, "role"),
            "companySize",
            p.get("companySize"),
            "companyType",
            p.get("companyType"),
            "hotModules",
            hot));
  }

  @PostMapping({"/{id}/score", "/ai-interviewer"})
  Object score(@PathVariable(required = false) Long id, @RequestBody Map<String, Object> b) {
    Object key = id == null ? b.get("questionId") : id;
    var q =
        decode(
            key != null
                ? one(SELECT + " WHERE id=?", key)
                : one(
                    SELECT
                        + " WHERE role LIKE ? AND company_size=? AND company_type=? ORDER BY"
                        + " difficulty DESC LIMIT 1",
                    "%" + str(b, "role") + "%",
                    b.getOrDefault("companySize", "large"),
                    b.getOrDefault("companyType", "private")));
    String answer = str(b, "answer").toLowerCase(Locale.ROOT);
    var words = (String[]) q.get("scoringKeywords");
    List<String> hit = new ArrayList<>(), miss = new ArrayList<>();
    for (String w : words) (answer.contains(w.toLowerCase(Locale.ROOT)) ? hit : miss).add(w);
    int score =
        (int) Math.round(80.0 * hit.size() / Math.max(1, words.length))
            + Math.min(20, answer.length() / 18);
    Long user = uid(false);
    if (id != null && user != null && !answer.isBlank())
      db.update(
          "INSERT INTO mind_attempt(uid,question_id,score,kind) VALUES(?,?,?,?)",
          user,
          id,
          score,
          "practice".equals(b.get("kind")) ? "practice" : "interview");
    String follow = miss.isEmpty() ? "请说明方案的边界和验证方法。" : "请结合项目补充“" + miss.get(0) + "”的应用。";
    String stage = b.getOrDefault("stage", "八股问答").toString();
    String tip =
        switch (stage) {
          case "自我介绍" -> "请简述技术栈和岗位匹配点。";
          case "项目深挖" -> "请说明个人贡献与技术取舍。";
          case "反问总结" -> "你想了解团队的哪些方面？";
          default -> "请从原理和实际场景展开。";
        };
    String speech =
        (answer.isBlank() ? tip : "本次得分 " + score + "，命中 " + hit.size() + " 个关键点。") + follow;
    boolean cloud=id==null && Boolean.TRUE.equals(b.get("cloud"));
    String generated="";
    if(cloud && user!=null && !answer.isBlank()){
      check(answer.length()<=4000 && stage.length()<=50);
      generated=coach.ask(user,json,map("question",q.get("question"),"stage",stage,
          "answer",str(b,"answer"),"missing",miss.stream().limit(4).toList()));
    }
    if(!generated.isBlank())speech=follow=generated;
    return map(
        "success",
        true,
        "score",
        score,
        "level",
        score >= 85 ? "优秀" : score >= 70 ? "合格" : score >= 50 ? "待加强" : "需重练",
        "hitKeywords",
        hit,
        "missedKeywords",
        miss,
        "reference",
        q.get("answer"),
        "suggestions",
        miss.stream().limit(5).map(w -> "补充“" + w + "”相关说明").toList(),
        "question",
        q,
        "interviewer",
        map(
            "name",
            "智面官 Luna",
            "mode",!generated.isBlank()?"云端模型":!cloud?"本地规则":user==null?"未登录 · 本地规则":"云端暂不可用 · 本地规则",
            "stage",
            stage,
            "speech",
            speech,
            "mood",
            score >= 80 ? "认可" : score >= 60 ? "追问" : "提醒",
            "followUp",
            follow));
  }
}
