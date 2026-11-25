package edu.sysu.market.controller;
import edu.sysu.market.entity.User;
import edu.sysu.market.service.CurrentUserService;
import edu.sysu.market.service.ProductService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.Map;
@RestController
@RequestMapping("/api")
public class ProductController {
 private final ProductService products;private final CurrentUserService current;
 public ProductController(ProductService p,CurrentUserService c){products=p;current=c;}
 public record CreateProductRequest(@NotBlank @Size(max=100) String title,@NotBlank @Size(max=3000) String description,
  @NotNull @DecimalMin("0.01") @Digits(integer=8,fraction=2) BigDecimal price,@NotBlank String itemCondition,
  @NotBlank String category,@NotBlank String campus,@NotBlank String meetupLocation,String imageUrl){}
 public record MessageRequest(@NotBlank @Size(max=500) String content){}
 @GetMapping("/products")
 public Map<String,Object> list(@RequestParam(required=false) String keyword,@RequestParam(required=false) String category,
  @RequestParam(required=false) String campus,@RequestParam(defaultValue="newest") String sort,
  @RequestParam(required=false) String condition,@RequestParam(required=false) BigDecimal minPrice,@RequestParam(required=false) BigDecimal maxPrice,
  @RequestParam(defaultValue="1") int page,@RequestParam(defaultValue="12") int size,HttpSession session){
  return products.list(keyword,category,campus,sort,condition,minPrice,maxPrice,page,size,current.optional(session));
 }
 @GetMapping("/products/{id}") public Map<String,Object> detail(@PathVariable Long id,HttpSession session){return products.detail(id,current.optional(session));}
 @PostMapping("/products") @ResponseStatus(HttpStatus.CREATED)
 public Map<String,Object> create(@Valid @RequestBody CreateProductRequest r,HttpSession session){
  User u=current.require(session);return products.create(u,r.title(),r.description(),r.price(),r.itemCondition(),r.category(),r.campus(),r.meetupLocation(),r.imageUrl());
 }
 @PostMapping("/products/{id}/favorite") public Map<String,Object> favorite(@PathVariable Long id,HttpSession session){return products.toggleFavorite(current.require(session),id);}
 @PostMapping("/products/{id}/messages") @ResponseStatus(HttpStatus.CREATED)
 public Map<String,Object> message(@PathVariable Long id,@Valid @RequestBody MessageRequest r,HttpSession session){return products.addMessage(current.require(session),id,r.content());}
 @DeleteMapping("/products/{id}") public Map<String,Object> remove(@PathVariable Long id,HttpSession session){products.removeByOwner(current.require(session),id);return Map.of("message","商品已下架");}
}
