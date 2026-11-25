package edu.sysu.market.repository;
import edu.sysu.market.entity.PostComment; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List;
public interface PostCommentRepository extends JpaRepository<PostComment,Long>{ List<PostComment> findTop5ByPost_IdOrderByCreatedAtAsc(Long postId); long countByPost_Id(Long postId); }
