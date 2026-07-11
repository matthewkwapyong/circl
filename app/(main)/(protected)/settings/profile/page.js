import ProfileClient from "./client";

export const metadata = {
  title: "Profile",
};

export default function ProfilePage() {
    return (
        <div className="max-w-2xl mx-auto w-full">
            <ProfileClient />
        </div>
    );
}
