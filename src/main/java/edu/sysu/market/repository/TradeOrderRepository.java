package edu.sysu.market.repository;
import edu.sysu.market.entity.TradeOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface TradeOrderRepository extends JpaRepository<TradeOrder,Long>{
 List<TradeOrder> findByBuyer_IdOrderByCreatedAtDesc(Long buyerId);
 List<TradeOrder> findBySeller_IdOrderByCreatedAtDesc(Long sellerId);
 List<TradeOrder> findAllByOrderByCreatedAtDesc();
}
