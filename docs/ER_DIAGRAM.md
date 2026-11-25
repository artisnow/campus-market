# 数据库 ER 关系图

```mermaid
erDiagram
 USERS ||--o{ PRODUCTS : publishes
 USERS ||--o{ FAVORITES : collects
 PRODUCTS ||--o{ FAVORITES : collected_by
 USERS ||--o{ PRODUCT_MESSAGES : writes
 PRODUCTS ||--o{ PRODUCT_MESSAGES : receives
 USERS ||--o{ TRADE_ORDERS : buys
 USERS ||--o{ TRADE_ORDERS : sells
 PRODUCTS ||--o{ TRADE_ORDERS : traded_in
 USERS ||--o{ COMMUNITY_POSTS : publishes
 USERS ||--o{ STORIES : shares
 USERS ||--o{ POST_LIKES : likes
 COMMUNITY_POSTS ||--o{ POST_LIKES : receives
 USERS ||--o{ POST_FAVORITES : saves
 COMMUNITY_POSTS ||--o{ POST_FAVORITES : saved_by
 USERS ||--o{ POST_COMMENTS : writes
 COMMUNITY_POSTS ||--o{ POST_COMMENTS : has
 USERS ||--o{ USER_FOLLOWS : follows
 USERS ||--o{ DIRECT_MESSAGES : sends
 USERS { bigint id PK; varchar name; varchar student_no UK; varchar email UK; varchar password_hash; varchar campus; varchar role; varchar status }
 PRODUCTS { bigint id PK; varchar title; decimal price; varchar category; varchar item_condition; varchar campus; varchar meetup_location; double latitude; double longitude; varchar status; bigint seller_id FK }
 COMMUNITY_POSTS { bigint id PK; bigint author_id FK; varchar content; varchar image_url; datetime created_at }
 STORIES { bigint id PK; bigint user_id FK; varchar caption; varchar image_url; datetime created_at; datetime expires_at }
 POST_LIKES { bigint id PK; bigint user_id FK; bigint post_id FK }
 POST_FAVORITES { bigint id PK; bigint user_id FK; bigint post_id FK }
 POST_COMMENTS { bigint id PK; bigint author_id FK; bigint post_id FK; varchar content }
 USER_FOLLOWS { bigint id PK; bigint follower_id FK; bigint followed_id FK }
 DIRECT_MESSAGES { bigint id PK; bigint sender_id FK; bigint recipient_id FK; varchar content; datetime read_at }
 FAVORITES { bigint id PK; bigint user_id FK; bigint product_id FK }
 PRODUCT_MESSAGES { bigint id PK; bigint product_id FK; bigint sender_id FK; varchar content }
 TRADE_ORDERS { bigint id PK; bigint buyer_id FK; bigint seller_id FK; bigint product_id FK; decimal amount; varchar status }
```

## 设计说明
- `users`：账户、学号、校园邮箱、校区、角色和账号状态。
- `products`：商品内容、价格、成色、图片、校区、交易地点和商品状态。
- `favorites`：用户与商品的多对多关联，唯一约束避免重复收藏。
- `product_messages`：商品留言，分别关联留言用户和商品。
- `trade_orders`：分别记录买家、卖家和商品；订单金额在下单时快照保存。
- `community_posts`、`post_likes`、`post_favorites`、`post_comments`：社区动态及其互动关系。
- `stories`：24 小时有效的短时动态，过期后由定时任务清理。
- `user_follows`：关注关系。
- `direct_messages`：一对一私信记录，包含已读时间。
- 地图只保存校区级坐标，不存储宿舍门牌等个人精确位置。
