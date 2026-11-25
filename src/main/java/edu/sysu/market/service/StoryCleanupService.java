package edu.sysu.market.service;
import edu.sysu.market.repository.StoryRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
@Service
public class StoryCleanupService {
 private final StoryRepository stories;
 public StoryCleanupService(StoryRepository stories){this.stories=stories;}
 @Scheduled(fixedDelay=3600000)
 @Transactional
 public void removeExpiredStories(){stories.deleteByExpiresAtBefore(LocalDateTime.now());}
}
