package edu.sysu.market.repository;
import edu.sysu.market.entity.PostLike; import org.springframework.data.jpa.repository.JpaRepository;
public interface PostLikeRepository extends JpaRepository<PostLike,Long>{ boolean existsByUser_IdAndPost_Id(Long userId,Long postId); long countByPost_Id(Long postId); void deleteByUser_IdAndPost_Id(Long userId,Long postId); }
