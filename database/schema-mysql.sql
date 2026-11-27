-- SYSU Campus Market - MySQL 8 schema reference
CREATE DATABASE IF NOT EXISTS sysu_market CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE sysu_market;
CREATE TABLE IF NOT EXISTS users (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, name VARCHAR(60) NOT NULL, student_no VARCHAR(30) NOT NULL UNIQUE,
 email VARCHAR(120) NOT NULL UNIQUE, password_hash VARCHAR(100) NOT NULL, campus VARCHAR(60) NOT NULL,
 role VARCHAR(20) NOT NULL DEFAULT 'USER', status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
 avatar_url VARCHAR(500), bio VARCHAR(500), allow_messages_from_following BOOLEAN NOT NULL DEFAULT FALSE, schedule_visibility VARCHAR(20) NOT NULL DEFAULT 'PUBLIC', created_at DATETIME NOT NULL, INDEX idx_users_email(email));
CREATE TABLE IF NOT EXISTS products (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, title VARCHAR(100) NOT NULL, description VARCHAR(3000) NOT NULL,
 price DECIMAL(10,2) NOT NULL, item_condition VARCHAR(30) NOT NULL, category VARCHAR(40) NOT NULL,
 campus VARCHAR(60) NOT NULL, meetup_location VARCHAR(120) NOT NULL, latitude DOUBLE, longitude DOUBLE,
 image_url VARCHAR(500), status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', views INT NOT NULL DEFAULT 0,
 seller_id BIGINT NOT NULL, created_at DATETIME NOT NULL,
 CONSTRAINT fk_product_seller FOREIGN KEY(seller_id) REFERENCES users(id),
 INDEX idx_products_status_created(status,created_at), INDEX idx_products_campus(campus));
CREATE TABLE IF NOT EXISTS favorites (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, user_id BIGINT NOT NULL, product_id BIGINT NOT NULL, created_at DATETIME NOT NULL,
 CONSTRAINT fk_favorite_user FOREIGN KEY(user_id) REFERENCES users(id),
 CONSTRAINT fk_favorite_product FOREIGN KEY(product_id) REFERENCES products(id),
 CONSTRAINT uk_favorite_user_product UNIQUE(user_id,product_id));
CREATE TABLE IF NOT EXISTS product_messages (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, product_id BIGINT NOT NULL, sender_id BIGINT NOT NULL,
 content VARCHAR(500) NOT NULL, created_at DATETIME NOT NULL,
 CONSTRAINT fk_message_product FOREIGN KEY(product_id) REFERENCES products(id),
 CONSTRAINT fk_message_sender FOREIGN KEY(sender_id) REFERENCES users(id),
 INDEX idx_message_product_created(product_id,created_at));
CREATE TABLE IF NOT EXISTS trade_orders (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, buyer_id BIGINT NOT NULL, seller_id BIGINT NOT NULL, product_id BIGINT NOT NULL,
 amount DECIMAL(10,2) NOT NULL, status VARCHAR(30) NOT NULL, created_at DATETIME NOT NULL,
 paid_at DATETIME, handover_at DATETIME, completed_at DATETIME,
 CONSTRAINT fk_order_buyer FOREIGN KEY(buyer_id) REFERENCES users(id),
 CONSTRAINT fk_order_seller FOREIGN KEY(seller_id) REFERENCES users(id),
 CONSTRAINT fk_order_product FOREIGN KEY(product_id) REFERENCES products(id),
 INDEX idx_orders_buyer_created(buyer_id,created_at), INDEX idx_orders_seller_created(seller_id,created_at));

-- 社区与私信扩展表（Hibernate ddl-auto=update 也会自动创建）
CREATE TABLE IF NOT EXISTS community_posts (id BIGINT PRIMARY KEY AUTO_INCREMENT, author_id BIGINT NOT NULL, content VARCHAR(2000) NOT NULL, image_url VARCHAR(500), created_at DATETIME NOT NULL, CONSTRAINT fk_post_author FOREIGN KEY(author_id) REFERENCES users(id), INDEX idx_posts_created(created_at));
CREATE TABLE IF NOT EXISTS post_likes (id BIGINT PRIMARY KEY AUTO_INCREMENT, user_id BIGINT NOT NULL, post_id BIGINT NOT NULL, created_at DATETIME NOT NULL, CONSTRAINT fk_post_like_user FOREIGN KEY(user_id) REFERENCES users(id), CONSTRAINT fk_post_like_post FOREIGN KEY(post_id) REFERENCES community_posts(id), CONSTRAINT uk_post_like_user_post UNIQUE(user_id,post_id));
CREATE TABLE IF NOT EXISTS post_favorites (id BIGINT PRIMARY KEY AUTO_INCREMENT, user_id BIGINT NOT NULL, post_id BIGINT NOT NULL, created_at DATETIME NOT NULL, CONSTRAINT fk_post_fav_user FOREIGN KEY(user_id) REFERENCES users(id), CONSTRAINT fk_post_fav_post FOREIGN KEY(post_id) REFERENCES community_posts(id), CONSTRAINT uk_post_favorite_user_post UNIQUE(user_id,post_id));
CREATE TABLE IF NOT EXISTS post_comments (id BIGINT PRIMARY KEY AUTO_INCREMENT, post_id BIGINT NOT NULL, author_id BIGINT NOT NULL, content VARCHAR(500) NOT NULL, created_at DATETIME NOT NULL, CONSTRAINT fk_post_comment_post FOREIGN KEY(post_id) REFERENCES community_posts(id), CONSTRAINT fk_post_comment_author FOREIGN KEY(author_id) REFERENCES users(id), INDEX idx_post_comments_created(post_id,created_at));
CREATE TABLE IF NOT EXISTS stories (id BIGINT PRIMARY KEY AUTO_INCREMENT, user_id BIGINT NOT NULL, caption VARCHAR(300), image_url VARCHAR(500), created_at DATETIME NOT NULL, expires_at DATETIME NOT NULL, CONSTRAINT fk_story_user FOREIGN KEY(user_id) REFERENCES users(id), INDEX idx_stories_expires(expires_at));
CREATE TABLE IF NOT EXISTS user_follows (id BIGINT PRIMARY KEY AUTO_INCREMENT, follower_id BIGINT NOT NULL, followed_id BIGINT NOT NULL, created_at DATETIME NOT NULL, CONSTRAINT fk_follow_follower FOREIGN KEY(follower_id) REFERENCES users(id), CONSTRAINT fk_follow_followed FOREIGN KEY(followed_id) REFERENCES users(id), CONSTRAINT uk_follow_pair UNIQUE(follower_id,followed_id));
CREATE TABLE IF NOT EXISTS direct_messages (id BIGINT PRIMARY KEY AUTO_INCREMENT, sender_id BIGINT NOT NULL, recipient_id BIGINT NOT NULL, content VARCHAR(1000) NOT NULL, created_at DATETIME NOT NULL, read_at DATETIME, CONSTRAINT fk_dm_sender FOREIGN KEY(sender_id) REFERENCES users(id), CONSTRAINT fk_dm_recipient FOREIGN KEY(recipient_id) REFERENCES users(id), INDEX idx_direct_messages_created(created_at));

-- Weekly course timetable (friends = mutual follows).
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
