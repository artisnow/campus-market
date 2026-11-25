package edu.sysu.market.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="user_follows", uniqueConstraints=@UniqueConstraint(name="uk_follow_pair", columnNames={"follower_id","followed_id"}))
public class UserFollow {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="follower_id",nullable=false) private User follower;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="followed_id",nullable=false) private User followed;
 @Column(nullable=false) private LocalDateTime createdAt;
 @PrePersist public void prePersist(){if(createdAt==null)createdAt=LocalDateTime.now();}
 public Long getId(){return id;} public User getFollower(){return follower;} public void setFollower(User v){follower=v;} public User getFollowed(){return followed;} public void setFollowed(User v){followed=v;}
}
