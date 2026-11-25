package edu.sysu.market.controller;
import edu.sysu.market.service.CurrentUserService;
import edu.sysu.market.service.OrderService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController
@RequestMapping("/api/orders")
public class OrderController {
 private final OrderService orders;private final CurrentUserService current;
 public OrderController(OrderService o,CurrentUserService c){orders=o;current=c;}
 public record CreateOrderRequest(@NotNull Long productId){}
 @PostMapping @ResponseStatus(HttpStatus.CREATED)
 public Map<String,Object> create(@Valid @RequestBody CreateOrderRequest r,HttpSession s){return orders.create(current.require(s),r.productId());}
 @GetMapping public Object list(@RequestParam(defaultValue="buy") String type,HttpSession s){return orders.list(current.require(s),type);}
 @GetMapping("/{id}") public Map<String,Object> get(@PathVariable Long id,HttpSession s){return orders.get(id,current.require(s));}
 @PostMapping("/{id}/pay") public Map<String,Object> pay(@PathVariable Long id,HttpSession s){return orders.pay(id,current.require(s));}
 @PostMapping("/{id}/handover") public Map<String,Object> handover(@PathVariable Long id,HttpSession s){return orders.handover(id,current.require(s));}
 @PostMapping("/{id}/complete") public Map<String,Object> complete(@PathVariable Long id,HttpSession s){return orders.complete(id,current.require(s));}
 @PostMapping("/{id}/cancel") public Map<String,Object> cancel(@PathVariable Long id,HttpSession s){return orders.cancel(id,current.require(s));}
}
