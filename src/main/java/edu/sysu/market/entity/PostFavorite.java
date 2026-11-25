package edu.sysu.market.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="post_favorites", uniqueConstraints=@UniqueConstraint(name="uk_post_favorite_user_post", columnNames={"user_id","post_id"}))
public class PostFavorite {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="user_id",nullable=false) private User user;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="post_id",nullable=false) private CommunityPost post;
 @Column(nullable=false) private LocalDateTime createdAt;
 @PrePersist public void prePersist(){if(createdAt==null)createdAt=LocalDateTime.now();}
 public Long getId(){return id;} public User getUser(){return user;} public void setUser(User v){user=v;} public CommunityPost getPost(){return post;} public void setPost(CommunityPost v){post=v;}
}
