package edu.sysu.market.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="stories", indexes=@Index(name="idx_stories_expires", columnList="expires_at"))
public class Story {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="user_id",nullable=false) private User user;
 @Column(length=300) private String caption;
 @Column(name="image_url",length=500) private String imageUrl;
 @Column(nullable=false) private LocalDateTime createdAt;
 @Column(nullable=false) private LocalDateTime expiresAt;
 @PrePersist public void prePersist(){if(createdAt==null)createdAt=LocalDateTime.now();if(expiresAt==null)expiresAt=createdAt.plusHours(24);}
 public Long getId(){return id;} public User getUser(){return user;} public void setUser(User v){user=v;} public String getCaption(){return caption;} public void setCaption(String v){caption=v;} public String getImageUrl(){return imageUrl;} public void setImageUrl(String v){imageUrl=v;} public LocalDateTime getCreatedAt(){return createdAt;} public LocalDateTime getExpiresAt(){return expiresAt;}
}
