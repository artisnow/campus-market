package edu.sysu.market.repository;
import edu.sysu.market.entity.CommunityPost; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List;
public interface CommunityPostRepository extends JpaRepository<CommunityPost,Long>{ List<CommunityPost> findTop100ByOrderByCreatedAtDesc(); List<CommunityPost> findByAuthor_IdOrderByCreatedAtDesc(Long authorId); }
