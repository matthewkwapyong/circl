import ProfileClient from "./client";

export const metadata = {
  title: "Profile",
};

export default function ProfilePage() {
    return (
        <div className="p-8 max-w-2xl mx-auto w-full">
            <h1 className="text-3xl font-bold mb-8 font-serif">Profile Settings</h1>
            <ProfileClient />
        </div>
    );
}
