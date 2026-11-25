package edu.sysu.market.repository;
import edu.sysu.market.entity.Story; import org.springframework.data.jpa.repository.JpaRepository; import java.time.LocalDateTime; import java.util.List;
public interface StoryRepository extends JpaRepository<Story,Long>{ List<Story> findByExpiresAtAfterOrderByCreatedAtDesc(LocalDateTime now); long deleteByExpiresAtBefore(LocalDateTime now); }
