# 部署与运行说明

## 本地演示（推荐）
1. 安装 JDK 17。
2. 使用 IntelliJ IDEA 打开项目根目录中的 `pom.xml`。
3. 等待 Maven 下载依赖。
4. 运行 `src/main/java/edu/sysu/market/MarketApplication.java`。
5. 浏览器访问 `http://localhost:8080`。

首次启动会自动创建 H2 数据库文件 `./data/sysu_market.mv.db` 并写入演示数据。图片上传后保存在 `./uploads`。

## 演示账号
| 角色 | 邮箱 | 密码 |
|---|---|---|
| 管理员 | admin@demo.sysu.edu.cn | Admin@123456 |
| 学生 A | student1@demo.sysu.edu.cn | Sysu@123456 |
| 学生 B | student2@demo.sysu.edu.cn | Sysu@123456 |

## H2 数据库控制台
访问 `http://localhost:8080/h2-console`：
- JDBC URL：`jdbc:h2:file:./data/sysu_market;MODE=MySQL;DATABASE_TO_LOWER=TRUE`
- User Name：`sa`
- Password：留空

## 切换 MySQL 8
1. 执行 `database/schema-mysql.sql` 中的数据库创建语句。
2. 配置 `DB_URL`、`DB_USERNAME`、`DB_PASSWORD` 环境变量。
3. IDEA Run Configuration 的 Active profiles 填 `mysql`，或运行 `mvn spring-boot:run -Dspring-boot.run.profiles=mysql`。

## 打包
在项目根目录运行 `mvn clean package`，生成 `target/sysu-campus-market-1.0.0.jar`。
服务器安装 Java 17 后运行 `java -jar target/sysu-campus-market-1.0.0.jar`。

生产环境建议配置 HTTPS、数据库备份、独立文件存储、真实身份验证、限流、日志监控和安全审计。
