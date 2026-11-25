package edu.sysu.market.controller;
import edu.sysu.market.service.CurrentUserService;
import edu.sysu.market.service.ProductService;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/map")
public class MapController {
 private final ProductService products;private final CurrentUserService current;
 public MapController(ProductService p,CurrentUserService c){products=p;current=c;}
 @GetMapping("/markers") public Object markers(HttpSession s){return products.mapMarkers(current.optional(s));}
}
