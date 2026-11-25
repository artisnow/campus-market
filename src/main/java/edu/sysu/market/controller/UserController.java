package edu.sysu.market.controller;
import edu.sysu.market.entity.User;
import edu.sysu.market.service.CurrentUserService;
import edu.sysu.market.service.ProductService;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController
@RequestMapping("/api/users/me")
public class UserController {
 private final CurrentUserService current;private final ProductService products;
 public UserController(CurrentUserService c,ProductService p){current=c;products=p;}
 @GetMapping("/products") public Object myProducts(HttpSession s){return products.myProducts(current.require(s));}
 @GetMapping("/favorites") public Object favorites(HttpSession s){return products.favorites(current.require(s));}
 @GetMapping("/summary") public Map<String,Object> summary(HttpSession s){
  User u=current.require(s);Map<String,Object> m=new java.util.LinkedHashMap<>();m.put("id",u.getId());m.put("name",u.getName());m.put("email",u.getEmail());m.put("studentNo",u.getStudentNo());m.put("campus",u.getCampus());m.put("role",u.getRole());m.put("avatarUrl",u.getAvatarUrl());m.put("bio",u.getBio());m.put("createdAt",u.getCreatedAt());return m;
 }
}
