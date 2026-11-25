package edu.sysu.market.repository;
import edu.sysu.market.entity.PostFavorite; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List;
public interface PostFavoriteRepository extends JpaRepository<PostFavorite,Long>{ boolean existsByUser_IdAndPost_Id(Long userId,Long postId); void deleteByUser_IdAndPost_Id(Long userId,Long postId); List<PostFavorite> findByUser_IdOrderByCreatedAtDesc(Long userId); }
