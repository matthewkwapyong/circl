import PasswordResetPage from "./client";

export default async function PasswordReset({ searchParams }) {
	let { token } = await searchParams;

	return <PasswordResetPage token={token} />
}
