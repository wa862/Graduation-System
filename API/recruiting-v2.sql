-- 在 upgrade-interview-v1.sql 之后执行。仅新增表。
USE zhixuegongfang;
SET NAMES utf8mb4;
CREATE TABLE IF NOT EXISTS recruiting_company (
 owner_id INT PRIMARY KEY, name VARCHAR(180) NOT NULL, credential VARCHAR(80) NOT NULL,
 contact VARCHAR(120) NOT NULL, state ENUM('待审核','已通过','已退回') NOT NULL DEFAULT '待审核',
 submitted DATETIME DEFAULT CURRENT_TIMESTAMP, reviewer INT, reviewed DATETIME,
 FOREIGN KEY(owner_id) REFERENCES users(ID), FOREIGN KEY(reviewer) REFERENCES users(ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS recruiting_job (
 job_id BIGINT PRIMARY KEY, owner_id INT NOT NULL, salary VARCHAR(60) NOT NULL,
 FOREIGN KEY(owner_id) REFERENCES recruiting_company(owner_id),
 FOREIGN KEY(job_id) REFERENCES job_posting(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS recruiting_application (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, job_id BIGINT NOT NULL, candidate INT NOT NULL,
 applicant VARCHAR(60) NOT NULL, contact VARCHAR(120) NOT NULL, resume TEXT NOT NULL,
 state ENUM('已投递','已邀约','已确认','已婉拒','已通过','未通过') DEFAULT '已投递' NOT NULL,
 applied DATETIME DEFAULT CURRENT_TIMESTAMP, meeting DATETIME, location VARCHAR(255),
 score INT CHECK(score BETWEEN 0 AND 100), feedback TEXT,
 UNIQUE(job_id,candidate), FOREIGN KEY(job_id) REFERENCES recruiting_job(job_id),
 FOREIGN KEY(candidate) REFERENCES users(ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
