# 功能测试用例

| 编号 | 模块 | 测试步骤 | 预期结果 |
|---|---|---|---|
| TC-01 | 注册 | 使用新的学号、邮箱和 8 位以上密码注册 | 注册成功并自动登录 |
| TC-02 | 注册 | 使用已注册邮箱再次注册 | 返回重复邮箱提示 |
| TC-03 | 登录 | 输入正确账号密码 | 登录成功，显示用户信息 |
| TC-04 | 登录 | 输入错误密码 | 登录失败，不泄露账号是否存在 |
| TC-05 | 首页 | 输入关键词并搜索 | 仅显示匹配商品 |
| TC-06 | 筛选 | 选择校区和分类 | 列表按条件过滤 |
| TC-07 | 商品详情 | 打开商品详情 | 显示商品、卖家、留言和浏览量 |
| TC-08 | 收藏 | 登录后收藏商品，再次点击 | 收藏状态切换 |
| TC-09 | 留言 | 登录后提交留言 | 留言显示在商品详情 |
| TC-10 | 发布 | 填写合法信息并发布 | 商品出现在首页和我的发布 |
| TC-11 | 上传 | 上传超过 5MB 文件 | 返回大小限制提示 |
| TC-12 | 交易 | 买家创建订单并模拟支付 | 订单变为 PAID，商品变为 RESERVED |
| TC-13 | 交易 | 卖家确认交付 | 订单变为 DELIVERED |
| TC-14 | 交易 | 买家确认收货 | 订单变为 COMPLETED，商品变为 SOLD |
| TC-15 | 权限 | 未登录访问发布接口 | 返回 401 |
| TC-16 | 权限 | 普通用户访问管理端接口 | 返回 403 |
| TC-17 | 管理 | 管理员下架商品 | 商品状态更新为 REMOVED |
| TC-18 | 地图 | 打开地图页 | 显示校区级商品标记或降级列表 |

## Community & social regression checks
1. Log in as a student and open Community; active Stories and community posts should load.
2. Publish a text-only post and a post with an uploaded image; both should appear at the top of the feed.
3. Like and unlike a post; the count and button state should update.
4. Add a comment and save/unsave a post; the comment and saved state should persist after refresh.
5. Publish a Story with an image; it should be visible before expiry and disappear from the active list after 24 hours. The scheduled cleanup removes expired Story rows.
6. Follow and unfollow another student; following/follower counts should update.
7. Open a user's profile from a post and start a direct message; the conversation should appear in Messages.
8. Enable “Only people I follow can message me”; an account not followed by the recipient should receive a forbidden response when starting a new conversation.
9. In My World, verify My Posts, My Favorites, My Listings and Saved Goods show the corresponding data.
10. Update profile name/bio and verify the changes after navigating away and returning.
