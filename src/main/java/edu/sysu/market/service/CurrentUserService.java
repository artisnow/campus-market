package edu.sysu.market.service;
import edu.sysu.market.domain.Role;
import edu.sysu.market.domain.UserStatus;
import edu.sysu.market.entity.User;
import edu.sysu.market.repository.UserRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
@Service
public class CurrentUserService {
 public static final String SESSION_USER_ID="SYSU_MARKET_USER_ID";
 private final UserRepository userRepository;
 public CurrentUserService(UserRepository repo){this.userRepository=repo;}
 public User optional(HttpSession session){
  if(session==null||session.getAttribute(SESSION_USER_ID)==null)return null;
  Object value=session.getAttribute(SESSION_USER_ID);
  Long id=value instanceof Long?(Long)value:Long.valueOf(value.toString());
  return userRepository.findById(id).orElse(null);
 }
 public User require(HttpSession session){
  User user=optional(session);
  if(user==null)throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"请先登录后再操作");
  if(user.getStatus()==UserStatus.BLOCKED){session.invalidate();throw new ResponseStatusException(HttpStatus.FORBIDDEN,"账号当前不可用，请联系管理员");}
  return user;
 }
 public User requireAdmin(HttpSession session){
  User user=require(session);
  if(user.getRole()!=Role.ADMIN)throw new ResponseStatusException(HttpStatus.FORBIDDEN,"当前操作需要管理员权限");
  return user;
 }
}
