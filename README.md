# 拾光集 · SYSU MARKET

中山大学校园二手交易平台课程项目（Java 17 + Spring Boot + H2/MySQL + 原生 HTML/CSS/JavaScript）。

## 1. 你需要安装什么？
- **必须：JDK 17**
- **推荐：IntelliJ IDEA**
- Maven 依赖由 IDEA 自动导入；如果电脑没有独立安装 Maven，也可以使用 IDEA 自带 Maven。
- **不需要 VS Code，不需要 Node.js。**

前端静态文件放在 `src/main/resources/static`，由 Spring Boot 同源提供；前端调用 `/api/**` 后端接口，不需要单独启动前端开发服务器。

## 2. 启动步骤
1. 解压项目。
2. IntelliJ IDEA → Open → 选择项目中的 `pom.xml` 或项目根目录。
3. 等待 Maven 依赖下载完成。
4. 找到 `src/main/java/edu/sysu/market/MarketApplication.java`。
5. 点击绿色运行按钮。
6. 浏览器访问 `http://localhost:8080`。

第一次启动会自动初始化 H2 文件数据库、演示商品、社区动态和 Story。数据库文件位于项目根目录 `data/`。

## 3. 演示账号
| 角色 | 邮箱 | 密码 |
|---|---|---|
| 管理员 | admin@demo.sysu.edu.cn | Admin@123456 |
| 学生 A | student1@demo.sysu.edu.cn | Sysu@123456 |
| 学生 B | student2@demo.sysu.edu.cn | Sysu@123456 |

## 4. 已实现功能
- WELCOME BACK 字符海洋登录页、逐字母动画的 Market 开屏页、校园集市导览首页
- Community 校园社区：动态发布、图片上传、点赞、评论、收藏、关注、用户主页
- Story：支持图片和文字，24 小时后自动从列表隐藏，并由定时任务清理过期记录
- 私信：会话列表、单聊、未读标记；支持“仅允许我关注的人私信我”的隐私设置
- My World：我的动态、收藏的帖子、我的商品、收藏的商品，个人资料和隐私设置
- 商品交易页：分类、关键词、校区、成色、价格区间、发布时间和价格排序
- 首页商品列表、分类、关键词搜索、校区筛选、价格/热度排序
- 商品详情、浏览量、卖家资料、商品留言
- 学生注册登录、Session 会话、BCrypt 密码哈希
- 个人中心、我的发布、我的收藏
- 商品发布、图片上传、商品下架
- 校园地图商品标记（校区级位置）
- 订单创建、模拟支付、卖家交付、买家确认收货、订单取消
- 管理员数据概览、用户管理、商品管理、订单管理
- H2 本地数据库、MySQL 配置、SQL 结构脚本
- API 文档、ER 图、项目设计说明、测试用例和部署说明

## 5. 新增 API（社区与社交）
- `GET/POST /api/community/posts`：动态列表与发布
- `POST /api/community/posts/{id}/like`、`/favorite`、`/comments`：点赞、收藏和评论
- `GET/POST /api/community/stories`：Story 列表与发布（24 小时有效）
- `POST /api/community/users/{id}/follow`：关注/取消关注
- `GET /api/messages/conversations`、`GET/POST /api/messages/with/{userId}`：私信
- `GET /api/users/me/settings`、`PATCH /api/users/me/profile`、`PATCH /api/users/me/privacy`：个人资料与隐私

## 6. 重要说明
这是课程演示原型，不是真实商业交易系统：
- 支付按钮只模拟订单状态，不会扣款或收款。
- 注册收集学号和邮箱，但没有连接学校统一身份认证或邮件验证码服务。
- 地图仅显示校区级示意位置，不显示宿舍等精确个人地址。
- 上线前应补充身份核验、支付网关、隐私政策、内容审核、HTTPS、限流和安全测试。

## 7. 目录结构
```text
sysu-campus-market/
├── pom.xml
├── README.md
├── database/schema-mysql.sql
├── docs/
└── src/main/
    ├── java/edu/sysu/market/
    │   ├── config/
    │   ├── controller/
    │   ├── domain/
    │   ├── entity/
    │   ├── init/
    │   ├── repository/
    │   └── service/
    └── resources/
        ├── application.yml
        ├── application-mysql.yml
        └── static/
```
