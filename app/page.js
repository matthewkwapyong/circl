import Link from "next/link";
import { ArrowRight, Globe, Layers, Shield } from "lucide-react";

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-background text-foreground selection:bg-primary-container selection:text-primary">
            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-outline-variant">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="text-2xl font-display font-bold tracking-tight text-primary">
                        Circl
                    </div>
                    <div className="hidden md:flex gap-8 font-sans text-sm font-medium text-on-surface-variant">
                        <Link href="#features" className="hover:text-primary transition-colors">Features</Link>
                        <Link href="#about" className="hover:text-primary transition-colors">About</Link>
                        <Link href="#community" className="hover:text-primary transition-colors">Community</Link>
                    </div>
                    <div className="flex gap-4">
                        <Link 
                            href="/login" 
                            className="font-sans text-sm font-medium px-4 py-2 text-on-surface hover:text-primary transition-colors"
                        >
                            Log in
                        </Link>
                        <Link 
                            href="/register" 
                            className="font-sans text-sm font-semibold px-5 py-2 bg-primary text-primary-foreground rounded-pill hover:bg-primary/90 transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                        >
                            Join Now
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-40 pb-20 md:pt-52 md:pb-32 overflow-hidden">
                {/* Decorative radial background */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-secondary-container/20 rounded-full blur-[120px] -z-10 pointer-events-none" />
                
                <div className="max-w-7xl mx-auto px-6 text-center flex flex-col items-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-pill bg-surface-variant text-on-surface-variant font-sans text-xs font-semibold uppercase tracking-wider mb-8 border border-outline-variant">
                        <span className="w-2 h-2 rounded-full bg-secondary"></span>
                        Welcome to the Future of Connection
                    </div>
                    
                    <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-primary leading-[1.1] mb-8 max-w-4xl">
                        Where communities <br className="hidden md:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">thrive together.</span>
                    </h1>
                    
                    <p className="font-serif text-lg md:text-xl text-on-surface-variant max-w-2xl leading-relaxed mb-10">
                        Experience a new paradigm in digital interaction. Circl offers a curated, 
                        distraction-free environment for deep conversations and meaningful storytelling.
                    </p>
                    
                    <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                        <Link 
                            href="/register" 
                            className="font-sans inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-pill font-semibold text-base hover:scale-105 transition-transform"
                        >
                            Get Started
                            <ArrowRight size={18} />
                        </Link>
                        <Link 
                            href="#features" 
                            className="font-sans inline-flex items-center justify-center px-8 py-4 bg-surface-container text-on-surface rounded-pill font-medium text-base hover:bg-surface-container-high transition-colors border border-outline-variant"
                        >
                            Explore Features
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-24 bg-surface-container-low border-y border-outline-variant">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="mb-16 md:mb-24">
                        <h2 className="font-display text-4xl md:text-5xl font-bold text-primary mb-6">
                            Intentionally Designed.
                        </h2>
                        <p className="font-serif text-lg text-on-surface-variant max-w-2xl leading-relaxed">
                            Every aspect of Circl is built with purpose. From our hybrid typography scale 
                            to our muted dark-mode aesthetic, we prioritize reading and focus above all else.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        {/* Feature 1 */}
                        <div className="bg-surface-container p-8 rounded-3xl border border-outline-variant hover:border-outline transition-colors group">
                            <div className="w-12 h-12 bg-surface-variant rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                                <Layers size={24} />
                            </div>
                            <h3 className="font-display text-2xl font-bold text-primary mb-4">
                                Deep Work Spaces
                            </h3>
                            <p className="font-serif text-on-surface-variant leading-relaxed">
                                Cultivate ideas without the noise. Our interface strips away the clutter 
                                so your community can engage in thoughtful, long-form prose.
                            </p>
                        </div>
                        
                        {/* Feature 2 */}
                        <div className="bg-surface-container p-8 rounded-3xl border border-outline-variant hover:border-outline transition-colors group">
                            <div className="w-12 h-12 bg-surface-variant rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                                <Globe size={24} />
                            </div>
                            <h3 className="font-display text-2xl font-bold text-primary mb-4">
                                Global Connections
                            </h3>
                            <p className="font-serif text-on-surface-variant leading-relaxed">
                                Seamlessly connect with like-minded individuals worldwide. Built on modern, 
                                edge-deployed infrastructure for unparalleled speed and reliability.
                            </p>
                        </div>

                        {/* Feature 3 */}
                        <div className="bg-surface-container p-8 rounded-3xl border border-outline-variant hover:border-outline transition-colors group">
                            <div className="w-12 h-12 bg-surface-variant rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                                <Shield size={24} />
                            </div>
                            <h3 className="font-display text-2xl font-bold text-primary mb-4">
                                Privacy First
                            </h3>
                            <p className="font-serif text-on-surface-variant leading-relaxed">
                                Your data remains yours. Circl employs industry-leading encryption and 
                                minimal tracking to ensure a safe space for your authentic self.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-surface-container-lowest pt-20 pb-10 border-t border-outline-variant">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
                        <div className="col-span-2">
                            <div className="text-3xl font-display font-bold text-primary mb-6">Circl</div>
                            <p className="font-serif text-on-surface-variant max-w-sm leading-relaxed">
                                The next generation platform for premium, narrative-driven communities.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-sans font-semibold text-primary mb-4 uppercase tracking-wider text-xs">Product</h4>
                            <ul className="space-y-3 font-sans text-sm text-on-surface-variant">
                                <li><Link href="#" className="hover:text-primary transition-colors">Features</Link></li>
                                <li><Link href="#" className="hover:text-primary transition-colors">Pricing</Link></li>
                                <li><Link href="#" className="hover:text-primary transition-colors">Changelog</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-sans font-semibold text-primary mb-4 uppercase tracking-wider text-xs">Legal</h4>
                            <ul className="space-y-3 font-sans text-sm text-on-surface-variant">
                                <li><Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                                <li><Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link></li>
                                <li><Link href="#" className="hover:text-primary transition-colors">Cookie Policy</Link></li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-outline-variant pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="font-sans text-xs text-on-surface-variant">
                            &copy; {new Date().getFullYear()} Circl Inc. All rights reserved.
                        </p>
                        <div className="flex gap-4 font-sans text-xs text-on-surface-variant">
                            <span>Designed with purpose.</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
