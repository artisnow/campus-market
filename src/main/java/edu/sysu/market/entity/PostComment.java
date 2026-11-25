package edu.sysu.market.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="post_comments", indexes=@Index(name="idx_post_comments_created", columnList="post_id,created_at"))
public class PostComment {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="post_id",nullable=false) private CommunityPost post;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="author_id",nullable=false) private User author;
 @Column(nullable=false,length=500) private String content;
 @Column(nullable=false) private LocalDateTime createdAt;
 @PrePersist public void prePersist(){if(createdAt==null)createdAt=LocalDateTime.now();}
 public Long getId(){return id;} public CommunityPost getPost(){return post;} public void setPost(CommunityPost v){post=v;} public User getAuthor(){return author;} public void setAuthor(User v){author=v;} public String getContent(){return content;} public void setContent(String v){content=v;} public LocalDateTime getCreatedAt(){return createdAt;}
}
