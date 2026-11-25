package edu.sysu.market.service;
import edu.sysu.market.domain.Role;
import edu.sysu.market.domain.UserStatus;
import edu.sysu.market.entity.User;
import edu.sysu.market.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
@Service
public class AuthService {
 private final UserRepository users; private final PasswordEncoder encoder;
 public AuthService(UserRepository users,PasswordEncoder encoder){this.users=users;this.encoder=encoder;}
 @Transactional
 public User register(String name,String studentNo,String email,String password,String campus){
  String normalizedEmail=email.trim().toLowerCase(); String normalizedNo=studentNo.trim();
  if(users.existsByEmailIgnoreCase(normalizedEmail))throw new ResponseStatusException(HttpStatus.CONFLICT,"该邮箱已注册");
  if(users.existsByStudentNo(normalizedNo))throw new ResponseStatusException(HttpStatus.CONFLICT,"该学号已注册");
  User u=new User();u.setName(name.trim());u.setStudentNo(normalizedNo);u.setEmail(normalizedEmail);
  u.setPasswordHash(encoder.encode(password));u.setCampus(campus);u.setRole(Role.USER);u.setStatus(UserStatus.ACTIVE);
  return users.save(u);
 }
 public User login(String email,String password){
  User u=users.findByEmailIgnoreCase(email.trim()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"邮箱或密码错误"));
  if(u.getStatus()==UserStatus.BLOCKED)throw new ResponseStatusException(HttpStatus.FORBIDDEN,"账号已被限制，请联系管理员");
  if(!encoder.matches(password,u.getPasswordHash()))throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"邮箱或密码错误");
  return u;
 }
}
