package edu.sysu.market.controller;
import edu.sysu.market.service.CurrentUserService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import java.io.IOException;
import java.nio.file.*;
import java.util.*;
@RestController
@RequestMapping("/api/uploads")
public class UploadController {
 @Value("${app.upload-dir:uploads}") private String uploadDir;
 private final CurrentUserService current;
 public UploadController(CurrentUserService c){current=c;}
 @PostMapping public Map<String,Object> upload(@RequestParam("file") MultipartFile file,HttpSession s)throws IOException{
  current.require(s);if(file.isEmpty())throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"请选择图片");
  if(file.getSize()>5*1024*1024)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"图片不能超过 5MB");
  String type=file.getContentType()==null?"":file.getContentType().toLowerCase(Locale.ROOT);
  if(!Set.of("image/jpeg","image/png","image/webp","image/gif").contains(type))
   throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"仅支持 JPG、PNG、WEBP 或 GIF 图片");
  String original=file.getOriginalFilename()==null?"":file.getOriginalFilename();
  String ext=original.contains(".")?original.substring(original.lastIndexOf('.')):".jpg";
  if(!ext.matches("\\.(jpg|jpeg|png|webp|gif)"))ext=".jpg";
  String filename=UUID.randomUUID()+ext.toLowerCase(Locale.ROOT);Path dir=Path.of(uploadDir).toAbsolutePath().normalize();
  Files.createDirectories(dir);Files.copy(file.getInputStream(),dir.resolve(filename),StandardCopyOption.REPLACE_EXISTING);
  return Map.of("url","/uploads/"+filename,"filename",filename);
 }
}
