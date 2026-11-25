package edu.sysu.market.controller;
import org.springframework.http.*;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
import java.util.stream.Collectors;
@RestControllerAdvice
public class ApiExceptionHandler {
 @ExceptionHandler(ResponseStatusException.class)
 public ResponseEntity<Map<String,Object>> status(ResponseStatusException ex){
  Map<String,Object> b=new LinkedHashMap<>();b.put("success",false);b.put("message",ex.getReason()==null?"请求失败":ex.getReason());b.put("status",ex.getStatusCode().value());
  return ResponseEntity.status(ex.getStatusCode()).body(b);
 }
 @ExceptionHandler(MethodArgumentNotValidException.class)
 public ResponseEntity<Map<String,Object>> validation(MethodArgumentNotValidException ex){
  String msg=ex.getBindingResult().getFieldErrors().stream().map(FieldError::getDefaultMessage).distinct().collect(Collectors.joining("；"));
  return ResponseEntity.badRequest().body(Map.of("success",false,"message",msg.isBlank()?"提交内容不符合要求":msg,"status",400));
 }
 @ExceptionHandler(Exception.class)
 public ResponseEntity<Map<String,Object>> other(Exception ex){
  return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("success",false,"message","服务器暂时无法处理请求，请稍后重试","status",500));
 }
}
