"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Compressor from "compressorjs";
import { apiFetchCommunity } from "@/lib/api";
import { 
    Camera, Image as ImageIcon, Globe, Lock, CreditCard, 
    ShieldCheck, MessageCircle, MessageSquare, FileText, ArrowLeft, X, Loader2
} from "lucide-react";
import { toast } from "sonner";
import { checkSuspendedUser } from "@/lib/auth-guard";
import { useSessionStore } from "@/app/store/session";

// Card Type Selection Component (Desktop)
const TypeCard = ({ id, icon: Icon, title, desc, selected, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className={`flex flex-col items-start p-4 border rounded-2xl transition-all text-left ${
            selected 
            ? "border-primary bg-primary/5 ring-1 ring-primary" 
            : "border-border hover:border-primary/50 bg-card hover:bg-muted/50 text-foreground"
        }`}
    >
        <div className="flex items-center gap-2 mb-2">
            <Icon size={18} className={selected ? "text-primary" : "text-muted-foreground"} />
            <span className={`font-semibold ${selected ? "text-primary" : "text-foreground"}`}>{title}</span>
        </div>
        <p className="text-sm py-0.5 text-muted-foreground">{desc}</p>
    </button>
);

// Pill UI Component (Mobile)
const MobileTypePill = ({ icon: Icon, title, selected, onClick }) => (
    <button
        onClick={onClick}
        type="button"
        className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-full border transition-all snap-start ${
            selected 
            ? 'bg-primary text-primary-foreground border-primary shadow-sm' 
            : 'bg-card text-foreground border-border active:bg-muted'
        }`}
    >
        <Icon size={16} className={selected ? 'text-primary-foreground' : 'text-muted-foreground'} />
        <span className="font-medium text-sm">{title}</span>
    </button>
);

// Platform UI Toggle Switch (Mobile)
const MobileToggleRow = ({ title, checked, onChange }) => (
    <div className="flex items-center justify-between p-4 bg-card hover:bg-muted/30 active:bg-muted/50 cursor-pointer transition-colors" onClick={onChange}>
        <span className="text-[15px] font-medium text-foreground">{title}</span>
        <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? 'bg-[#34C759]' : 'bg-muted-foreground/30'}`}>
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-[22px]' : 'translate-x-[2px]'}`} />
        </div>
    </div>
);

const ALLOWED_TAGS = [
    "Financing",
    "Lifestyle",
    "Community",
    "Wellness",
    "Travel",
    "Creativity",
    "Growth",
    "Technology",
    "Education",
    "Gaming",
    "Sports",
    "Entertainment",
    "Food",
    "Business"
];

export default function CreateCommunity() {
	const router = useRouter();

	// Form State
	const [name, setName] = useState("");
	const [slug, setSlug] = useState("");
	const [description, setDescription] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [slugError, setSlugError] = useState("");
	const [selectedTags, setSelectedTags] = useState([]);

	const toggleTag = (tag) => {
		if (selectedTags.includes(tag)) {
			setSelectedTags(selectedTags.filter(t => t !== tag));
		} else {
			if (selectedTags.length < 5) {
				setSelectedTags([...selectedTags, tag]);
			} else {
				toast.warning("Maximum of 5 tags allowed");
			}
		}
	};

    // Files (Images)
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState("");
    const [isCompressingAvatar, setIsCompressingAvatar] = useState(false);
    
    const [bannerFile, setBannerFile] = useState(null);
    const [bannerPreview, setBannerPreview] = useState("");
    const [isCompressingBanner, setIsCompressingBanner] = useState(false);

    // Community Settings
    const [communityType, setCommunityType] = useState("public"); // "public", "private", "paid"
    
    // Paid Settings
    const [price, setPrice] = useState("");
    const [currency, setCurrency] = useState("USD");
    const [billingInterval, setBillingInterval] = useState("monthly");

    // Toggles
    const [allowPosts, setAllowPosts] = useState(true);
    const [allowComments, setAllowComments] = useState(true);
    const [requireApproval, setRequireApproval] = useState(false);

    // Refs for hidden inputs
    const avatarInputRef = useRef(null);
    const bannerInputRef = useRef(null);

	// Auto-generate slug when name changes
	useEffect(() => {
        const generatedSlug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
        setSlug(generatedSlug);
	}, [name]);

    const handleAvatarChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setIsCompressingAvatar(true);
            new Compressor(file, {
                quality: 0.6,
                maxWidth: 400,
                maxHeight: 400,
                success(result) {
                    setAvatarFile(result);
                    setAvatarPreview(URL.createObjectURL(result));
                    setIsCompressingAvatar(false);
                },
                error(err) {
                    console.error("Avatar compression error:", err.message);
                    setIsCompressingAvatar(false);
                },
            });
        }
    };

    const handleBannerChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setIsCompressingBanner(true);
            new Compressor(file, {
                quality: 0.8,
                maxWidth: 1200,
                maxHeight: 1200,
                success(result) {
                    setBannerFile(result);
                    setBannerPreview(URL.createObjectURL(result));
                    setIsCompressingBanner(false);
                },
                error(err) {
                    console.error("Banner compression error:", err.message);
                    setIsCompressingBanner(false);
                },
            });
        }
    };

	const handleSubmit = async (e) => {
		e?.preventDefault?.();
		if (checkSuspendedUser(user)) return;
        setSlugError("");

        if (!name.trim()) return;

		setIsLoading(true);
		
		try {
            const formData = new FormData();
            formData.append("name", name);
            formData.append("description", description);
            formData.append("is_private", (communityType === "private").toString());
            formData.append("is_paid", (communityType === "paid").toString());
            formData.append("slug", slug);

            if (communityType === "paid") {
                formData.append("price", price);
                formData.append("currency", currency);
                formData.append("billing_interval", billingInterval);
            }

            formData.append("allow_posts", allowPosts.toString());
            formData.append("allow_comments", allowComments.toString());
            formData.append("require_approval", requireApproval.toString());
            formData.append("tags", selectedTags.join(","));

            if (avatarFile) formData.append("avatar", avatarFile);
            if (bannerFile) formData.append("banner", bannerFile);

            const res = await apiFetchCommunity("/community/create", {
                method: "POST",
                body: formData
            });

            if (!res.ok) {
                const textBody = await res.json();
                toast.error("Failed to create community: " + textBody?.message);
            } else {
                router.push(`/c/${name.replace(/\s+/g, '-')}`);
            }

        } catch (error) {
            console.error(error);
            toast.error("Network error.");
        } finally {
            setIsLoading(false);
        }
	};

    // Sub-components mapped to global scope

    /* ==================================== */
    /*             MODELS/VIEWS             */
    /* ==================================== */

    const renderDesktopView = () => (
        <div className="hidden md:block min-h-screen bg-background p-4 md:p-8 pb-32">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8">
                    <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground">Create a Community</h1>
                    <p className="text-muted-foreground mt-2">Build a new space for your people to gather.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12  lg:gap-12">
                    {/* Left Column: Form Settings */}
                    <div className="lg:col-span-7 space-y-8">
                        <form id="createCommunityFormDesktop" onSubmit={handleSubmit} className="space-y-8">
                            
                            {/* Images Section */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-foreground border-b border-border pb-2">Brand Assets</h3>
                                
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-foreground">Community Banner</label>
                                        <div 
                                            onClick={() => bannerInputRef.current?.click()}
                                            className="relative h-32 w-full rounded-2xl border-2 border-dashed border-border bg-muted/30 overflow-hidden cursor-pointer hover:bg-muted/50 transition flex flex-col items-center justify-center group"
                                        >
                                            {isCompressingBanner ? (
                                                <div className="flex flex-col items-center text-muted-foreground">
                                                    <Loader2 className="mb-2 h-8 w-8 animate-spin" />
                                                    <span className="text-sm">Processing...</span>
                                                </div>
                                            ) : bannerPreview ? (
                                                <>
                                                    <img src={bannerPreview} alt="Banner" className="absolute inset-0 w-full h-full object-cover" />
                                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                                                        <span className="text-white text-sm font-medium flex items-center gap-2"><ImageIcon size={16}/> Change Banner</span>
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="flex flex-col items-center text-muted-foreground">
                                                    <ImageIcon className="mb-2 h-8 w-8 opacity-50" />
                                                    <span className="text-sm">Click to upload banner</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-foreground">Community Avatar</label>
                                        <div className="flex items-center gap-4">
                                            <div 
                                                onClick={() => avatarInputRef.current?.click()}
                                                className="relative h-20 w-20 rounded-full border-2 border-dashed border-border bg-muted/30 overflow-hidden cursor-pointer hover:bg-muted/50 flex-shrink-0 group"
                                            >
                                                {isCompressingAvatar ? (
                                                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                                                        <Loader2 className="h-8 w-8 animate-spin" />
                                                    </div>
                                                ) : avatarPreview ? (
                                                    <>
                                                        <img src={avatarPreview} alt="Avatar" className="absolute inset-0 w-full h-full object-cover" />
                                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                                                            <Camera size={20} className="text-white"/>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground group-hover:text-foreground transition">
                                                        <Camera size={24} className="opacity-50" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                <p>Recommended size: 256x256px.</p>
                                                <p>Will be displayed as a circle.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Core Info Section */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-foreground border-b border-border pb-2">Details</h3>
                                
                                <div className="space-y-5">
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <label htmlFor="nameDesktop" className="text-sm font-medium text-foreground">Community Name <span className="text-red-500">*</span></label>
                                            <span className="text-xs text-muted-foreground">{name.length}/40</span>
                                        </div>
                                        <input
                                            id="nameDesktop"
                                            type="text"
                                            value={name}
                                            maxLength={40}
                                            onChange={(e) => setName(e.target.value)}
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                            placeholder="e.g. Frontend Masters"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label htmlFor="slugDesktop" className="text-sm font-medium text-foreground">URL Slug <span className="text-red-500">*</span></label>
                                        <div className="relative flex items-center">
                                            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                                <span className="text-muted-foreground sm:text-sm text-xs">app.circl.com/c/</span>
                                            </div>
                                            <input
                                                id="slugDesktop"
                                                type="text"
                                                value={slug}
                                                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9\-]+/g, ''))}
                                                className={`flex h-10 w-full rounded-md border text-foreground ${slugError ? 'border-red-500 ring-red-500/20' : 'border-input'} bg-background pl-[125px] pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary`}
                                                placeholder="slug"
                                                required
                                            />
                                        </div>
                                        {slugError ? (
                                            <p className="text-sm text-red-500 mt-1">{slugError}</p>
                                        ) : (
                                            <p className="text-xs text-muted-foreground mt-1">Your community's unique web address.</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <label htmlFor="descriptionDesktop" className="text-sm font-medium text-foreground">Description</label>
                                            <span className="text-xs text-muted-foreground">{description.length}/500</span>
                                        </div>
                                        <textarea
                                            id="descriptionDesktop"
                                            value={description}
                                            maxLength={500}
                                            onChange={(e) => setDescription(e.target.value)}
                                            className="flex min-h-[100px] w-full rounded-md border border-input text-foreground bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-y"
                                            placeholder="Tell potential members what your community is all about..."
                                        />
                                    </div>

                                    {/* Tags Section */}
                                    <div className="flex flex-col gap-1">
                                        <label className="text-sm font-medium text-foreground ">Tags</label>
                                        <p className="text-xs text-muted-foreground -mt-2">Select up to 5 tags that describe your community.</p>
                                        <div className="flex flex-wrap gap-2">
                                            {ALLOWED_TAGS.map((tag) => {
                                                const isSelected = selectedTags.includes(tag);
                                                return (
                                                    <button
                                                        key={tag}
                                                        type="button"
                                                        onClick={() => toggleTag(tag)}
                                                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer select-none ${
                                                            isSelected
                                                                ? "bg-primary text-primary-foreground border-primary"
                                                                : "bg-background text-foreground/75 border-border hover:border-primary/50"
                                                        }`}
                                                    >
                                                        {tag}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Access & Pricing */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-foreground border-b border-border pb-2">Access Type</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <TypeCard id="public" icon={Globe} title="Public" desc="Anyone can view posts and join." selected={communityType === "public"} onClick={() => setCommunityType("public")} />
                                    <TypeCard id="private" icon={Lock} title="Private" desc="Requires approval to join." selected={communityType === "private"} onClick={() => setCommunityType("private")} />
                                    <TypeCard id="paid" icon={CreditCard} title="Paid" desc="Charge for membership." selected={communityType === "paid"} onClick={() => setCommunityType("paid")} />
                                </div>

                                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${communityType === "paid" ? "max-h-40 opacity-100 mt-4" : "max-h-0 opacity-0 m-0"}`}>
                                    <div className="p-4 border border-border rounded-xl bg-muted/20 gap-4 flex">
                                        <div className="flex-1 space-y-2">
                                            <label className="text-sm font-medium text-foreground">Subscription Price</label>
                                            <div className="relative">
                                                <span className="absolute left-3 top-2.5 text-muted-foreground">$</span>
                                                <input type="number" min="1" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background pl-8 pr-3 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="9.99" required={communityType === "paid"} />
                                            </div>
                                        </div>
                                        <div className="w-1/3 space-y-2">
                                            <label className="text-sm font-medium text-foreground">Currency</label>
                                            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary">
                                                <option>USD</option><option>EUR</option><option>GBP</option>
                                            </select>
                                        </div>
                                        <div className="w-1/3 space-y-2">
                                            <label className="text-sm font-medium text-foreground">Interval</label>
                                            <select value={billingInterval} onChange={(e) => setBillingInterval(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary">
                                                <option value="monthly">Monthly</option><option value="yearly">Yearly</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Features Toggle Section */}
                            <div className="space-y-4 mb-24">
                                <h3 className="text-lg font-semibold text-foreground border-b border-border pb-2">Features</h3>
                                <div className="space-y-3">
                                    <label className="flex items-center justify-between p-3 border border-border rounded-2xl bg-card cursor-pointer hover:bg-muted/10 transition">
                                        <div className="flex items-center gap-3"><FileText className="text-muted-foreground" size={20} /><div><div className="font-medium text-sm text-foreground">Allow Posts</div><div className="text-xs text-muted-foreground">Members can create rich text posts</div></div></div>
                                        <input type="checkbox" checked={allowPosts} onChange={() => setAllowPosts(!allowPosts)} className="h-5 w-5 rounded border-input text-primary focus:ring-primary accent-primary" />
                                    </label>
                                    <label className="flex items-center justify-between p-3 border border-border rounded-2xl bg-card cursor-pointer hover:bg-muted/10 transition">
                                        <div className="flex items-center gap-3"><MessageSquare className="text-muted-foreground" size={20} /><div><div className="font-medium text-sm text-foreground">Allow Comments</div><div className="text-xs text-muted-foreground">Members can comment on posts</div></div></div>
                                        <input type="checkbox" checked={allowComments} onChange={() => setAllowComments(!allowComments)} className="h-5 w-5 rounded border-input text-primary focus:ring-primary accent-primary" />
                                    </label>
                                    {communityType === "public" && (
                                        <label className="flex items-center justify-between p-3 border border-border rounded-2xl bg-card cursor-pointer hover:bg-muted/10 transition">
                                            <div className="flex items-center gap-3"><ShieldCheck className="text-muted-foreground" size={20} /><div><div className="font-medium text-sm text-foreground">Require Approval</div><div className="text-xs text-muted-foreground">Admins must approve new members</div></div></div>
                                            <input type="checkbox" checked={requireApproval} onChange={() => setRequireApproval(!requireApproval)} className="h-5 w-5 rounded border-input text-primary focus:ring-primary accent-primary" />
                                        </label>
                                    )}
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Right Column: Live Preview Desktop */}
                    <div className="col-span-12 lg:col-span-5 relative mb-20">
                        <div className="sticky top-8 space-y-4">
                            <h3 className="text-lg font-semibold text-foreground border-b border-border pb-2">Preview</h3>
                            <div className="w-full bg-card rounded-2xl border border-border overflow-hidden shadow-lg transition-all duration-300 relative group">
                                {/* Preview Banner */}
                                <div className="h-32 bg-muted/40 w-full relative">
                                    {bannerPreview ? <img src={bannerPreview} alt="Banner" className="w-full h-full object-cover" /> : <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-primary/5"></div>}
                                </div>
                                {/* Preview Body */}
                                <div className="px-6 pb-6 relative pt-12">
                                    <div className="absolute -top-10 left-6 h-20 w-20 rounded-full border-4 border-card bg-muted flex items-center justify-center overflow-hidden">
                                        {avatarPreview ? <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" /> : (name ? <span className="text-2xl font-bold text-muted-foreground uppercase">{name.charAt(0)}</span> : <ImageIcon className="text-muted-foreground opacity-50" size={24} />)}
                                    </div>
                                    <div className="absolute top-4 right-6 flex gap-2">
                                        {communityType === "paid" && <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-green-500/10 text-green-600 border border-green-500/20">{price ? `$${price}/${billingInterval === 'monthly' ? 'mo' : 'yr'}` : "Paid"}</span>}
                                        {communityType === "private" && <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20 flex items-center gap-1"><Lock size={10} /> Private</span>}
                                    </div>
                                    <div className="mt-2 text-left">
                                        <h2 className="text-xl font-bold text-foreground leading-tight tracking-tight break-words">{name || "Community Name"}</h2>
                                        <p className="text-sm text-muted-foreground mt-1 lowercase">c/{slug || "slug"}</p>
                                    </div>
                                    {selectedTags.length > 0 && (
                                        <div className="mt-3 flex flex-wrap gap-1.5 justify-start">
                                            {selectedTags.map(tag => (
                                                <span key={tag} className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-primary/10 text-primary border border-primary/20">
                                                    #{tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                    <p className="mt-4 text-sm text-foreground/80 leading-relaxed min-h-[3rem] line-clamp-4">{description || "A brief description of your community will appear here. Tell users what to expect."}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Sticky Action Bar Desktop */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-md border-t border-border z-10 flex justify-end gap-3 px-8 hidden md:flex">
                <Link href="/" className="inline-flex h-10 px-6 py-2 items-center justify-center rounded-md border text-foreground border-input bg-background/50 hover:bg-accent text-sm font-medium transition-colors">Cancel</Link>
                <button form="createCommunityFormDesktop" type="submit" disabled={isLoading || !name} className="inline-flex h-10 px-6 py-2 items-center justify-center rounded-md bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium transition-colors disabled:opacity-50 min-w-[140px]">{isLoading ? "Creating..." : "Create Community"}</button>
            </div>
        </div>
    );

    const renderMobileView = () => (
        <div className="block md:hidden pb-40 min-h-screen bg-background relative overflow-x-hidden">
            {/* Native Mobile Sticky Header */}
            <div className="fixed top-0 left-0 right-0 h-14 bg-background/90 backdrop-blur-md z-50 border-b border-border flex items-center justify-between px-2">
                <button onClick={() => router.back()} type="button" className="p-2 text-foreground flex items-center justify-center rounded-full hover:bg-muted/50 active:bg-muted transition-colors min-w-[44px] min-h-[44px]">
                    <ArrowLeft size={24} />
                </button>
                <span className="font-semibold text-foreground text-[17px] tracking-tight truncate px-2">Create Community</span>
                <button 
                    onClick={handleSubmit} 
                    type="button"
                    disabled={!name.trim() || isLoading}
                    className="p-2 font-semibold text-primary disabled:opacity-40 transition-opacity min-w-[44px] min-h-[44px] text-[17px]"
                >
                    {isLoading ? "Wait..." : "Create"}
                </button>
            </div>

            {/* Content Area */}
            <div className="pt-14 overflow-y-auto">
                {/* Banner Upload */}
                <div onClick={() => bannerInputRef.current?.click()} className="relative h-28 w-full bg-muted/40 cursor-pointer flex items-center justify-center active:bg-muted/70 transition-colors">
                    {isCompressingBanner ? (
                        <div className="flex flex-col items-center gap-1 opacity-70">
                            <Loader2 size={28} className="text-muted-foreground animate-spin" />
                        </div>
                    ) : bannerPreview ? (
                        <img src={bannerPreview} alt="Banner" className="w-full h-full object-cover" />
                    ) : (
                        <div className="flex flex-col items-center gap-1 opacity-50">
                            <ImageIcon size={28} className="text-muted-foreground" />
                        </div>
                    )}
                </div>

                {/* Avatar Upload (Overlapping) */}
                <div className="relative px-5">
                    <div onClick={() => avatarInputRef.current?.click()} className="absolute -top-10 h-20 w-20 rounded-full border-4 border-background bg-muted overflow-hidden flex items-center justify-center shadow-sm cursor-pointer active:scale-95 transition-transform z-10">
                        {isCompressingAvatar ? (
                            <Loader2 className="text-muted-foreground opacity-70 animate-spin" size={28} />
                        ) : avatarPreview ? (
                            <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                            <Camera className="text-muted-foreground opacity-50" size={28} />
                        )}
                    </div>
                </div>

                {/* Core Inputs Section */}
                <div className="mt-14 px-5 space-y-4">
                    {/* Name Input */}
                    <div className="relative border-b border-border pb-2 focus-within:border-primary transition-colors">
                        <input
                            type="text"
                            autoFocus
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Community Name"
                            className="w-full text-2xl font-bold bg-transparent border-none placeholder:text-muted-foreground focus:outline-none focus:ring-0 px-0 min-h-[44px]"
                        />
                        {name && (
                            <button type="button" onClick={() => setName("")} className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground rounded-full bg-muted/50 hover:bg-muted active:scale-90 transition-all">
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    {/* Slug */}
                    <div className="flex flex-col gap-1 -mt-1 pb-4">
                        <p className="text-[14px] text-muted-foreground break-all">
                            circl.com/c/<span className={`font-medium ${slugError ? 'text-red-500' : 'text-foreground/80'}`}>{slug || 'slug'}</span>
                        </p>
                        {slugError && <p className="text-[13px] text-red-500">{slugError}</p>}
                    </div>

                    {/* Description Area */}
                    <div className="relative bg-card border border-border rounded-2xl focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/20 transition-all overflow-hidden">
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            maxLength={500}
                            rows={3}
                            placeholder="Describe your community..."
                            className="w-full text-[16px] bg-transparent border-none p-4 pb-8 placeholder:text-muted-foreground focus:outline-none focus:ring-0 resize-none min-h-[100px]"
                        />
                        <div className="absolute bottom-2 right-4 text-[12px] text-muted-foreground/80 font-medium">
                            {description.length} / 500
                        </div>
                    </div>

                    {/* Tags Selection Mobile */}
                    <div className="space-y-2 pt-2">
                        <label className="text-[12px] font-bold text-muted-foreground tracking-wider uppercase block pb-2">Tags</label>
                        <p className="text-xs text-muted-foreground -mt-2">Select up to 5 tags for your community.</p>
                        <div className="flex flex-wrap gap-2">
                            {ALLOWED_TAGS.map((tag) => {
                                const isSelected = selectedTags.includes(tag);
                                return (
                                    <button
                                        key={tag}
                                        type="button"
                                        onClick={() => toggleTag(tag)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                                            isSelected
                                                ? "bg-primary text-primary-foreground border-primary"
                                                : "bg-card text-foreground/75 border-border active:bg-muted"
                                        }`}
                                    >
                                        {tag}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Sub-sections Divider */}
                <div className="w-full h-px bg-border my-6"></div>

                {/* Type Selection */}
                <div className="mb-2">
                    <label className="text-[12px] font-bold text-muted-foreground tracking-wider uppercase mb-3 block px-5">Type</label>
                    
                    <div className="flex overflow-x-auto snap-x hide-scrollbar gap-3 pb-4 -mx-5 px-5 lg:mx-0 w-[100vw]">
                        <div className="w-1 flex-shrink-0 snap-start" />{/* Spacer to give padding-left equivalent that scrolls */}
                        <MobileTypePill icon={Globe} title="Public" selected={communityType === "public"} onClick={() => setCommunityType("public")} />
                        <MobileTypePill icon={Lock} title="Private" selected={communityType === "private"} onClick={() => setCommunityType("private")} />
                        <MobileTypePill icon={CreditCard} title="Paid" selected={communityType === "paid"} onClick={() => setCommunityType("paid")} />
                        <div className="w-1 flex-shrink-0 snap-start" />
                    </div>

                    <div className={`overflow-hidden transition-all duration-300 ease-in-out px-5 ${communityType === "paid" ? "max-h-[300px] opacity-100" : "max-h-0 opacity-0"}`}>
                        <div className="p-4 border border-border rounded-2xl bg-muted/20 space-y-4 mb-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[15px] font-medium text-foreground">Price</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-muted-foreground text-[15px]">$</span>
                                    <input 
                                        type="number" min="1" step="0.01" inputMode="decimal"
                                        value={price} onChange={(e) => setPrice(e.target.value)} 
                                        placeholder="9.99" 
                                        className="w-[90px] bg-background border border-border rounded-lg px-3 py-2 text-[15px] outline-none focus:border-primary text-right" 
                                    />
                                </div>
                            </div>
                            <div className="w-full h-px bg-border/50"></div>
                            <div className="flex items-center justify-between">
                                <span className="text-[15px] font-medium text-foreground">Interval</span>
                                <select 
                                    value={billingInterval} onChange={(e) => setBillingInterval(e.target.value)} 
                                    className="bg-transparent border-none text-[15px] font-medium text-primary outline-none focus:ring-0 text-right pr-0 min-h-[44px]"
                                    style={{ WebkitAppearance: 'none' }}
                                >
                                    <option value="monthly">Monthly</option>
                                    <option value="yearly">Yearly</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="w-full h-px bg-border my-2 mb-6"></div>

                {/* Settings Rows */}
                <div className="px-5 mb-10">
                    <label className="text-[12px] font-bold text-muted-foreground tracking-wider uppercase mb-3 block">Settings</label>
                    <div className="border border-border rounded-2xl bg-card overflow-hidden divide-y divide-border/50">
                        <MobileToggleRow title="Allow Posts" checked={allowPosts} onChange={() => setAllowPosts(!allowPosts)} />
                        <MobileToggleRow title="Allow Comments" checked={allowComments} onChange={() => setAllowComments(!allowComments)} />
                        {communityType === "public" && (
                            <MobileToggleRow title="Require Approval" checked={requireApproval} onChange={() => setRequireApproval(!requireApproval)} />
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile Loading Overlay */}
            {isLoading && (
                <div className="fixed inset-0 z-[100] bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center animate-in fade-in duration-200">
                    <div className="p-5 bg-card rounded-2xl shadow-xl flex flex-col items-center gap-4 border border-border">
                        <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
                        <p className="text-[15px] font-semibold text-foreground tracking-tight">Creating Community...</p>
                    </div>
                </div>
            )}
        </div>
    );

	return (
        <React.Fragment>
            {/* Hidden Input Refs (Shared across views) */}
            <input type="file" ref={bannerInputRef} className="hidden" accept="image/*" onChange={handleBannerChange} />
            <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={handleAvatarChange} />

            {renderDesktopView()}
            {renderMobileView()}
        </React.Fragment>
    );
}
