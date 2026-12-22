-- 智面未来 | MySQL 8.0.16+ | 在已存在的 zhixuegongfang 库执行整个文件
-- 先备份，暂停应用写入。DDL 会自动提交，失败后修复原因再重跑。
-- 不要执行旧导出中的 DROP TABLE。需要 CREATE ROUTINE 权限。
USE zhixuegongfang;
SET NAMES utf8mb4;
DELIMITER $$
DROP PROCEDURE IF EXISTS im_upgrade_v1$$
CREATE PROCEDURE im_upgrade_v1()
BEGIN
  IF @@foreign_key_checks <> 1 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='请先启用 FOREIGN_KEY_CHECKS';
  END IF;
  IF EXISTS (SELECT 1 FROM user_error_questions e
      LEFT JOIN users u ON BINARY CAST(e.user_id AS CHAR)=BINARY CAST(u.ID AS CHAR)
      LEFT JOIN questions q ON q.id=e.question_id WHERE u.ID IS NULL OR q.id IS NULL)
  OR EXISTS (SELECT 1 FROM mind_attempt a LEFT JOIN users u ON u.ID=a.uid
      LEFT JOIN smart_interview_questions q ON q.id=a.question_id WHERE u.ID IS NULL OR q.id IS NULL)
  THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='有未关联记录或非标准用户编号，请核对后再执行';
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE()
      AND table_name='user_error_questions' AND column_name='user_id' AND data_type='varchar') THEN
    ALTER TABLE user_error_questions MODIFY user_id INT NOT NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.key_column_usage WHERE table_schema=DATABASE()
      AND table_name='user_error_questions' AND column_name='user_id' AND referenced_table_name='users' AND referenced_column_name='ID') THEN
    ALTER TABLE user_error_questions ADD CONSTRAINT fk_user_error_questions_user_id
      FOREIGN KEY (user_id) REFERENCES users(ID) ON DELETE RESTRICT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.key_column_usage WHERE table_schema=DATABASE()
      AND table_name='user_error_questions' AND column_name='question_id' AND referenced_table_name='questions' AND referenced_column_name='id') THEN
    ALTER TABLE user_error_questions ADD CONSTRAINT fk_user_error_questions_question_id
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE RESTRICT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.key_column_usage WHERE table_schema=DATABASE()
      AND table_name='mind_attempt' AND column_name='uid' AND referenced_table_name='users' AND referenced_column_name='ID') THEN
    ALTER TABLE mind_attempt ADD CONSTRAINT fk_mind_attempt_uid
      FOREIGN KEY (uid) REFERENCES users(ID) ON DELETE RESTRICT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.key_column_usage WHERE table_schema=DATABASE()
      AND table_name='mind_attempt' AND column_name='question_id' AND referenced_table_name='smart_interview_questions' AND referenced_column_name='id') THEN
    ALTER TABLE mind_attempt ADD CONSTRAINT fk_mind_attempt_question_id
      FOREIGN KEY (question_id) REFERENCES smart_interview_questions(id) ON DELETE RESTRICT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE()
      AND table_name='mind_attempt' AND index_name='ix_attempt_history') THEN
    ALTER TABLE mind_attempt ADD INDEX ix_attempt_history (uid,id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE()
      AND table_name='user_error_questions' AND index_name='ix_error_time') THEN
    ALTER TABLE user_error_questions ADD INDEX ix_error_time (user_id,error_time);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE()
      AND table_name='user_error_questions' AND index_name='ix_error_lookup') THEN
    ALTER TABLE user_error_questions ADD INDEX ix_error_lookup (user_id,question_id);
  END IF;
  -- 仅删除原结构里已确认重复的单列索引，保留原唯一约束。
  BEGIN
    DECLARE done INT DEFAULT 0;
    DECLARE tbl, idx VARCHAR(64);
    DECLARE duplicates CURSOR FOR
      SELECT a.table_name,a.index_name FROM information_schema.statistics a
      JOIN information_schema.statistics b ON b.table_schema=a.table_schema AND b.table_name=a.table_name
        AND a.column_name=b.column_name AND a.non_unique=b.non_unique AND a.collation=b.collation
        AND a.index_type=b.index_type AND b.is_visible='YES'
      WHERE a.table_schema=DATABASE() AND a.sub_part IS NULL AND b.sub_part IS NULL
        AND NOT EXISTS (SELECT 1 FROM information_schema.statistics x WHERE x.table_schema=a.table_schema
          AND x.table_name=a.table_name AND x.index_name IN (a.index_name,b.index_name) AND x.seq_in_index>1)
        AND ((a.table_name='users' AND b.index_name IN ('username','email') AND b.index_name=b.column_name
          AND (a.index_name=CONCAT('users_',b.index_name) OR a.index_name REGEXP CONCAT('^',b.index_name,'_[2-5]$')))
        OR (a.table_name='question_tags' AND a.index_name='name_2' AND b.index_name='name')
        OR (a.table_name='smart_interview_questions' AND a.index_name=CONCAT('smart_interview_questions_',a.column_name)
          AND b.index_name=CONCAT('idx_smart_',a.column_name)));
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done=1;
    OPEN duplicates;
    cleanup: LOOP
      FETCH duplicates INTO tbl,idx;
      IF done THEN LEAVE cleanup; END IF;
      SET @ddl=CONCAT('ALTER TABLE `',tbl,'` DROP INDEX `',REPLACE(idx,'`','``'),'`');
      PREPARE im_stmt FROM @ddl;
      EXECUTE im_stmt;
      DEALLOCATE PREPARE im_stmt;
    END LOOP;
    CLOSE duplicates;
  END;

  CREATE TABLE IF NOT EXISTS mind_topic_dependency (
    topic_id INT NOT NULL, prerequisite_id INT NOT NULL,
    PRIMARY KEY(topic_id,prerequisite_id),
    FOREIGN KEY(topic_id) REFERENCES mind_topic(id) ON DELETE CASCADE,
    FOREIGN KEY(prerequisite_id) REFERENCES mind_topic(id) ON DELETE CASCADE
  ) ENGINE=InnoDB;
  INSERT INTO mind_topic_dependency(topic_id,prerequisite_id)
    SELECT t.id,t.prerequisite FROM mind_topic t LEFT JOIN mind_topic_dependency d
    ON d.topic_id=t.id AND d.prerequisite_id=t.prerequisite
    WHERE t.prerequisite IS NOT NULL AND d.topic_id IS NULL;

  -- 以下为新增功能预留，需后端接入后产生数据。
  CREATE TABLE IF NOT EXISTS interview_session (
    id BIGINT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL,
    mode ENUM('ai','peer','practice') NOT NULL, target_role VARCHAR(120) NOT NULL,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP, ended_at DATETIME,
    score DECIMAL(5,2) CHECK(score BETWEEN 0 AND 100), feedback TEXT,
    INDEX(user_id,started_at), FOREIGN KEY(user_id) REFERENCES users(ID)
  ) ENGINE=InnoDB;
  CREATE TABLE IF NOT EXISTS interview_message (
    id BIGINT AUTO_INCREMENT PRIMARY KEY, session_id BIGINT NOT NULL,
    speaker ENUM('candidate','interviewer','system') NOT NULL, sender_id INT,
    question_id INT, content MEDIUMTEXT NOT NULL, created_at DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3),
    INDEX(session_id,id), FOREIGN KEY(session_id) REFERENCES interview_session(id) ON DELETE CASCADE,
    FOREIGN KEY(sender_id) REFERENCES users(ID) ON DELETE SET NULL,
    FOREIGN KEY(question_id) REFERENCES smart_interview_questions(id) ON DELETE SET NULL
  ) ENGINE=InnoDB;
  CREATE TABLE IF NOT EXISTS interview_rubric (
    id BIGINT AUTO_INCREMENT PRIMARY KEY, question_id INT NOT NULL,
    point VARCHAR(255) NOT NULL, weight DECIMAL(8,3) NOT NULL DEFAULT 1 CHECK(weight>0),
    synonyms JSON, UNIQUE(question_id,point),
    FOREIGN KEY(question_id) REFERENCES smart_interview_questions(id) ON DELETE CASCADE
  ) ENGINE=InnoDB;
  CREATE TABLE IF NOT EXISTS job_posting (
    id BIGINT AUTO_INCREMENT PRIMARY KEY, source VARCHAR(80) NOT NULL, external_id VARCHAR(180) NOT NULL,
    title VARCHAR(150) NOT NULL, company VARCHAR(180) NOT NULL, city VARCHAR(80),
    description TEXT, source_url VARCHAR(2048), published_at DATETIME, expires_at DATETIME,
    last_seen_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, active BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE(source,external_id), INDEX(active,city,published_at), INDEX(active,published_at)
  ) ENGINE=InnoDB;
  CREATE TABLE IF NOT EXISTS user_job_match (
    user_id INT NOT NULL, job_id BIGINT NOT NULL,
    score DECIMAL(5,2) NOT NULL CHECK(score BETWEEN 0 AND 100), reasons JSON,
    matched_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY(user_id,job_id), INDEX(user_id,score),
    FOREIGN KEY(user_id) REFERENCES users(ID) ON DELETE CASCADE,
    FOREIGN KEY(job_id) REFERENCES job_posting(id) ON DELETE CASCADE
  ) ENGINE=InnoDB;
END$$
DELIMITER ;
CALL im_upgrade_v1();
DROP PROCEDURE IF EXISTS im_upgrade_v1;
SELECT COUNT(*) AS table_count FROM information_schema.tables WHERE table_schema=DATABASE();
SELECT COUNT(*) AS attempts FROM mind_attempt;
SELECT COUNT(*) AS mistakes FROM user_error_questions;
SELECT COUNT(*) AS dependencies FROM mind_topic_dependency;
