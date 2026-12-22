-- MySQL 8，已配置细则的题目不动。通用表达词降权。
USE zhixuegongfang;
SET NAMES utf8mb4;
INSERT INTO interview_rubric(question_id,point,weight)
SELECT DISTINCT q.id,TRIM(k.term),
  CASE WHEN TRIM(k.term) IN ('原理','场景','项目','风险','优化','监控','架构','协作','合规','业务','可测试性') THEN 0.25 ELSE 1 END
FROM smart_interview_questions q
JOIN JSON_TABLE(q.scoring_keywords,'$[*]' COLUMNS(term VARCHAR(1024) PATH '$')) k ON TRUE
LEFT JOIN interview_rubric r ON r.question_id=q.id
WHERE r.id IS NULL AND CHAR_LENGTH(TRIM(k.term)) BETWEEN 1 AND 255
  AND TRIM(k.term) NOT REGEXP '^(小型|中型|大型|大厂)?(国企|私企|外企|民企)$';
SELECT ROW_COUNT() added;
SELECT COUNT(*) points,COUNT(DISTINCT question_id) questions FROM interview_rubric;
