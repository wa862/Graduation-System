package com.interviewmind;

import static com.interviewmind.Base.*;

import java.util.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user-error-questions")
class Mistakes extends Base {
  String owner() {
    return uid(true).toString();
  }

  void same(String user) {
    if (!owner().equals(user)) throw new Failure(403, "无权访问");
  }

  @GetMapping("/user/{user}")
  Object list(@PathVariable String user) {
    same(user);
    var records =
        rows("SELECT * FROM user_error_questions WHERE user_id=? ORDER BY error_time DESC", user);
    var details = new HashMap<String, Map<String, Object>>();
    for (var q :
        rows(
            "SELECT q.id,q.content,q.explanation,c.name FROM questions q LEFT JOIN"
                + " question_categories c ON q.category_id=c.id WHERE q.id IN (SELECT question_id"
                + " FROM user_error_questions WHERE user_id=?)",
            user)) details.put(str(q, "id"), q);
    var options =
        rows(
            "SELECT question_id,option_text,is_correct FROM question_options WHERE question_id IN"
                + " (SELECT question_id FROM user_error_questions WHERE user_id=?) ORDER BY id",
            user);
    for (var q : details.values())
      q.put(
          "options",
          options.stream().filter(o -> o.get("question_id").equals(q.get("id"))).toList());
    for (var r : records) r.put("question", details.get(str(r, "question_id")));
    return records;
  }

  @GetMapping("/{id}")
  Map<String, Object> get(@PathVariable long id) {
    return one("SELECT * FROM user_error_questions WHERE user_id=? AND id=?", owner(), id);
  }

  @GetMapping("/check/{user}/{qid}")
  Object checkError(@PathVariable String user, @PathVariable String qid) {
    same(user);
    var r = rows("SELECT * FROM user_error_questions WHERE user_id=? AND question_id=?", user, qid);
    return map("exists", !r.isEmpty(), "record", r.isEmpty() ? null : r.get(0));
  }

  @PostMapping({"", "/"})
  @Transactional
  @ResponseStatus(org.springframework.http.HttpStatus.CREATED)
  public Object add(@RequestBody Map<String, Object> b) {
    if (b.get("user_id") != null) same(str(b, "user_id"));
    db.update(
        "INSERT INTO"
            + " user_error_questions(user_id,question_id,user_answer,error_time,ai_explanation)"
            + " VALUES(?,?,?,NOW(),?)",
        owner(),
        required(b, "question_id"),
        required(b, "user_answer"),
        b.get("ai_explanation"));
    return get(db.queryForObject("SELECT LAST_INSERT_ID()", Long.class));
  }

  @PutMapping("/{id}/explanation")
  @Transactional
  public Object edit(@PathVariable long id, @RequestBody Map<String, Object> b) {
    db.update(
        "UPDATE user_error_questions SET"
            + " user_answer=COALESCE(NULLIF(?,''),user_answer),ai_explanation=COALESCE(?,ai_explanation),resolved=COALESCE(?,resolved)"
            + " WHERE user_id=? AND id=?",
        b.get("user_answer"),
        b.get("ai_explanation"),
        b.get("resolved"),
        owner(),
        id);
    return get(id);
  }

  @DeleteMapping("/{id}")
  Object remove(@PathVariable long id) {
    get(id);
    db.update("DELETE FROM user_error_questions WHERE user_id=? AND id=?", owner(), id);
    return map("message", "移除成功");
  }

  @DeleteMapping("/user/{user}")
  Object clear(@PathVariable String user) {
    same(user);
    return map(
        "message",
        "清空成功",
        "affectedRows",
        db.update("DELETE FROM user_error_questions WHERE user_id=?", user));
  }
}

@RestController
@RequestMapping("/api/admin/error-records")
class Records extends Base {
  @GetMapping({"", "/"})
  Object list(
      @RequestParam(defaultValue = "1") int page,
      @RequestParam(defaultValue = "20") int limit,
      @RequestParam(defaultValue = "") String search) {
    admin();
    check(page > 0 && limit > 0 && limit <= 500);
    String sql =
        " FROM user_error_questions e LEFT JOIN users u ON u.ID=e.user_id WHERE CONCAT_WS('"
            + " ',u.username,e.user_id,e.question_id,e.user_answer,e.ai_explanation) LIKE ?";
    String pattern = "%" + search + "%";
    int n = count("SELECT COUNT(*)" + sql, pattern);
    return map(
        "total",
        n,
        "records",
        rows(
            "SELECT e.*,u.username userName"
                + sql
                + " ORDER BY error_time DESC,e.id DESC LIMIT ? OFFSET ?",
            pattern,
            limit,
            (page - 1L) * limit),
        "page",
        page,
        "limit",
        limit,
        "totalPages",
        (n + limit - 1) / limit);
  }

  @GetMapping("/statistics")
  Object stats() {
    admin();
    return map(
        "totalErrors",
        count("SELECT COUNT(*) FROM user_error_questions"),
        "userCount",
        count("SELECT COUNT(DISTINCT user_id) FROM user_error_questions"),
        "topErrorQuestions",
        rows(
            "SELECT question_id questionId,COUNT(*) errorCount FROM user_error_questions GROUP BY"
                + " question_id ORDER BY errorCount DESC LIMIT 10"),
        "dailyTrend",
        rows(
            "SELECT DATE(error_time) date,COUNT(*) count FROM user_error_questions WHERE"
                + " error_time>=CURDATE()-INTERVAL 6 DAY GROUP BY DATE(error_time) ORDER BY date"));
  }

  @GetMapping("/{id}")
  Object get(@PathVariable long id) {
    admin();
    return map("record", one("SELECT * FROM user_error_questions WHERE id=?", id));
  }

  @DeleteMapping("/batch")
  @Transactional
  public Object batch(@RequestBody Map<String, List<Long>> b) {
    admin();
    var ids = b.get("ids");
    check(ids != null && !ids.isEmpty());
    return map(
        "message",
        "批量删除成功",
        "affectedRows",
        db.update(
            "DELETE FROM user_error_questions WHERE id IN ("
                + String.join(",", Collections.nCopies(ids.size(), "?"))
                + ")",
            ids.toArray()));
  }

  @DeleteMapping("/all")
  Object clear() {
    admin();
    return map("message", "清空成功", "affectedRows", db.update("DELETE FROM user_error_questions"));
  }

  @DeleteMapping("/{id}")
  Object remove(@PathVariable long id) {
    admin();
    return map(
        "message",
        "删除成功",
        "affectedRows",
        db.update("DELETE FROM user_error_questions WHERE id=?", id));
  }
}
