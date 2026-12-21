SET @im_resolve = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='user_error_questions' AND column_name='resolved'), 'SELECT 1', 'ALTER TABLE user_error_questions ADD COLUMN resolved BOOLEAN NOT NULL DEFAULT FALSE');
PREPARE im_resolution FROM @im_resolve;
EXECUTE im_resolution;
DEALLOCATE PREPARE im_resolution;
CREATE TABLE IF NOT EXISTS mind_topic (
 id INT AUTO_INCREMENT PRIMARY KEY,
 job VARCHAR(80) NOT NULL,
 topic VARCHAR(80) NOT NULL,
 module VARCHAR(50) NOT NULL,
 keyword VARCHAR(60) NOT NULL DEFAULT '',
 prerequisite INT NULL,
 UNIQUE(job,topic),
 FOREIGN KEY(prerequisite) REFERENCES mind_topic(id)
);
INSERT IGNORE INTO mind_topic(job,topic,module)
 SELECT DISTINCT role,module,module FROM smart_interview_questions;
INSERT IGNORE INTO mind_topic(job,topic,module,prerequisite)
 SELECT 'Java后端开发工程师','数据库基础','MySQL数据库',id FROM mind_topic WHERE topic='Java后端' AND job='Java后端开发工程师';
INSERT IGNORE INTO mind_topic(job,topic,module,prerequisite)
 SELECT '前端开发工程师','网络与操作系统','操作系统与网络',id FROM mind_topic WHERE topic='前端工程化' AND job='前端开发工程师';
CREATE TABLE IF NOT EXISTS mind_attempt (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, uid INT NOT NULL, question_id INT NOT NULL,
 score TINYINT UNSIGNED NOT NULL, kind ENUM('practice','interview') NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX(uid,question_id)
);
