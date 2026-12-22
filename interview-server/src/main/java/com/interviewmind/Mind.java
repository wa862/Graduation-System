package com.interviewmind;

import static com.interviewmind.Base.*;

import java.util.*;
import java.util.stream.Collectors;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/mind")
class Mind extends Base {
  @org.springframework.beans.factory.annotation.Autowired TopicGraph graphStore;
  @GetMapping("/showcase")
  Object showcase() {
    return rows(
        """
SELECT u.username,q.module,COUNT(*) attempts,SUM(a.kind='interview') interviews,
ROUND(AVG(IF(a.kind='interview',a.score,NULL)),1) average,
(SELECT COUNT(*) FROM user_error_questions e WHERE e.user_id=CAST(u.ID AS CHAR CHARACTER SET utf8mb4) COLLATE utf8mb4_0900_ai_ci) errors
FROM users u JOIN mind_attempt a ON a.uid=u.ID JOIN smart_interview_questions q ON q.id=a.question_id
WHERE u.email REGEXP '^profile[0-9]+@showcase[.]interviewmind[.]invalid$' AND u.username=CONCAT('专项演示_',q.module)
GROUP BY u.ID,u.username,q.module ORDER BY u.ID
""");
  }

  record Question(int id, String module, String role, String title, int difficulty) {}

  record Attempt(int id, int score, boolean interview, long time) {}

  @GetMapping({"", "/"})
  Object graph() {
    Long user = uid(false);
    String name =
        user == null ? "" : str(one("SELECT username FROM users WHERE ID=?", user), "username");
    var topics = rows("SELECT * FROM mind_topic ORDER BY id");
    Map<Integer,List<Integer>> parents=new HashMap<>();
    for(var edge:rows("SELECT topic_id,prerequisite_id FROM mind_topic_dependency ORDER BY prerequisite_id"))
      parents.computeIfAbsent(num(edge.get("topic_id")),k->new ArrayList<>()).add(num(edge.get("prerequisite_id")));
    for(var t:topics)t.put("parents",parents.getOrDefault(num(t.get("id")),List.of()));
    var dependencies=graphStore.ancestors(topics);
    var bank =
        db.query(
            "SELECT id,module,role,question,difficulty FROM smart_interview_questions ORDER BY id",
            (r, n) ->
                new Question(
                    r.getInt(1), r.getString(2), r.getString(3), r.getString(4), r.getInt(5)));
    var history =
        db.query(
            "SELECT question_id,score,kind,created_at FROM mind_attempt WHERE uid=? ORDER BY id"
                + " DESC",
            (r, n) ->
                new Attempt(
                    r.getInt(1),
                    r.getInt(2),
                    "interview".equals(r.getString(3)),
                    r.getTimestamp(4).getTime()),
            user);
    Map<Integer, Attempt> latest = new HashMap<>();
    for (var a : history) latest.putIfAbsent(a.id, a);
    Map<Object, Integer> levels = new HashMap<>();
    Map<Object, List<Question>> pools = new HashMap<>();
    int max = 0;
    String preferred = null;
    for (var t : topics) {
      String keyword = str(t, "keyword").toLowerCase(Locale.ROOT);
      var pool =
          bank.stream()
              .filter(
                  q ->
                      q.module.equals(t.get("module"))
                          && q.title.toLowerCase(Locale.ROOT).contains(keyword))
              .toList();
      pools.put(t.get("id"), pool);
      var ids = pool.stream().map(Question::id).collect(Collectors.toSet());
      var records = history.stream().filter(a -> ids.contains(a.id)).toList();
      int done = (int) ids.stream().filter(latest::containsKey).count();
      double recent = records.stream().limit(5).mapToInt(Attempt::score).average().orElse(0);
      double interview =
          records.stream()
              .filter(Attempt::interview)
              .mapToInt(Attempt::score)
              .average()
              .orElse(recent);
      double accuracy =
          100.0 * records.stream().filter(a -> a.score >= 70).count() / Math.max(1, records.size());
      int mastery =
          (int)
              Math.round(
                  .35 * accuracy
                      + .25 * interview
                      + .25 * recent
                      + 15.0 * done / Math.max(1, pool.size()));
      levels.put(t.get("id"), mastery);
      t.putAll(map("mastery", done == 0 ? null : mastery, "done", done, "total", pool.size()));
      if (max < Integer.MAX_VALUE && name.equals("专项演示_" + t.get("module"))) {
        max = Integer.MAX_VALUE;
        preferred = str(t, "job");
      }
      if (done > max) {
        max = done;
        preferred = str(t, "job");
      }
    }
    long now = System.currentTimeMillis();
    for (var t : topics) {
      int mastery = levels.get(t.get("id"));
      var missing=dependencies.getOrDefault(num(t.get("id")),List.of()).stream()
          .filter(parent->levels.getOrDefault(parent,0)<70).toList();
      t.put("missingPrerequisites",missing);
      boolean ready = missing.isEmpty();
      int level = 1 + Math.round(mastery / 25f);
      var picks =
          pools.get(t.get("id")).stream()
              .map(
                  q -> {
                    Attempt a = latest.get(q.id);
                    double urgency = a == null ? 1 : Math.min(1, (now - a.time) / 604800000.0);
                    double rank =
                        35 * (1 - mastery / 100.0)
                            + (q.role.equals(t.get("job")) ? 25 : 15)
                            + (ready ? 20 : 0)
                            + 10 * (1 - Math.abs(level - q.difficulty) / 4.0)
                            + 10 * urgency;
                    return map(
                        "id",
                        q.id,
                        "title",
                        q.title,
                        "rank",
                        Math.round(rank * 100) / 100.0,
                        "last",
                        a == null ? null : a.score);
                  })
              .sorted(
                  Comparator.<Map<String, Object>>comparingDouble(m -> (double) m.get("rank"))
                      .reversed())
              .limit(5)
              .toList();
      t.put("recommendations", picks);
    }
    return map(
        "topics",
        topics,
        "graphEngine","Neo4j",
        "preferredJob",
        preferred,
        "loggedIn",
        user != null,
        "modules",
        bank.stream().map(Question::module).distinct().toList());
  }

  @PostMapping({"", "/"})
  @Transactional
  public Object save(@RequestBody Map<String, Object> b) {
    admin();
    String job = required(b, "job").trim(),
        topic = required(b, "topic").trim(),
        mod = required(b, "module"),
        word = str(b, "keyword");
    Object id = b.get("id"), parent = b.get("prerequisite");
    check(
        count(
                "SELECT COUNT(*) FROM smart_interview_questions WHERE module=? AND"
                    + " LOCATE(?,question)>0",
                mod,
                word)
            > 0);
    var selected=new LinkedHashSet<Integer>();
    if(b.get("parents") instanceof List<?> ids) ids.forEach(x->selected.add(num(x)));
    else if(parent!=null) selected.add(num(parent));
    parent=selected.stream().findFirst().orElse(null);
    for(int candidate:selected)
      check(
          count(
                  "SELECT COUNT(*) FROM mind_topic WHERE id=? AND job=? AND id<?",
                  candidate,
                  job,
                  id == null ? Integer.MAX_VALUE : id)
              > 0);
    if (id == null)
      db.update(
          "INSERT INTO mind_topic(job,topic,module,keyword,prerequisite) VALUES(?,?,?,?,?)",
          job,
          topic,
          mod,
          word,
          parent);
    else {
      check(count("SELECT COUNT(*) FROM mind_topic_dependency d JOIN mind_topic t ON t.id=d.topic_id WHERE d.prerequisite_id=? AND t.job<>?", id, job) == 0);
      check(
          db.update(
                  "UPDATE mind_topic SET job=?,topic=?,module=?,keyword=?,prerequisite=? WHERE"
                      + " id=?",
                  job,
                  topic,
                  mod,
                  word,
                  parent,
                  id)
              > 0);
    }
    if(id==null) id=db.queryForObject("SELECT LAST_INSERT_ID()",Long.class);
    db.update("DELETE FROM mind_topic_dependency WHERE topic_id=?",id);
    for(int p:selected) db.update("INSERT INTO mind_topic_dependency(topic_id,prerequisite_id) VALUES(?,?)",id,p);
    return map("success", true);
  }
}
