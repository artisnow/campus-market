# REST API 接口说明

统一前缀：`/api`。所有接口返回 JSON；登录使用服务端 Session Cookie，同源请求自动携带 Cookie。

## 账户与认证
| Method | Path | 说明 | 权限 |
|---|---|---|---|
| POST | `/auth/register` | 注册 | 公开 |
| POST | `/auth/login` | 登录 | 公开 |
| GET | `/auth/me` | 当前用户信息 | 已登录 |
| POST | `/auth/logout` | 退出 | 已登录 |

注册字段：`name, studentNo, email, password, campus`。密码至少 8 位；邮箱和学号唯一。

## 商品与互动
| Method | Path | 说明 |
|---|---|---|
| GET | `/products` | 商品列表；支持 `keyword/category/campus/sort/page/size` |
| GET | `/products/{id}` | 商品详情及留言 |
| POST | `/products` | 发布商品 |
| DELETE | `/products/{id}` | 发布者下架自己的商品 |
| POST | `/products/{id}/favorite` | 收藏/取消收藏切换 |
| POST | `/products/{id}/messages` | 发布留言 |
| POST | `/uploads` | 上传商品图片，multipart 字段 `file` |

商品发布字段：`title, description, price, itemCondition, category, campus, meetupLocation, imageUrl`。

## 个人中心
| Method | Path | 说明 |
|---|---|---|
| GET | `/users/me/summary` | 当前用户摘要 |
| GET | `/users/me/products` | 我的发布 |
| GET | `/users/me/favorites` | 我的收藏 |

## 订单
| Method | Path | 说明 |
|---|---|---|
| POST | `/orders` | 创建待支付订单，body: `productId` |
| GET | `/orders?type=buy` | 我的买入订单 |
| GET | `/orders?type=sell` | 我的卖出订单 |
| GET | `/orders/{id}` | 订单详情（买卖双方可见） |
| POST | `/orders/{id}/pay` | 模拟支付 |
| POST | `/orders/{id}/handover` | 卖家确认线下交付 |
| POST | `/orders/{id}/complete` | 买家确认收货 |
| POST | `/orders/{id}/cancel` | 取消待支付订单 |

订单状态：`PENDING_PAYMENT → PAID → DELIVERED → COMPLETED`；待支付订单可转为 `CANCELLED`。

## 地图
| Method | Path | 说明 |
|---|---|---|
| GET | `/map/markers` | 返回在售商品地图标记 |

## 管理端（仅 ADMIN）
| Method | Path | 说明 |
|---|---|---|
| GET | `/admin/overview` | 数据概览 |
| GET | `/admin/users` | 用户列表 |
| GET | `/admin/products` | 商品列表 |
| GET | `/admin/orders` | 订单列表 |
| PATCH | `/admin/products/{id}/status` | 修改商品状态 |
| PATCH | `/admin/users/{id}/status` | 修改用户状态 |

状态更新示例：`{"status":"REMOVED"}` 或 `{"status":"BLOCKED"}`。


## Community & Social API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/community/posts` | List community posts |
| POST | `/community/posts` | Create a post (`content`, optional `imageUrl`) |
| POST | `/community/posts/{id}/like` | Toggle like |
| POST | `/community/posts/{id}/favorite` | Toggle saved post |
| POST | `/community/posts/{id}/comments` | Add a comment |
| GET | `/community/stories` | List unexpired stories |
| POST | `/community/stories` | Create a story (expires after 24 hours) |
| POST | `/community/users/{id}/follow` | Follow / unfollow a user |
| GET | `/messages/conversations` | List direct-message conversations |
| GET | `/messages/with/{userId}` | Read a conversation |
| POST | `/messages/with/{userId}` | Send a direct message |
| GET | `/users/me/posts` | Current user's posts |
| GET | `/users/me/post-favorites` | Saved community posts |
| PATCH | `/users/me/profile` | Update name, bio and avatar URL |
| PATCH | `/users/me/privacy` | Update message privacy |

The privacy option `allowMessagesFromFollowing=true` means only users followed by the recipient can start a new direct-message conversation.


## Weekly course schedule

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users/me/schedule` | Get the signed-in user's timetable and visibility |
| POST | `/users/me/schedule` | Add a weekly class |
| PUT | `/users/me/schedule/{entryId}` | Update one of the signed-in user's classes |
| DELETE | `/users/me/schedule/{entryId}` | Delete one of the signed-in user's classes |
| PATCH | `/users/me/schedule-privacy` | Set `visibility` to `PUBLIC` or `FRIENDS_ONLY` |
| GET | `/community/users/{userId}/schedule` | View another user's timetable, subject to their privacy setting |

A class entry contains `courseName`, `dayOfWeek` (Monday = 1 through Sunday = 7), `startTime`, `endTime`, optional `location`, and optional `note`. Times use `HH:mm`.

`PUBLIC` is the default and allows anyone to view the timetable. `FRIENDS_ONLY` allows only the owner and users who follow each other mutually to view it. The permission check is performed by the backend before timetable entries are returned.
