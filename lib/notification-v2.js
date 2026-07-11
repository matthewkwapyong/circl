export const getTypeTitle = (type) => {
	switch (type) {
		case "post_liked":
			return "Post Liked";
		case "post_commented":
			return "New Comment";
		case "comment_replied":
			return "New Reply";
		case "comment_liked":
			return "Comment Liked";
		case "member_joined":
			return "New Member";
		default:
			return "New Notification";
	}
};

const truncate = (str, len) => {
	if (!str) return "";
	return str.length > len ? str.substring(0, len) + "..." : str;
};

export const parseV2Notification = (data) => {
	const { id, type, recipient_id, actor_id, is_read, created_at, meta_data } = data;
	
	let message = "";
	let entity_type = "";
	let entity_id = "";
	let community_id = "";
	let post_id = "";

	if (meta_data) {
		switch (type) {
			case "post_liked":
				message = `${meta_data.actor_username} liked your post "${truncate(meta_data.post_title, 50)}"`;
				entity_type = "post";
				entity_id = meta_data.post_id;
				community_id = meta_data.community_slug;
				post_id = meta_data.post_id;
				break;
			case "post_commented":
				message = `${meta_data.actor_username} commented on your post: "${truncate(meta_data.comment_preview, 50)}"`;
				entity_type = "comment";
				entity_id = meta_data.comment_id;
				community_id = meta_data.community_slug;
				post_id = meta_data.post_id;
				break;
			case "comment_replied":
				message = `${meta_data.actor_username} replied to your comment: "${truncate(meta_data.comment_preview, 60)}"`;
				entity_type = "comment";
				entity_id = meta_data.comment_id;
				community_id = meta_data.community_slug;
				post_id = meta_data.post_id;
				break;
			case "comment_liked":
				message = `${meta_data.actor_username} liked your comment`;
				entity_type = "comment";
				entity_id = meta_data.comment_id;
				community_id = meta_data.community_slug;
				post_id = meta_data.post_id;
				break;
			case "member_joined":
				message = `${meta_data.actor_username} joined your community "${meta_data.community_name}"`;
				entity_type = "community";
				entity_id = meta_data.community_id;
				community_id = meta_data.community_id;
				break;
			default:
				message = "You have a new notification";
				break;
		}
	} else {
        // Fallback if data hasn't properly populated meta_data
        message = data.message || "You have a new notification";
        entity_type = data.entity_type;
        entity_id = data.entity_id;
        community_id = data.community_id;
        post_id = data.post_id;
    }

	return {
		id,
		type,
		message,
		entity_type,
		entity_id,
		community_id,
		actor_id,
		is_read,
		post_id,
		created_at,
		meta_data
	};
};

export const getNotificationLink = (notification) => {
	if ((notification.entity_type === "post" || notification.entity_type === "comment") && notification.community_id) {
		return `/c/${notification.community_id}/p/${notification.post_id}`;
	}
	if (notification.community_id) {
		return `/c/${notification.community_id}`;
	}
	return "/notifications";
};
