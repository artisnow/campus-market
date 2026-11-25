package edu.sysu.market.service;
import edu.sysu.market.domain.ProductStatus;
import edu.sysu.market.entity.*;
import edu.sysu.market.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;
@Service
public class ProductService {
 private final ProductRepository products; private final FavoriteRepository favorites; private final MessageRepository messages;
 private static final Map<String,double[]> CAMPUS=Map.of(
  "广州校区南校园",new double[]{23.0983,113.2970},"广州校区北校园",new double[]{23.1260,113.2800},
  "广州校区东校园",new double[]{23.0650,113.3890},"珠海校区",new double[]{22.3575,113.5420},
  "深圳校区",new double[]{22.5350,113.9300});
 public ProductService(ProductRepository p,FavoriteRepository f,MessageRepository m){products=p;favorites=f;messages=m;}
 @Transactional(readOnly=true)
 public Map<String,Object> list(String keyword,String category,String campus,String sort,String condition,BigDecimal minPrice,BigDecimal maxPrice,int page,int size,User viewer){
  List<Product> all=products.findByStatusOrderByCreatedAtDesc(ProductStatus.ACTIVE);
  String q=keyword==null?"":keyword.trim().toLowerCase();
  all=all.stream().filter(p->q.isBlank()||p.getTitle().toLowerCase().contains(q)||p.getDescription().toLowerCase().contains(q))
   .filter(p->category==null||category.isBlank()||"全部".equals(category)||p.getCategory().equals(category))
   .filter(p->campus==null||campus.isBlank()||"全部校区".equals(campus)||p.getCampus().equals(campus))
   .filter(p->condition==null||condition.isBlank()||"全部成色".equals(condition)||p.getItemCondition().equals(condition))
   .filter(p->minPrice==null||p.getPrice().compareTo(minPrice)>=0)
   .filter(p->maxPrice==null||p.getPrice().compareTo(maxPrice)<=0)
   .collect(Collectors.toCollection(ArrayList::new));
  if("oldest".equals(sort))all.sort(Comparator.comparing(Product::getCreatedAt));
  else if("priceAsc".equals(sort))all.sort(Comparator.comparing(Product::getPrice));
  else if("priceDesc".equals(sort))all.sort(Comparator.comparing(Product::getPrice).reversed());
  else if("popular".equals(sort))all.sort(Comparator.comparing(Product::getViews).reversed());
  int safeSize=Math.max(1,Math.min(size,40)),safePage=Math.max(1,page);
  int from=Math.min((safePage-1)*safeSize,all.size()),to=Math.min(from+safeSize,all.size());
  Map<String,Object> result=new LinkedHashMap<>();result.put("items",all.subList(from,to).stream().map(p->toMap(p,viewer)).toList());
  result.put("total",all.size());result.put("page",safePage);result.put("size",safeSize);return result;
 }
 @Transactional
 public Map<String,Object> detail(Long id,User viewer){
  Product p=products.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"商品不存在"));
  if(p.getStatus()==ProductStatus.REMOVED)throw new ResponseStatusException(HttpStatus.NOT_FOUND,"商品已下架");
  p.setViews(p.getViews()+1);
  List<Map<String,Object>> messageList=messages.findTop30ByProduct_IdOrderByCreatedAtAsc(id).stream().map(this::messageMap).toList();
  Map<String,Object> result=new LinkedHashMap<>(toMap(p,viewer));result.put("messages",messageList);
  result.put("sellerCreatedAt",p.getSeller().getCreatedAt());return result;
 }
 @Transactional
 public Map<String,Object> create(User seller,String title,String description,BigDecimal price,String condition,String category,String campus,String location,String imageUrl){
  Product p=new Product();p.setTitle(title.trim());p.setDescription(description.trim());p.setPrice(price);p.setItemCondition(condition);
  p.setCategory(category);p.setCampus(campus);p.setMeetupLocation(location.trim());
  p.setImageUrl(imageUrl==null||imageUrl.isBlank()?defaultImage(category):imageUrl);p.setSeller(seller);p.setStatus(ProductStatus.ACTIVE);
  double[] xy=CAMPUS.getOrDefault(campus,CAMPUS.get("广州校区南校园"));p.setLatitude(xy[0]);p.setLongitude(xy[1]);
  return toMap(products.save(p),seller);
 }
 @Transactional
 public Map<String,Object> addMessage(User sender,Long productId,String content){
  Product p=products.findById(productId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"商品不存在"));
  if(p.getStatus()==ProductStatus.REMOVED)throw new ResponseStatusException(HttpStatus.NOT_FOUND,"商品已下架");
  Message m=new Message();m.setProduct(p);m.setSender(sender);m.setContent(content.trim());return messageMap(messages.save(m));
 }
 @Transactional
 public Map<String,Object> toggleFavorite(User user,Long productId){
  Product p=products.findById(productId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"商品不存在"));
  if(favorites.existsByUser_IdAndProduct_Id(user.getId(),productId)){
   favorites.deleteByUser_IdAndProduct_Id(user.getId(),productId);return Map.of("favorited",false,"message","已取消收藏");
  }
  Favorite f=new Favorite();f.setUser(user);f.setProduct(p);favorites.save(f);return Map.of("favorited",true,"message","已加入收藏");
 }
 @Transactional(readOnly=true) public List<Map<String,Object>> myProducts(User u){return products.findBySeller_IdOrderByCreatedAtDesc(u.getId()).stream().map(p->toMap(p,u)).toList();}
 @Transactional(readOnly=true) public List<Map<String,Object>> favorites(User u){return favorites.findByUser_IdOrderByCreatedAtDesc(u.getId()).stream().map(f->toMap(f.getProduct(),u)).toList();}
 @Transactional(readOnly=true) public List<Map<String,Object>> mapMarkers(User viewer){return products.findByStatusOrderByCreatedAtDesc(ProductStatus.ACTIVE).stream().filter(p->p.getLatitude()!=null&&p.getLongitude()!=null).map(p->toMap(p,viewer)).toList();}
 @Transactional public void removeByOwner(User u,Long id){
  Product p=products.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"商品不存在"));
  if(!p.getSeller().getId().equals(u.getId()))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"只能下架自己发布的商品");
  if(p.getStatus()==ProductStatus.SOLD||p.getStatus()==ProductStatus.RESERVED)throw new ResponseStatusException(HttpStatus.CONFLICT,"已预订或已售出的商品不能直接下架");
  p.setStatus(ProductStatus.REMOVED);
 }
 public Map<String,Object> toMap(Product p,User viewer){
  Map<String,Object> m=new LinkedHashMap<>();m.put("id",p.getId());m.put("title",p.getTitle());m.put("description",p.getDescription());
  m.put("price",p.getPrice());m.put("itemCondition",p.getItemCondition());m.put("category",p.getCategory());m.put("campus",p.getCampus());
  m.put("meetupLocation",p.getMeetupLocation());m.put("latitude",p.getLatitude());m.put("longitude",p.getLongitude());
  m.put("imageUrl",p.getImageUrl());m.put("status",p.getStatus());m.put("views",p.getViews());m.put("createdAt",p.getCreatedAt());
  m.put("seller",Map.of("id",p.getSeller().getId(),"name",p.getSeller().getName(),"campus",p.getSeller().getCampus(),"role",p.getSeller().getRole()));
  m.put("favorited",viewer!=null&&favorites.existsByUser_IdAndProduct_Id(viewer.getId(),p.getId()));return m;
 }
 private Map<String,Object> messageMap(Message x){
  Map<String,Object> m=new LinkedHashMap<>();m.put("id",x.getId());m.put("content",x.getContent());m.put("createdAt",x.getCreatedAt());
  m.put("sender",Map.of("id",x.getSender().getId(),"name",x.getSender().getName()));return m;
 }
 private String defaultImage(String category){
  return switch(category==null?"":category){case "数码电子"->"/images/tablet.svg";case "书籍教材"->"/images/book.svg";
   case "运动户外"->"/images/bike.svg";case "生活用品"->"/images/lamp.svg";case "宿舍家具"->"/images/chair.svg";default->"/images/headphones.svg";};
 }
}
