package edu.sysu.market.controller;
import edu.sysu.market.entity.User;
import edu.sysu.market.service.AuthService;
import edu.sysu.market.service.CurrentUserService;
import jakarta.servlet.http.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
@RestController
@RequestMapping("/api/auth")
public class AuthController {
 private final AuthService auth;private final CurrentUserService current;
 public AuthController(AuthService a,CurrentUserService c){auth=a;current=c;}
 public record RegisterRequest(@NotBlank @Size(max=60) String name,@NotBlank @Size(max=30) String studentNo,
  @NotBlank @Email @Size(max=120) String email,@NotBlank @Size(min=8,max=72) String password,@NotBlank String campus){}
 public record LoginRequest(@NotBlank @Email String email,@NotBlank String password){}
 @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED)
 public Map<String,Object> register(@Valid @RequestBody RegisterRequest r,HttpServletRequest req){
  User u=auth.register(r.name(),r.studentNo(),r.email(),r.password(),r.campus());newSession(req,u);return userMap(u);
 }
 @PostMapping("/login")
 public Map<String,Object> login(@Valid @RequestBody LoginRequest r,HttpServletRequest req){
  User u=auth.login(r.email(),r.password());newSession(req,u);return userMap(u);
 }
 @GetMapping("/me") public Map<String,Object> me(HttpSession s){
  User u=current.require(s);return userMap(u);
 }
 @PostMapping("/logout") public Map<String,Object> logout(HttpSession s){if(s!=null)s.invalidate();return Map.of("message","已安全退出");}
 private void newSession(HttpServletRequest req,User u){HttpSession old=req.getSession(false);if(old!=null)old.invalidate();req.getSession(true).setAttribute(CurrentUserService.SESSION_USER_ID,u.getId());}
 private Map<String,Object> userMap(User u){
  Map<String,Object> m=new LinkedHashMap<>();m.put("id",u.getId());m.put("name",u.getName());m.put("studentNo",u.getStudentNo());
  m.put("email",u.getEmail());m.put("campus",u.getCampus());m.put("role",u.getRole());m.put("status",u.getStatus());
  m.put("avatarUrl",u.getAvatarUrl());m.put("bio",u.getBio());m.put("allowMessagesFromFollowing",u.getAllowMessagesFromFollowing());m.put("createdAt",u.getCreatedAt());return m;
 }
}
