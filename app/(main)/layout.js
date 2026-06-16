import { verifySession } from "@/lib/session";
export default async function ProtectedRoute({ children }) {
	return (
		<div>
			{children}
		</div>
	);
}
