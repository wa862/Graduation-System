package com.interviewmind;

import static com.interviewmind.Base.*;

import com.auth0.jwt.*;
import com.auth0.jwt.algorithms.Algorithm;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Instant;
import java.util.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class Application {
  public static void main(String[] args) {
    SpringApplication.run(Application.class, args);
  }
}

class Failure extends RuntimeException {
  final int status;

  Failure(int status, String message) {
    super(message);
    this.status = status;
  }
}

@RestControllerAdvice
class Errors {
  @ExceptionHandler(Failure.class)
  ResponseEntity<?> handle(Failure e) {
    return ResponseEntity.status(e.status).body(map("success", false, "message", e.getMessage()));
  }

  @ExceptionHandler({IllegalArgumentException.class, DataIntegrityViolationException.class})
  ResponseEntity<?> invalid(Exception e) {
    return handle(new Failure(400, "数据不完整、重复或存在关联记录"));
  }
}

@CrossOrigin
abstract class Base {
  @Autowired JdbcTemplate db;
  @Autowired HttpServletRequest request;

  @Value("${JWT_SECRET}")
  String secret;

  static Map<String, Object> map(Object... pairs) {
    Map<String, Object> m = new LinkedHashMap<>();
    for (int i = 0; i < pairs.length; i += 2) m.put((String) pairs[i], pairs[i + 1]);
    return m;
  }

  static String str(Map<String, ?> m, String k) {
    return Objects.toString(m.get(k), "");
  }

  static String required(Map<String, ?> m, String k) {
    String value = str(m, k);
    if (value.isBlank()) throw new Failure(400, "请填写 " + k);
    return value;
  }

  static int num(Object o) {
    return Integer.parseInt(o.toString());
  }

  static void check(boolean ok) {
    if (!ok) throw new Failure(400, "参数无效");
  }

  List<Map<String, Object>> rows(String sql, Object... args) {
    return db.queryForList(sql, args);
  }

  Map<String, Object> one(String sql, Object... args) {
    var r = rows(sql, args);
    if (r.isEmpty()) throw new Failure(404, "记录不存在");
    return r.get(0);
  }

  int count(String sql, Object... args) {
    return db.queryForObject(sql, Integer.class, args);
  }

  Long uid(boolean mandatory) {
    String h = request.getHeader("Authorization");
    if (h != null && h.startsWith("Bearer "))
      try {
        Long id =
            JWT.require(Algorithm.HMAC256(secret))
                .build()
                .verify(h.substring(7))
                .getClaim("ID")
                .asLong();
        if (id != null && count("SELECT COUNT(*) FROM users WHERE ID=?", id) > 0) return id;
      } catch (com.auth0.jwt.exceptions.JWTVerificationException ignored) {
      }
    if (mandatory) throw new Failure(401, "请重新登录");
    return null;
  }

  void admin() {
    if (count("SELECT COUNT(*) FROM users WHERE ID=? AND role IN ('admin','管理员')", uid(true)) == 0)
      throw new Failure(403, "需要管理员权限");
  }
}

@RestController
class Accounts extends Base {
  final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

  @GetMapping({"/health", "/api/health"})
  Object health() {
    return map("status", "ok", "runtime", "Java 17", "database", count("SELECT 1"));
  }

  @PostMapping("/api/users/register")
  @ResponseStatus(org.springframework.http.HttpStatus.CREATED)
  @Transactional
  public Object register(@RequestBody Map<String, Object> b) {
    String name = required(b, "username").trim(),
        pw = required(b, "password"),
        email = required(b, "email").trim();
    check(
        name.length() <= 50
            && pw.length() >= 6
            && pw.getBytes(java.nio.charset.StandardCharsets.UTF_8).length <= 72
            && email.matches("[^ @]+@[^ @]+[.][^ @]+")
            && !email.endsWith(".invalid"));
    db.update(
        "INSERT INTO users(username,password_hash,email,role,created_at,updated_at)"
            + " VALUES(?,?,?,'学生',NOW(),NOW())",
        name,
        encoder.encode(pw),
        email);
    var user = one("SELECT ID,username,email,role,created_at FROM users WHERE username=?", name);
    return map("success", true, "message", "注册成功", "data", user, "user", user);
  }

  @PostMapping("/api/users/login")
  Object login(@RequestBody Map<String, Object> b) {
    var r =
        rows(
            "SELECT ID,username,email,role,created_at,password_hash FROM users WHERE username=?",
            required(b, "username").trim());
    if (r.isEmpty()
        || !encoder.matches(required(b, "password"), r.get(0).remove("password_hash").toString()))
      throw new Failure(401, "用户名或密码错误");
    var u = r.get(0);
    String token =
        JWT.create()
            .withClaim("ID", num(u.get("ID")))
            .withClaim("username", str(u, "username"))
            .withClaim("role", str(u, "role"))
            .withExpiresAt(Instant.now().plusSeconds(86400))
            .sign(Algorithm.HMAC256(secret));
    return map("success", true, "message", "登录成功", "data", map("user", u, "token", token));
  }
}
