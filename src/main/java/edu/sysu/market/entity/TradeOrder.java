package edu.sysu.market.entity;
import edu.sysu.market.domain.TradeStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Entity
@Table(name="trade_orders",indexes={@Index(name="idx_orders_buyer_created",columnList="buyer_id,created_at"),@Index(name="idx_orders_seller_created",columnList="seller_id,created_at")})
public class TradeOrder {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="buyer_id",nullable=false) private User buyer;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="seller_id",nullable=false) private User seller;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="product_id",nullable=false) private Product product;
 @Column(nullable=false,precision=10,scale=2) private BigDecimal amount;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=30) private TradeStatus status=TradeStatus.PENDING_PAYMENT;
 @Column(nullable=false) private LocalDateTime createdAt;
 private LocalDateTime paidAt; private LocalDateTime handoverAt; private LocalDateTime completedAt;
 @PrePersist public void prePersist(){if(createdAt==null)createdAt=LocalDateTime.now();}
 public Long getId(){return id;} public User getBuyer(){return buyer;} public void setBuyer(User v){buyer=v;}
 public User getSeller(){return seller;} public void setSeller(User v){seller=v;}
 public Product getProduct(){return product;} public void setProduct(Product v){product=v;}
 public BigDecimal getAmount(){return amount;} public void setAmount(BigDecimal v){amount=v;}
 public TradeStatus getStatus(){return status;} public void setStatus(TradeStatus v){status=v;}
 public LocalDateTime getCreatedAt(){return createdAt;} public LocalDateTime getPaidAt(){return paidAt;} public void setPaidAt(LocalDateTime v){paidAt=v;}
 public LocalDateTime getHandoverAt(){return handoverAt;} public void setHandoverAt(LocalDateTime v){handoverAt=v;}
 public LocalDateTime getCompletedAt(){return completedAt;} public void setCompletedAt(LocalDateTime v){completedAt=v;}
}
