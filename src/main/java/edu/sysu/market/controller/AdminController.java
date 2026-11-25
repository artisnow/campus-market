package edu.sysu.market.controller;
import edu.sysu.market.domain.*;
import edu.sysu.market.entity.*;
import edu.sysu.market.repository.*;
import edu.sysu.market.service.*;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
@RestController
@RequestMapping("/api/admin")
public class AdminController {
 private final CurrentUserService current;private final UserRepository users;private final ProductRepository products;
 private final TradeOrderRepository orders;private final ProductService productService;private final OrderService orderService;
 public AdminController(CurrentUserService c,UserRepository u,ProductRepository p,TradeOrderRepository o,ProductService ps,OrderService os){
  current=c;users=u;products=p;orders=o;productService=ps;orderService=os;
 }
 @GetMapping("/overview") public Map<String,Object> overview(HttpSession s){
  current.requireAdmin(s);Map<String,Object> m=new LinkedHashMap<>();m.put("users",users.count());m.put("products",products.count());
  m.put("activeProducts",products.findByStatusOrderByCreatedAtDesc(ProductStatus.ACTIVE).size());m.put("orders",orders.count());
  m.put("pendingOrders",orders.findAllByOrderByCreatedAtDesc().stream().filter(o->o.getStatus()==TradeStatus.PENDING_PAYMENT).count());return m;
 }
 @GetMapping("/users") public Object allUsers(HttpSession s){current.requireAdmin(s);return users.findAll().stream().map(this::userMap).toList();}
 @GetMapping("/products") @Transactional(readOnly=true) public Object allProducts(HttpSession s){
  current.requireAdmin(s);return products.findAll().stream().sorted((a,b)->b.getCreatedAt().compareTo(a.getCreatedAt())).map(p->productService.toMap(p,null)).toList();
 }
 @GetMapping("/orders") @Transactional(readOnly=true) public Object allOrders(HttpSession s){current.requireAdmin(s);return orders.findAllByOrderByCreatedAtDesc().stream().map(orderService::toMap).toList();}
 public record ProductStatusRequest(ProductStatus status){} public record UserStatusRequest(UserStatus status){}
 @PatchMapping("/products/{id}/status") @Transactional
 public Map<String,Object> productStatus(@PathVariable Long id,@RequestBody ProductStatusRequest r,HttpSession s){
  current.requireAdmin(s);Product p=products.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"商品不存在"));
  if(r.status()==null)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"商品状态不能为空");p.setStatus(r.status());return Map.of("message","商品状态已更新","status",p.getStatus());
 }
 @PatchMapping("/users/{id}/status") @Transactional
 public Map<String,Object> userStatus(@PathVariable Long id,@RequestBody UserStatusRequest r,HttpSession s){
  User admin=current.requireAdmin(s);User u=users.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"用户不存在"));
  if(u.getId().equals(admin.getId()))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"不能修改当前管理员自己的状态");
  if(r.status()==null)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"用户状态不能为空");u.setStatus(r.status());return Map.of("message","用户状态已更新","status",u.getStatus());
 }
 private Map<String,Object> userMap(User u){
  Map<String,Object> m=new LinkedHashMap<>();m.put("id",u.getId());m.put("name",u.getName());m.put("studentNo",u.getStudentNo());
  m.put("email",u.getEmail());m.put("campus",u.getCampus());m.put("role",u.getRole());m.put("status",u.getStatus());m.put("createdAt",u.getCreatedAt());return m;
 }
}
