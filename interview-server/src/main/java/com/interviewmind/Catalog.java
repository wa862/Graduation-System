package com.interviewmind;

import static com.interviewmind.Base.*;

import java.util.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
class Catalog extends Base {
  static final Map<String, String> tables =
      Map.of(
          "java-questions",
          "java_interview_questions",
          "database-questions",
          "database_interview_questions",
          "algorithm-questions",
          "algorithm_interview_questions",
          "question-db",
          "question_db",
          "question-os",
          "`questions-os`",
          "question-os-new",
          "`questions-os`",
          "question-tags",
          "question_tags",
          "question-options",
          "question_options",
          "question-categories",
          "question_categories");
  static final String ROOT =
      "/{kind:java-questions|database-questions|algorithm-questions|question-db|question-os|question-os-new|question-tags|question-options|question-categories}";
  static final String WRITE =
      "/{kind:question-tags|question-categories|question-options|question-os-new}";

  @GetMapping({ROOT, ROOT + "/", ROOT + "/{id}", ROOT + "/{filter}/{id}"})
  Object get(
      @PathVariable String kind,
      @PathVariable(required = false) String filter,
      @PathVariable(required = false) String id) {
    String sql = "SELECT * FROM " + tables.get(kind);
    if (filter != null) {
      String col =
          Map.of(
                  "chapter",
                  "chapter",
                  "type",
                  "question_type",
                  "category",
                  "category",
                  "level",
                  "star_level",
                  "by-question",
                  "question_id")
              .get(filter);
      check(col != null);
      return rows(sql + " WHERE " + col + "=?", id);
    }
    if (id != null) return one(sql + " WHERE id=?", id);
    var list = rows(sql + " ORDER BY id");
    return Set.of("question-db", "question-os").contains(kind)
        ? map("success", true, "questions", list)
        : list;
  }

  @GetMapping("/interview/questions/categories")
  Object categories() {
    return map(
        "success",
        true,
        "categories",
        db.queryForList(
            "SELECT question_type FROM question_db UNION SELECT question_type FROM `questions-os`",
            String.class));
  }

  @GetMapping({"/interview/questions/type/{category}", "/interview/questions/random"})
  Object interview(
      @PathVariable(required = false) String category,
      @RequestParam(defaultValue = "all") String type,
      @RequestParam(defaultValue = "10") int count) {
    String t = category == null ? type : category;
    var list = new ArrayList<Map<String, Object>>();
    for (String table : List.of("question_db", "`questions-os`"))
      list.addAll(rows("SELECT * FROM " + table + " WHERE ?='all' OR question_type=?", t, t));
    if (category == null) {
      Collections.shuffle(list);
      list.subList(Math.min(list.size(), Math.max(0, count)), list.size()).clear();
    }
    return map("success", true, "questions", list);
  }

  @PostMapping({WRITE, WRITE + "/"})
  @Transactional
  @ResponseStatus(org.springframework.http.HttpStatus.CREATED)
  public Object create(@PathVariable String kind, @RequestBody Map<String, Object> b) {
    admin();
    return save(kind, b, null);
  }

  @PostMapping("/question-options/batch")
  @Transactional
  @ResponseStatus(org.springframework.http.HttpStatus.CREATED)
  public Object batch(@RequestBody List<Map<String, Object>> list) {
    admin();
    return list.stream().map(b -> save("question-options", b, null)).toList();
  }

  @PutMapping(WRITE + "/{id}")
  @Transactional
  public Object update(
      @PathVariable String kind, @PathVariable long id, @RequestBody Map<String, Object> b) {
    admin();
    return save(kind, b, id);
  }

  Object save(String kind, Map<String, Object> b, Long id) {
    String table = tables.get(kind);
    var cols =
        switch (kind) {
          case "question-options" -> List.of("question_id", "option_text", "is_correct");
          case "question-os-new" ->
              List.of("question_type", "question_content", "answer", "chapter");
          default -> List.of("name");
        };
    var fields = new ArrayList<>(cols.stream().filter(b::containsKey).toList());
    check(!fields.isEmpty());
    var args = new ArrayList<Object>(fields.stream().map(b::get).toList());
    if (id == null) {
      fields.add(kind.equals("question-os-new") ? "created_time" : "created_at");
      db.update(
          "INSERT INTO "
              + table
              + " ("
              + String.join(",", fields)
              + ") VALUES ("
              + "?,".repeat(args.size())
              + "NOW())",
          args.toArray());
      id = db.queryForObject("SELECT LAST_INSERT_ID()", Long.class);
    } else {
      args.add(id);
      db.update(
          "UPDATE " + table + " SET " + String.join("=?,", fields) + "=? WHERE id=?",
          args.toArray());
    }
    return one("SELECT * FROM " + table + " WHERE id=?", id);
  }

  @DeleteMapping({WRITE + "/{id}", WRITE + "/by-question/{id}"})
  Object delete(@PathVariable String kind, @PathVariable String id) {
    admin();
    boolean all = request.getRequestURI().contains("/by-question/");
    check(!all || kind.equals("question-options"));
    return map(
        "affectedRows",
        db.update(
            "DELETE FROM " + tables.get(kind) + " WHERE " + (all ? "question_id" : "id") + "=?",
            id),
        "message",
        "删除成功");
  }
}
