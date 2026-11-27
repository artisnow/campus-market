-- 仅用于已经存在的 MySQL 数据库，且仅需执行一次。
-- 如果 users 表中已经存在 schedule_visibility 列，请跳过第一条 ALTER。
ALTER TABLE users
    ADD COLUMN schedule_visibility VARCHAR(20) NOT NULL DEFAULT 'PUBLIC';

-- 如果 course_schedules 表尚不存在，执行下方建表语句。
CREATE TABLE IF NOT EXISTS course_schedules (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    owner_id BIGINT NOT NULL,
    course_name VARCHAR(100) NOT NULL,
    day_of_week INT NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    location VARCHAR(120),
    note VARCHAR(300),
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_course_schedule_owner FOREIGN KEY(owner_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_course_schedule_owner_day_time(owner_id,day_of_week,start_time)
);
