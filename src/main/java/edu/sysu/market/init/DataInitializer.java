
package edu.sysu.market.init;

// Domain
import edu.sysu.market.domain.ProductStatus;
import edu.sysu.market.domain.Role;
import edu.sysu.market.domain.UserStatus;

// Entity
import edu.sysu.market.entity.User;
import edu.sysu.market.entity.Product;
import edu.sysu.market.entity.CommunityPost;
import edu.sysu.market.entity.Story;
import edu.sysu.market.entity.UserFollow;

// Repository
import edu.sysu.market.repository.UserRepository;
import edu.sysu.market.repository.ProductRepository;
import edu.sysu.market.repository.CommunityPostRepository;
import edu.sysu.market.repository.StoryRepository;
import edu.sysu.market.repository.UserFollowRepository;

// Spring
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

// Java
import java.math.BigDecimal;
import java.util.List;

@Configuration
public class DataInitializer {

 @Bean
 ApplicationRunner seedDemoData(
         UserRepository users,
         ProductRepository products,
         PasswordEncoder encoder,
         CommunityPostRepository posts,
         StoryRepository stories,
         UserFollowRepository follows) {

  return args -> {

   // 如果数据库已有用户，则不重复初始化
   if (users.count() > 0) {
    return;
   }

   // =========================
   // 1. 初始化用户
   // =========================

   User admin = user(
           "平台管理员",
           "ADMIN0001",
           "admin@demo.sysu.edu.cn",
           "Admin@123456",
           "广州校区南校园",
           Role.ADMIN,
           encoder
   );

   User seller = user(
           "林同学",
           "20260001",
           "student1@demo.sysu.edu.cn",
           "Sysu@123456",
           "广州校区南校园",
           Role.USER,
           encoder
   );

   User seller2 = user(
           "陈同学",
           "20260002",
           "student2@demo.sysu.edu.cn",
           "Sysu@123456",
           "珠海校区",
           Role.USER,
           encoder
   );

   seller.setBio("one thing at a time.");
   seller.setAvatarUrl(
           "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&q=80"
   );

   seller2.setBio("寻找校园里的小确幸。");
   seller2.setAvatarUrl(
           "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160&q=80"
   );

   users.saveAll(List.of(admin, seller, seller2));

   // =========================
   // 2. 初始化商品
   // =========================

   products.saveAll(List.of(

           product(
                   "iPad Air 5 64GB",
                   "屏幕无划痕，功能正常，附保护壳和充电线。毕业整理闲置，支持南校园当面验机。",
                   "2399",
                   "九成新",
                   "数码电子",
                   seller,
                   "广州校区南校园",
                   "南校园图书馆门口",
                   "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=900&q=85",
                   23.0983,
                   113.2970
           ),

           product(
                   "高等数学教材（同济第七版）",
                   "上下册都有，少量铅笔笔记，不影响阅读。适合正在学习高数的同学。",
                   "28",
                   "八成新",
                   "书籍教材",
                   seller,
                   "广州校区南校园",
                   "南校园第一教学楼",
                   "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=900&q=85",
                   23.0988,
                   113.2965
           ),

           product(
                   "Sony 无线降噪耳机",
                   "日常使用，耳罩状态良好，降噪和蓝牙连接正常，盒子配件齐全。",
                   "499",
                   "九成新",
                   "数码电子",
                   seller2,
                   "珠海校区",
                   "珠海校区荔园食堂附近",
                   "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=85",
                   22.3575,
                   113.5420
           ),

           product(
                   "迪卡侬山地自行车",
                   "适合校园通勤，刹车和变速正常，轮胎刚做过保养。可现场试骑。",
                   "360",
                   "八成新",
                   "运动户外",
                   seller,
                   "广州校区南校园",
                   "南校园东门附近",
                   "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=900&q=85",
                   23.0978,
                   113.2980
           ),

           product(
                   "宿舍护眼台灯",
                   "三档亮度调节，USB供电，光线柔和，适合宿舍学习。",
                   "35",
                   "九成新",
                   "生活用品",
                   seller2,
                   "珠海校区",
                   "珠海校区教学楼区域",
                   "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900&q=85",
                   22.3582,
                   113.5430
           ),

           product(
                   "人体工学学习椅",
                   "靠背和升降功能正常，搬宿舍出售，建议自提。",
                   "180",
                   "八成新",
                   "宿舍家具",
                   seller,
                   "广州校区北校园",
                   "北校园生活区公共区域",
                   "https://images.unsplash.com/photo-1503602642458-232111445657?w=900&q=85",
                   23.1260,
                   113.2800
           ),

           product(
                   "卡西欧科学计算器",
                   "型号适合日常课程使用，按键灵敏，外观有轻微使用痕迹。",
                   "55",
                   "九成新",
                   "数码电子",
                   seller2,
                   "珠海校区",
                   "珠海校区图书馆附近",
                   "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=900&q=85",
                   22.3568,
                   113.5410
           ),

           product(
                   "机械键盘 87键",
                   "青轴，键帽完整，连接稳定，适合宿舍桌面使用。",
                   "120",
                   "九成新",
                   "数码电子",
                   seller,
                   "广州校区东校园",
                   "东校园教学楼附近",
                   "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=900&q=85",
                   23.0650,
                   113.3890
           )
   ));

   // =========================
   // 3. 初始化 Community 帖子
   // =========================

   CommunityPost post1 = new CommunityPost();
   post1.setAuthor(seller);
   post1.setContent(
           "南校园的傍晚真的很适合散步。最近在整理毕业前的生活，也把一些闲置物品放到 Market 了，希望它们能遇到新的主人。☁️"
   );
   post1.setImageUrl(
           "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200&q=85"
   );

   CommunityPost post2 = new CommunityPost();
   post2.setAuthor(seller2);
   post2.setContent(
           "有人最近也在准备机器学习的课程吗？想找同学一起去图书馆自习，互相交流一下笔记。"
   );
   post2.setImageUrl(
           "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=1200&q=85"
   );

   CommunityPost post3 = new CommunityPost();
   post3.setAuthor(seller);
   post3.setContent(
           "分享一点最近拍的校园天空。祝大家这周都顺利！"
   );
   post3.setImageUrl(
           "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200&q=85"
   );

   posts.saveAll(List.of(post1, post2, post3));

   // =========================
   // 4. 初始化 Story
   // =========================

   Story story1 = new Story();
   story1.setUser(seller);
   story1.setCaption("今天的校园天气很好");
   story1.setImageUrl(
           "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=800&q=80"
   );

   Story story2 = new Story();
   story2.setUser(seller2);
   story2.setCaption("图书馆自习中");
   story2.setImageUrl(
           "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=800&q=80"
   );

   stories.saveAll(List.of(story1, story2));

   // =========================
   // 5. 初始化关注关系
   // =========================

   UserFollow f1 = new UserFollow();
   f1.setFollower(seller);
   f1.setFollowed(seller2);

   UserFollow f2 = new UserFollow();
   f2.setFollower(seller2);
   f2.setFollowed(seller);

   follows.saveAll(List.of(f1, f2));
  };
 }

 // =========================
 // 创建用户
 // =========================

 private User user(
         String name,
         String no,
         String email,
         String password,
         String campus,
         Role role,
         PasswordEncoder encoder) {

  User u = new User();

  u.setName(name);
  u.setStudentNo(no);
  u.setEmail(email);
  u.setPasswordHash(encoder.encode(password));
  u.setCampus(campus);
  u.setRole(role);
  u.setStatus(UserStatus.ACTIVE);

  return u;
 }

 // =========================
 // 创建商品
 // =========================

 private Product product(
         String title,
         String desc,
         String price,
         String condition,
         String category,
         User seller,
         String campus,
         String location,
         String image,
         double lat,
         double lng) {

  Product p = new Product();

  p.setTitle(title);
  p.setDescription(desc);
  p.setPrice(new BigDecimal(price));
  p.setItemCondition(condition);
  p.setCategory(category);
  p.setSeller(seller);
  p.setCampus(campus);
  p.setMeetupLocation(location);
  p.setImageUrl(image);
  p.setLatitude(lat);
  p.setLongitude(lng);
  p.setStatus(ProductStatus.ACTIVE);

  return p;
 }
}
