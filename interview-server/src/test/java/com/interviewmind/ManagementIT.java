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
