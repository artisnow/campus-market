package edu.sysu.market.repository;
import edu.sysu.market.entity.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface FavoriteRepository extends JpaRepository<Favorite,Long>{
 boolean existsByUser_IdAndProduct_Id(Long userId,Long productId);
 void deleteByUser_IdAndProduct_Id(Long userId,Long productId);
 List<Favorite> findByUser_IdOrderByCreatedAtDesc(Long userId);
}
