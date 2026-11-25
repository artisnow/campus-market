package edu.sysu.market.entity;
import edu.sysu.market.domain.ProductStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Entity
@Table(name="products",indexes={@Index(name="idx_products_status_created",columnList="status,created_at"),@Index(name="idx_products_campus",columnList="campus")})
public class Product {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false,length=100) private String title;
 @Column(nullable=false,length=3000) private String description;
 @Column(nullable=false,precision=10,scale=2) private BigDecimal price;
 @Column(name="item_condition",nullable=false,length=30) private String itemCondition;
 @Column(nullable=false,length=40) private String category;
 @Column(nullable=false,length=60) private String campus;
 @Column(name="meetup_location",nullable=false,length=120) private String meetupLocation;
 private Double latitude; private Double longitude;
 @Column(name="image_url",length=500) private String imageUrl;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private ProductStatus status=ProductStatus.ACTIVE;
 @Column(nullable=false) private Integer views=0;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="seller_id",nullable=false) private User seller;
 @Column(nullable=false) private LocalDateTime createdAt;
 @PrePersist public void prePersist(){if(createdAt==null)createdAt=LocalDateTime.now();if(views==null)views=0;}
 public Long getId(){return id;} public void setId(Long v){id=v;}
 public String getTitle(){return title;} public void setTitle(String v){title=v;}
 public String getDescription(){return description;} public void setDescription(String v){description=v;}
 public BigDecimal getPrice(){return price;} public void setPrice(BigDecimal v){price=v;}
 public String getItemCondition(){return itemCondition;} public void setItemCondition(String v){itemCondition=v;}
 public String getCategory(){return category;} public void setCategory(String v){category=v;}
 public String getCampus(){return campus;} public void setCampus(String v){campus=v;}
 public String getMeetupLocation(){return meetupLocation;} public void setMeetupLocation(String v){meetupLocation=v;}
 public Double getLatitude(){return latitude;} public void setLatitude(Double v){latitude=v;}
 public Double getLongitude(){return longitude;} public void setLongitude(Double v){longitude=v;}
 public String getImageUrl(){return imageUrl;} public void setImageUrl(String v){imageUrl=v;}
 public ProductStatus getStatus(){return status;} public void setStatus(ProductStatus v){status=v;}
 public Integer getViews(){return views;} public void setViews(Integer v){views=v;}
 public User getSeller(){return seller;} public void setSeller(User v){seller=v;}
 public LocalDateTime getCreatedAt(){return createdAt;}
}
