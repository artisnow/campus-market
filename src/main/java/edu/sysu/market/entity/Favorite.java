package edu.sysu.market.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity
@Table(name="favorites",uniqueConstraints=@UniqueConstraint(name="uk_favorite_user_product",columnNames={"user_id","product_id"}))
public class Favorite {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="user_id",nullable=false) private User user;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="product_id",nullable=false) private Product product;
 @Column(nullable=false) private LocalDateTime createdAt;
 @PrePersist public void prePersist(){if(createdAt==null)createdAt=LocalDateTime.now();}
 public Long getId(){return id;} public User getUser(){return user;} public void setUser(User v){user=v;}
 public Product getProduct(){return product;} public void setProduct(Product v){product=v;}
}
