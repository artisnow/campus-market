package edu.sysu.market.repository;

import edu.sysu.market.entity.CourseSchedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CourseScheduleRepository extends JpaRepository<CourseSchedule, Long> {
    List<CourseSchedule> findByOwner_IdOrderByDayOfWeekAscStartTimeAsc(Long ownerId);
    Optional<CourseSchedule> findByIdAndOwner_Id(Long id, Long ownerId);
}
