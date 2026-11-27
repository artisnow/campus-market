package edu.sysu.market.entity;
import edu.sysu.market.domain.Role;
import edu.sysu.market.domain.UserStatus;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity
@Table(name="users", indexes={@Index(name="idx_users_email",columnList="email",unique=true),@Index(name="idx_users_student_no",columnList="student_no",unique=true)})
public class User {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false,length=60) private String name;
 @Column(name="student_no",nullable=false,unique=true,length=30) private String studentNo;
 @Column(nullable=false,unique=true,length=120) private String email;
 @Column(name="password_hash",nullable=false,length=100) private String passwordHash;
 @Column(nullable=false,length=60) private String campus;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private Role role=Role.USER;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private UserStatus status=UserStatus.ACTIVE;
 @Column(length=500) private String avatarUrl;
 @Column(length=500) private String bio;
 @Column(name="allow_messages_from_following") private Boolean allowMessagesFromFollowing=false;
 @Column(name="schedule_visibility",nullable=false,length=20,columnDefinition="varchar(20) default 'PUBLIC'") private String scheduleVisibility="PUBLIC";
 @Column(nullable=false) private LocalDateTime createdAt;
 @PrePersist public void prePersist(){if(createdAt==null)createdAt=LocalDateTime.now();}
 public Long getId(){return id;} public void setId(Long v){id=v;}
 public String getName(){return name;} public void setName(String v){name=v;}
 public String getStudentNo(){return studentNo;} public void setStudentNo(String v){studentNo=v;}
 public String getEmail(){return email;} public void setEmail(String v){email=v;}
 public String getPasswordHash(){return passwordHash;} public void setPasswordHash(String v){passwordHash=v;}
 public String getCampus(){return campus;} public void setCampus(String v){campus=v;}
 public Role getRole(){return role;} public void setRole(Role v){role=v;}
 public UserStatus getStatus(){return status;} public void setStatus(UserStatus v){status=v;}
 public String getAvatarUrl(){return avatarUrl;} public void setAvatarUrl(String v){avatarUrl=v;}
 public String getBio(){return bio;} public void setBio(String v){bio=v;}
 public Boolean getAllowMessagesFromFollowing(){return allowMessagesFromFollowing==null?false:allowMessagesFromFollowing;} public void setAllowMessagesFromFollowing(Boolean v){allowMessagesFromFollowing=v;}
 public String getScheduleVisibility(){return scheduleVisibility==null||scheduleVisibility.isBlank()?"PUBLIC":scheduleVisibility;}
 public void setScheduleVisibility(String v){scheduleVisibility=(v==null||v.isBlank())?"PUBLIC":v;}
 public LocalDateTime getCreatedAt(){return createdAt;}
}
