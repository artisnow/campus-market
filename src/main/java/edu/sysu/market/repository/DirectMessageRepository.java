package edu.sysu.market.repository;
import edu.sysu.market.entity.DirectMessage; import org.springframework.data.jpa.repository.JpaRepository; import org.springframework.data.jpa.repository.Query; import org.springframework.data.repository.query.Param; import java.util.List;
public interface DirectMessageRepository extends JpaRepository<DirectMessage,Long>{
 List<DirectMessage> findBySender_IdOrRecipient_IdOrderByCreatedAtDesc(Long senderId,Long recipientId);
 @Query("select m from DirectMessage m where (m.sender.id=:a and m.recipient.id=:b) or (m.sender.id=:b and m.recipient.id=:a) order by m.createdAt asc")
 List<DirectMessage> conversation(@Param("a") Long a,@Param("b") Long b);
 List<DirectMessage> findBySender_IdAndRecipient_IdAndReadAtIsNull(Long senderId,Long recipientId);
}
