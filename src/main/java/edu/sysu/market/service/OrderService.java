package edu.sysu.market.service;
import edu.sysu.market.domain.ProductStatus;
import edu.sysu.market.domain.TradeStatus;
import edu.sysu.market.entity.Product;
import edu.sysu.market.entity.TradeOrder;
import edu.sysu.market.entity.User;
import edu.sysu.market.repository.ProductRepository;
import edu.sysu.market.repository.TradeOrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.*;
@Service
public class OrderService {
 private final TradeOrderRepository orders;private final ProductRepository products;
 public OrderService(TradeOrderRepository o,ProductRepository p){orders=o;products=p;}
 @Transactional public Map<String,Object> create(User buyer,Long productId){
  Product p=products.findById(productId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"商品不存在"));
  if(p.getStatus()!=ProductStatus.ACTIVE)throw new ResponseStatusException(HttpStatus.CONFLICT,"该商品暂不可购买");
  if(p.getSeller().getId().equals(buyer.getId()))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"不能购买自己发布的商品");
  TradeOrder o=new TradeOrder();o.setBuyer(buyer);o.setSeller(p.getSeller());o.setProduct(p);o.setAmount(p.getPrice());o.setStatus(TradeStatus.PENDING_PAYMENT);
  return toMap(orders.save(o));
 }
 @Transactional(readOnly=true) public Map<String,Object> get(Long id,User viewer){TradeOrder o=getOrder(id);ensureParticipant(o,viewer);return toMap(o);}
 @Transactional(readOnly=true) public List<Map<String,Object>> list(User u,String type){
  List<TradeOrder> list="sell".equalsIgnoreCase(type)?orders.findBySeller_IdOrderByCreatedAtDesc(u.getId()):orders.findByBuyer_IdOrderByCreatedAtDesc(u.getId());
  return list.stream().map(this::toMap).toList();
 }
 @Transactional public Map<String,Object> pay(Long id,User buyer){
  TradeOrder o=getOrder(id);if(!o.getBuyer().getId().equals(buyer.getId()))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"只有买家可以支付");
  if(o.getStatus()!=TradeStatus.PENDING_PAYMENT)throw new ResponseStatusException(HttpStatus.CONFLICT,"当前订单状态不能支付");
  Product p=o.getProduct();if(p.getStatus()!=ProductStatus.ACTIVE)throw new ResponseStatusException(HttpStatus.CONFLICT,"商品已被其他订单预订");
  o.setStatus(TradeStatus.PAID);o.setPaidAt(LocalDateTime.now());p.setStatus(ProductStatus.RESERVED);return toMap(o);
 }
 @Transactional public Map<String,Object> handover(Long id,User seller){
  TradeOrder o=getOrder(id);if(!o.getSeller().getId().equals(seller.getId()))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"只有卖家可以确认交付");
  if(o.getStatus()!=TradeStatus.PAID)throw new ResponseStatusException(HttpStatus.CONFLICT,"订单尚未支付或状态不正确");
  o.setStatus(TradeStatus.DELIVERED);o.setHandoverAt(LocalDateTime.now());return toMap(o);
 }
 @Transactional public Map<String,Object> complete(Long id,User buyer){
  TradeOrder o=getOrder(id);if(!o.getBuyer().getId().equals(buyer.getId()))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"只有买家可以确认收货");
  if(o.getStatus()!=TradeStatus.DELIVERED)throw new ResponseStatusException(HttpStatus.CONFLICT,"请等待卖家确认交付");
  o.setStatus(TradeStatus.COMPLETED);o.setCompletedAt(LocalDateTime.now());o.getProduct().setStatus(ProductStatus.SOLD);return toMap(o);
 }
 @Transactional public Map<String,Object> cancel(Long id,User buyer){
  TradeOrder o=getOrder(id);if(!o.getBuyer().getId().equals(buyer.getId()))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"只有买家可以取消待支付订单");
  if(o.getStatus()!=TradeStatus.PENDING_PAYMENT)throw new ResponseStatusException(HttpStatus.CONFLICT,"只有待支付订单可以取消");
  o.setStatus(TradeStatus.CANCELLED);return toMap(o);
 }
 private TradeOrder getOrder(Long id){return orders.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"订单不存在"));}
 private void ensureParticipant(TradeOrder o,User u){if(!o.getBuyer().getId().equals(u.getId())&&!o.getSeller().getId().equals(u.getId()))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"无权查看该订单");}
 public Map<String,Object> toMap(TradeOrder o){
  Map<String,Object> m=new LinkedHashMap<>();m.put("id",o.getId());m.put("amount",o.getAmount());m.put("status",o.getStatus());m.put("createdAt",o.getCreatedAt());
  m.put("paidAt",o.getPaidAt());m.put("handoverAt",o.getHandoverAt());m.put("completedAt",o.getCompletedAt());
  m.put("product",Map.of("id",o.getProduct().getId(),"title",o.getProduct().getTitle(),"imageUrl",o.getProduct().getImageUrl(),"campus",o.getProduct().getCampus(),"meetupLocation",o.getProduct().getMeetupLocation()));
  m.put("buyer",Map.of("id",o.getBuyer().getId(),"name",o.getBuyer().getName()));m.put("seller",Map.of("id",o.getSeller().getId(),"name",o.getSeller().getName()));return m;
 }
}
