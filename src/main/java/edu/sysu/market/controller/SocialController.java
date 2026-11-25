package edu.sysu.market.controller;

import edu.sysu.market.entity.*;
import edu.sysu.market.repository.*;
import edu.sysu.market.service.CurrentUserService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api")
public class SocialController {
    private final CurrentUserService current;
    private final UserRepository users;
    private final CommunityPostRepository posts;
    private final PostLikeRepository likes;
    private final PostFavoriteRepository postFavorites;
    private final PostCommentRepository comments;
    private final StoryRepository stories;
    private final UserFollowRepository follows;
    private final DirectMessageRepository directMessages;

    public SocialController(CurrentUserService current, UserRepository users, CommunityPostRepository posts,
                            PostLikeRepository likes, PostFavoriteRepository postFavorites,
                            PostCommentRepository comments, StoryRepository stories,
                            UserFollowRepository follows, DirectMessageRepository directMessages) {
        this.current = current;
        this.users = users;
        this.posts = posts;
        this.likes = likes;
        this.postFavorites = postFavorites;
        this.comments = comments;
        this.stories = stories;
        this.follows = follows;
        this.directMessages = directMessages;
    }

    public record PostRequest(@Size(max = 2000) String content, @Size(max = 500) String imageUrl) {}
    public record StoryRequest(@Size(max = 300) String caption, @Size(max = 500) String imageUrl) {}
    public record CommentRequest(@Size(min = 1, max = 500) String content) {}
    public record DirectMessageRequest(@Size(min = 1, max = 1000) String content) {}
    public record ProfileRequest(@Size(min = 1, max = 60) String name, @Size(max = 500) String bio,
                                 @Size(max = 500) String avatarUrl) {}
    public record PrivacyRequest(Boolean allowMessagesFromFollowing) {}

    @GetMapping("/community/posts")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> feed(HttpSession session) {
        User viewer = current.optional(session);
        return posts.findTop100ByOrderByCreatedAtDesc().stream().map(p -> postMap(p, viewer)).toList();
    }

    @PostMapping("/community/posts")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Map<String, Object> createPost(@Valid @RequestBody PostRequest request, HttpSession session) {
        User author = current.require(session);
        String content = request.content() == null ? "" : request.content().trim();
        String image = request.imageUrl() == null ? "" : request.imageUrl().trim();
        if (content.isBlank() && image.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "写点内容或添加一张图片吧");
        CommunityPost post = new CommunityPost();
        post.setAuthor(author);
        post.setContent(content);
        post.setImageUrl(image.isBlank() ? null : image);
        return postMap(posts.save(post), author);
    }

    @PostMapping("/community/posts/{id}/like")
    @Transactional
    public Map<String, Object> toggleLike(@PathVariable Long id, HttpSession session) {
        User user = current.require(session);
        CommunityPost post = findPost(id);
        boolean liked = likes.existsByUser_IdAndPost_Id(user.getId(), id);
        if (liked) likes.deleteByUser_IdAndPost_Id(user.getId(), id);
        else {
            PostLike like = new PostLike(); like.setUser(user); like.setPost(post); likes.save(like);
        }
        return Map.of("liked", !liked, "likes", likes.countByPost_Id(id));
    }

    @PostMapping("/community/posts/{id}/favorite")
    @Transactional
    public Map<String, Object> togglePostFavorite(@PathVariable Long id, HttpSession session) {
        User user = current.require(session);
        CommunityPost post = findPost(id);
        boolean saved = postFavorites.existsByUser_IdAndPost_Id(user.getId(), id);
        if (saved) postFavorites.deleteByUser_IdAndPost_Id(user.getId(), id);
        else { PostFavorite favorite = new PostFavorite(); favorite.setUser(user); favorite.setPost(post); postFavorites.save(favorite); }
        return Map.of("favorited", !saved, "message", saved ? "已取消收藏" : "已收藏这条动态");
    }

    @PostMapping("/community/posts/{id}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Map<String, Object> addComment(@PathVariable Long id, @Valid @RequestBody CommentRequest request, HttpSession session) {
        User author = current.require(session);
        CommunityPost post = findPost(id);
        if (request.content() == null || request.content().isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "评论内容不能为空");
        PostComment comment = new PostComment(); comment.setPost(post); comment.setAuthor(author); comment.setContent(request.content().trim());
        return commentMap(comments.save(comment));
    }

    @GetMapping("/community/stories")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> activeStories(HttpSession session) {
        User viewer = current.optional(session);
        LocalDateTime now = LocalDateTime.now();
        return stories.findByExpiresAtAfterOrderByCreatedAtDesc(now).stream()
                .filter(s -> viewer == null || viewer.getId().equals(s.getUser().getId())
                        || follows.existsByFollower_IdAndFollowed_Id(viewer.getId(), s.getUser().getId()))
                .map(s -> storyMap(s, viewer)).toList();
    }

    @PostMapping("/community/stories")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Map<String, Object> createStory(@Valid @RequestBody StoryRequest request, HttpSession session) {
        User user = current.require(session);
        String caption = request.caption() == null ? "" : request.caption().trim();
        String image = request.imageUrl() == null ? "" : request.imageUrl().trim();
        if (caption.isBlank() && image.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "添加图片或写一句话后再发布 Story");
        Story story = new Story(); story.setUser(user); story.setCaption(caption); story.setImageUrl(image.isBlank() ? null : image);
        return storyMap(stories.save(story), user);
    }

    @PostMapping("/community/users/{id}/follow")
    @Transactional
    public Map<String, Object> toggleFollow(@PathVariable Long id, HttpSession session) {
        User follower = current.require(session);
        User followed = users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "用户不存在"));
        if (follower.getId().equals(followed.getId())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "不能关注自己");
        boolean exists = follows.existsByFollower_IdAndFollowed_Id(follower.getId(), followed.getId());
        if (exists) follows.deleteByFollower_IdAndFollowed_Id(follower.getId(), followed.getId());
        else { UserFollow follow = new UserFollow(); follow.setFollower(follower); follow.setFollowed(followed); follows.save(follow); }
        return Map.of("following", !exists, "followers", follows.countByFollowed_Id(id));
    }

    @GetMapping("/community/suggestions")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> suggestions(HttpSession session) {
        User viewer = current.optional(session);
        return users.findAll().stream().filter(u -> viewer == null || !u.getId().equals(viewer.getId()))
                .limit(8).map(u -> {
                    Map<String, Object> m = userMap(u);
                    m.put("following", viewer != null && follows.existsByFollower_IdAndFollowed_Id(viewer.getId(), u.getId()));
                    m.put("followers", follows.countByFollowed_Id(u.getId()));
                    return m;
                }).toList();
    }

    @GetMapping("/community/users/{id}")
    @Transactional(readOnly = true)
    public Map<String, Object> publicProfile(@PathVariable Long id, HttpSession session) {
        User target = users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "用户不存在"));
        User viewer = current.optional(session);
        Map<String, Object> result = userMap(target);
        result.put("posts", posts.findByAuthor_IdOrderByCreatedAtDesc(id).stream().map(p -> postMap(p, viewer)).toList());
        result.put("postCount", posts.findByAuthor_IdOrderByCreatedAtDesc(id).size());
        result.put("followingCount", follows.countByFollower_Id(id));
        result.put("followersCount", follows.countByFollowed_Id(id));
        result.put("following", viewer != null && follows.existsByFollower_IdAndFollowed_Id(viewer.getId(), id));
        return result;
    }

    @GetMapping("/users/me/posts")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> myPosts(HttpSession session) {
        User user = current.require(session);
        return posts.findByAuthor_IdOrderByCreatedAtDesc(user.getId()).stream().map(p -> postMap(p, user)).toList();
    }

    @GetMapping("/users/me/post-favorites")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> myPostFavorites(HttpSession session) {
        User user = current.require(session);
        return postFavorites.findByUser_IdOrderByCreatedAtDesc(user.getId()).stream().map(f -> postMap(f.getPost(), user)).toList();
    }

    @GetMapping("/users/me/following")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> following(HttpSession session) {
        User user = current.require(session);
        return follows.findByFollower_IdOrderByCreatedAtDesc(user.getId()).stream().map(f -> userMap(f.getFollowed())).toList();
    }

    @GetMapping("/users/me/followers")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> followers(HttpSession session) {
        User user = current.require(session);
        return follows.findByFollowed_IdOrderByCreatedAtDesc(user.getId()).stream().map(f -> userMap(f.getFollower())).toList();
    }

    @GetMapping("/users/me/settings")
    @Transactional(readOnly = true)
    public Map<String, Object> settings(HttpSession session) {
        User user = current.require(session);
        Map<String, Object> m = new LinkedHashMap<>(); m.put("name", user.getName()); m.put("bio", user.getBio());
        m.put("avatarUrl", user.getAvatarUrl()); m.put("allowMessagesFromFollowing", user.getAllowMessagesFromFollowing());
        return m;
    }

    @PatchMapping("/users/me/profile")
    @Transactional
    public Map<String, Object> updateProfile(@Valid @RequestBody ProfileRequest request, HttpSession session) {
        User user = current.require(session);
        if (request.name() != null && !request.name().isBlank()) user.setName(request.name().trim());
        user.setBio(request.bio() == null ? "" : request.bio().trim());
        if (request.avatarUrl() != null) user.setAvatarUrl(request.avatarUrl().trim());
        return userMap(user);
    }

    @PatchMapping("/users/me/privacy")
    @Transactional
    public Map<String, Object> updatePrivacy(@RequestBody PrivacyRequest request, HttpSession session) {
        User user = current.require(session);
        if (request.allowMessagesFromFollowing() != null) user.setAllowMessagesFromFollowing(request.allowMessagesFromFollowing());
        return Map.of("allowMessagesFromFollowing", user.getAllowMessagesFromFollowing());
    }

    @GetMapping("/messages/conversations")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> conversations(HttpSession session) {
        User user = current.require(session);
        Map<Long, Map<String, Object>> latestByPartner = new LinkedHashMap<>();
        for (DirectMessage message : directMessages.findBySender_IdOrRecipient_IdOrderByCreatedAtDesc(user.getId(), user.getId())) {
            User partner = message.getSender().getId().equals(user.getId()) ? message.getRecipient() : message.getSender();
            if (!latestByPartner.containsKey(partner.getId())) {
                Map<String, Object> row = userMap(partner);
                row.put("lastMessage", message.getContent()); row.put("lastMessageAt", message.getCreatedAt());
                row.put("unread", message.getRecipient().getId().equals(user.getId()) && message.getReadAt() == null);
                latestByPartner.put(partner.getId(), row);
            }
        }
        return new ArrayList<>(latestByPartner.values());
    }

    @GetMapping("/messages/with/{userId}")
    @Transactional
    public List<Map<String, Object>> conversation(@PathVariable Long userId, HttpSession session) {
        User user = current.require(session);
        User partner = users.findById(userId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "用户不存在"));
        List<DirectMessage> incoming = directMessages.findBySender_IdAndRecipient_IdAndReadAtIsNull(partner.getId(), user.getId());
        incoming.forEach(m -> m.setReadAt(LocalDateTime.now()));
        return directMessages.conversation(user.getId(), partner.getId()).stream().map(m -> directMessageMap(m, user)).toList();
    }

    @PostMapping("/messages/with/{userId}")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Map<String, Object> sendDirectMessage(@PathVariable Long userId, @Valid @RequestBody DirectMessageRequest request, HttpSession session) {
        User sender = current.require(session);
        User recipient = users.findById(userId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "用户不存在"));
        if (sender.getId().equals(recipient.getId())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "不能给自己发送私信");
        if (request.content() == null || request.content().isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "消息内容不能为空");
        if (recipient.getAllowMessagesFromFollowing() && !follows.existsByFollower_IdAndFollowed_Id(recipient.getId(), sender.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "对方设置了仅允许自己关注的人发送私信");
        }
        DirectMessage message = new DirectMessage(); message.setSender(sender); message.setRecipient(recipient); message.setContent(request.content().trim());
        return directMessageMap(directMessages.save(message), sender);
    }

    private CommunityPost findPost(Long id) {
        return posts.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "动态不存在"));
    }

    private Map<String, Object> postMap(CommunityPost post, User viewer) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", post.getId()); m.put("content", post.getContent()); m.put("imageUrl", post.getImageUrl()); m.put("createdAt", post.getCreatedAt());
        m.put("author", userMap(post.getAuthor())); m.put("likes", likes.countByPost_Id(post.getId())); m.put("commentsCount", comments.countByPost_Id(post.getId()));
        m.put("liked", viewer != null && likes.existsByUser_IdAndPost_Id(viewer.getId(), post.getId()));
        m.put("favorited", viewer != null && postFavorites.existsByUser_IdAndPost_Id(viewer.getId(), post.getId()));
        m.put("followingAuthor", viewer != null && follows.existsByFollower_IdAndFollowed_Id(viewer.getId(), post.getAuthor().getId()));
        m.put("comments", comments.findTop5ByPost_IdOrderByCreatedAtAsc(post.getId()).stream().map(this::commentMap).toList());
        return m;
    }

    private Map<String, Object> storyMap(Story story, User viewer) {
        Map<String, Object> m = new LinkedHashMap<>(); m.put("id", story.getId()); m.put("caption", story.getCaption());
        m.put("imageUrl", story.getImageUrl()); m.put("createdAt", story.getCreatedAt()); m.put("expiresAt", story.getExpiresAt());
        m.put("user", userMap(story.getUser())); m.put("mine", viewer != null && viewer.getId().equals(story.getUser().getId()));
        return m;
    }

    private Map<String, Object> commentMap(PostComment comment) {
        Map<String, Object> m = new LinkedHashMap<>(); m.put("id", comment.getId()); m.put("content", comment.getContent());
        m.put("createdAt", comment.getCreatedAt()); m.put("author", userMap(comment.getAuthor())); return m;
    }

    private Map<String, Object> directMessageMap(DirectMessage message, User viewer) {
        Map<String, Object> m = new LinkedHashMap<>(); m.put("id", message.getId()); m.put("content", message.getContent());
        m.put("createdAt", message.getCreatedAt()); m.put("mine", message.getSender().getId().equals(viewer.getId()));
        m.put("sender", userMap(message.getSender())); m.put("recipient", userMap(message.getRecipient())); return m;
    }

    private Map<String, Object> userMap(User user) {
        Map<String, Object> m = new LinkedHashMap<>(); m.put("id", user.getId()); m.put("name", user.getName());
        m.put("campus", user.getCampus()); m.put("avatarUrl", user.getAvatarUrl()); m.put("bio", user.getBio());
        m.put("role", user.getRole()); return m;
    }
}
