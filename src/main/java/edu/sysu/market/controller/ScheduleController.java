package edu.sysu.market.controller;

import edu.sysu.market.entity.CourseSchedule;
import edu.sysu.market.entity.User;
import edu.sysu.market.repository.CourseScheduleRepository;
import edu.sysu.market.repository.UserFollowRepository;
import edu.sysu.market.repository.UserRepository;
import edu.sysu.market.service.CurrentUserService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Locale;

/**
 * Course timetable endpoints.
 *
 * Friends are defined as users who follow each other mutually.
 * Schedule privacy is enforced here on the server, not only in the browser.
 */
@RestController
@RequestMapping("/api")
public class ScheduleController {
    private static final String PUBLIC = "PUBLIC";
    private static final String FRIENDS_ONLY = "FRIENDS_ONLY";

    private final CurrentUserService current;
    private final UserRepository users;
    private final UserFollowRepository follows;
    private final CourseScheduleRepository schedules;

    public ScheduleController(CurrentUserService current,
                              UserRepository users,
                              UserFollowRepository follows,
                              CourseScheduleRepository schedules) {
        this.current = current;
        this.users = users;
        this.follows = follows;
        this.schedules = schedules;
    }

    public record ScheduleEntryRequest(
        @NotBlank @Size(max = 100) String courseName,
        @NotNull @Min(1) @Max(7) Integer dayOfWeek,
        @NotNull LocalTime startTime,
        @NotNull LocalTime endTime,
        @Size(max = 120) String location,
        @Size(max = 300) String note
    ) {}

    public record ScheduleVisibilityRequest(
        @NotBlank @Size(max = 20) String visibility
    ) {}

    @GetMapping("/users/me/schedule")
    @Transactional(readOnly = true)
    public Map<String, Object> mySchedule(HttpSession session) {
        User owner = current.require(session);
        return schedulePayload(owner);
    }

    @PostMapping("/users/me/schedule")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Map<String, Object> createEntry(@Valid @RequestBody ScheduleEntryRequest request,
                                           HttpSession session) {
        User owner = current.require(session);
        validateTimeRange(request);

        CourseSchedule entry = new CourseSchedule();
        entry.setOwner(owner);
        applyRequest(entry, request);
        return entryMap(schedules.save(entry));
    }

    @PutMapping("/users/me/schedule/{entryId}")
    @Transactional
    public Map<String, Object> updateEntry(@PathVariable Long entryId,
                                           @Valid @RequestBody ScheduleEntryRequest request,
                                           HttpSession session) {
        User owner = current.require(session);
        validateTimeRange(request);

        CourseSchedule entry = schedules.findByIdAndOwner_Id(entryId, owner.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "课程不存在或无权修改"));
        applyRequest(entry, request);
        return entryMap(entry);
    }

    @DeleteMapping("/users/me/schedule/{entryId}")
    @Transactional
    public Map<String, Object> deleteEntry(@PathVariable Long entryId, HttpSession session) {
        User owner = current.require(session);
        CourseSchedule entry = schedules.findByIdAndOwner_Id(entryId, owner.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "课程不存在或无权删除"));
        schedules.delete(entry);
        return Map.of("deleted", true);
    }

    @PatchMapping("/users/me/schedule-privacy")
    @Transactional
    public Map<String, Object> updateVisibility(@Valid @RequestBody ScheduleVisibilityRequest request,
                                               HttpSession session) {
        User owner = current.require(session);
        String visibility = request.visibility().trim().toUpperCase(Locale.ROOT);
        if (!PUBLIC.equals(visibility) && !FRIENDS_ONLY.equals(visibility)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "课表权限只能设置为 PUBLIC 或 FRIENDS_ONLY");
        }
        owner.setScheduleVisibility(visibility);
        return Map.of("visibility", owner.getScheduleVisibility());
    }

    @GetMapping("/community/users/{userId}/schedule")
    @Transactional(readOnly = true)
    public Map<String, Object> publicSchedule(@PathVariable Long userId, HttpSession session) {
        User owner = users.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "用户不存在"));
        User viewer = current.optional(session);

        boolean isOwner = viewer != null && viewer.getId().equals(owner.getId());
        boolean isFriend = viewer != null && areFriends(owner.getId(), viewer.getId());

        if (!isOwner && FRIENDS_ONLY.equals(owner.getScheduleVisibility()) && !isFriend) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "该同学设置了仅好友可查看课表");
        }

        return schedulePayload(owner);
    }

    private Map<String, Object> schedulePayload(User owner) {
        List<Map<String, Object>> entries = schedules
            .findByOwner_IdOrderByDayOfWeekAscStartTimeAsc(owner.getId())
            .stream()
            .map(this::entryMap)
            .toList();

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("visibility", owner.getScheduleVisibility());
        payload.put("entries", entries);
        return payload;
    }

    private boolean areFriends(Long ownerId, Long viewerId) {
        return follows.existsByFollower_IdAndFollowed_Id(ownerId, viewerId)
            && follows.existsByFollower_IdAndFollowed_Id(viewerId, ownerId);
    }

    private void validateTimeRange(ScheduleEntryRequest request) {
        if (request.endTime() == null || request.startTime() == null
            || !request.endTime().isAfter(request.startTime())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "课程结束时间必须晚于开始时间");
        }
    }

    private void applyRequest(CourseSchedule entry, ScheduleEntryRequest request) {
        entry.setCourseName(request.courseName().trim());
        entry.setDayOfWeek(request.dayOfWeek());
        entry.setStartTime(request.startTime());
        entry.setEndTime(request.endTime());
        entry.setLocation(request.location() == null ? "" : request.location().trim());
        entry.setNote(request.note() == null ? "" : request.note().trim());
    }

    private Map<String, Object> entryMap(CourseSchedule entry) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", entry.getId());
        map.put("courseName", entry.getCourseName());
        map.put("dayOfWeek", entry.getDayOfWeek());
        map.put("startTime", entry.getStartTime());
        map.put("endTime", entry.getEndTime());
        map.put("location", entry.getLocation());
        map.put("note", entry.getNote());
        return map;
    }
}
