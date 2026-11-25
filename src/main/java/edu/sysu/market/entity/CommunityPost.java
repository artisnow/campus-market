package edu.sysu.market.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity
@Table(name="community_posts", indexes=@Index(name="idx_posts_created", columnList="created_at"))
public class CommunityPost {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="author_id", nullable=false) private User author;
 @Column(nullable=false, length=2000) private String content;
 @Column(name="image_url", length=500) private String imageUrl;
 @Column(nullable=false) private LocalDateTime createdAt;
 @PrePersist public void prePersist(){if(createdAt==null)createdAt=LocalDateTime.now();}
 public Long getId(){return id;} public User getAuthor(){return author;} public void setAuthor(User v){author=v;}
 public String getContent(){return content;} public void setContent(String v){content=v;}
 public String getImageUrl(){return imageUrl;} public void setImageUrl(String v){imageUrl=v;}
 public LocalDateTime getCreatedAt(){return createdAt;}
}
