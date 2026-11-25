package edu.sysu.market.repository;
import edu.sysu.market.domain.ProductStatus;
import edu.sysu.market.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface ProductRepository extends JpaRepository<Product,Long>{
 List<Product> findByStatusOrderByCreatedAtDesc(ProductStatus status);
 List<Product> findBySeller_IdOrderByCreatedAtDesc(Long sellerId);
}
