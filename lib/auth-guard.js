import { toast } from "sonner";

export function checkSuspendedUser(user) {
	if (user?.status === "suspended") {
		toast.error("You cannot perform this action because your account is suspended.");
		return true;
	}
	return false;
}
