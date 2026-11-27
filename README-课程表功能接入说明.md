# My World 课程表功能接入说明

本补丁基于你上传的 `sysu-campus-market` 项目制作，包含课程表展示、添加/编辑/删除课程，以及 Public / Friends only 隐私权限。

## 1. 备份并覆盖文件

1. 先关闭 IntelliJ IDEA 中正在运行的 MarketApplication。
2. 复制一份当前 `sysu-campus-market` 文件夹作为备份。
3. 将本补丁 ZIP 解压到现有项目的根目录（也就是和 `pom.xml`、`src`、`database` 同级的位置）。
4. 解压时允许覆盖同名文件。

补丁中的 `src/`、`database/`、`docs/` 都是按原项目相对路径组织的。不要把文件只放到 `src/main/java` 或 `src/main/resources` 的错误层级。

## 2. 本补丁会新增/替换哪些文件

### 新增
- `src/main/java/edu/sysu/market/entity/CourseSchedule.java`
- `src/main/java/edu/sysu/market/repository/CourseScheduleRepository.java`
- `src/main/java/edu/sysu/market/controller/ScheduleController.java`
- `database/migration-add-course-schedule.sql`

### 替换
- `src/main/java/edu/sysu/market/entity/User.java`
- `src/main/resources/static/js/app.js`（完整文件）
- `src/main/resources/static/css/styles.css`（完整文件）
- `database/schema-mysql.sql`
- `docs/API.md`

## 3. 数据库更新

你目前默认使用 `application.yml` 中的 H2 数据库，并且 `spring.jpa.hibernate.ddl-auto` 已设置为 `update`。

因此，正常情况下：
1. 保存补丁文件。
2. 重新运行 `MarketApplication`。
3. Hibernate 会自动新增 `users.schedule_visibility` 列和 `course_schedules` 表。
4. 不需要删除数据库，也不要删除 `data/sysu_market.mv.db`。

新用户和已有用户的课表权限默认都是 `PUBLIC`，不会影响原有账号和数据。

如果你切换到 MySQL，项目的 `application-mysql.yml` 也启用了 `ddl-auto: update`，通常同样会自动更新。如果你将来关闭了自动更新，则需要在已有 MySQL 数据库中执行 `database/migration-add-course-schedule.sql`。其中 `ALTER TABLE users ...` 只执行一次；如果列已经存在，请跳过该条 ALTER，只执行建表语句。

## 4. 如何使用

1. 启动项目并登录。
2. 进入 `My World`。
3. 点击新增的 `My Schedule` 标签。
4. 点击 `Add your first class` 或 `Add a class`。
5. 填写课程名称、星期、开始时间、结束时间、地点和备注。
6. 点击保存。课程会按星期和开始时间排列。
7. 在右上方选择：
   - `Public`：任何人都可以查看；
   - `Friends only`：只有与你互相关注的人可以查看。

编辑课程：点击课程卡片右上角的铅笔图标。
删除课程：点击课程卡片右上角的 ×，并确认删除。

## 5. 好友权限规则

项目原本使用 `UserFollow` 保存单向关注关系，本功能没有另建一套好友系统。

本功能把“好友”定义为**双方互相关注**：
- A 关注 B，且 B 也关注 A：A 和 B 是好友；
- 只有单向关注：不算好友；
- 不是好友且课表设置为 `Friends only`：只能看到“课表暂不可见”的提示，不能取得课程数据。

隐私检查由后端 API 执行，不是只在网页上隐藏内容。

其他用户可以进入 Community 的个人主页，再点击 `Schedule` 查看其公开课表；如果对方设置为 Friends only，只有好友能取得课程表。

## 6. 如果更新后页面没有变化

1. 确认运行的是当前项目根目录中的 `MarketApplication`。
2. 停止程序后重新启动。
3. 浏览器按 `Ctrl + F5` 强制刷新，避免继续使用旧的 `app.js` / `styles.css` 缓存。
4. 如果启动时报错，把 IDEA 运行控制台中第一段红色错误发给我，不要删除数据库文件。

## 7. 当前版本的课程表规则

- 课程按每周重复显示，星期使用周一至周日。
- 时间以 24 小时制输入。
- 暂不包含单双周、学期起止日期、考试周等复杂规则。
