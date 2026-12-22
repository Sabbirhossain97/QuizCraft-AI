import { Link } from "@tanstack/react-router";
import { GraduationCap } from "lucide-react";

const nav = [
    { to: "/", label: "Home" },
    { to: "/quiz", label: "Quiz" },
    { to: "/history", label: "History" },
    { to: "/settings", label: "Settings" },
] as const;

export function SiteHeader() {
    return (
        <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
                <Link to="/" className="group flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-md bg-foreground text-background transition-transform group-hover:-rotate-6">
                        <GraduationCap className="h-5 w-5" />
                    </span>
                    <span className="font-serif text-xl font-semibold tracking-tight">QuizCraft <span className="text-accent">AI</span></span>
                </Link>
                <nav className="hidden items-center gap-1 md:flex">
                    {nav.map((item) => (
                        <Link
                            key={item.to}
                            to={item.to}
                            activeOptions={{ exact: item.to === "/" }}
                            className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground data-[status=active]:bg-secondary"
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>
                <div className="flex items-center gap-2">
                    <Link to="/signin" className="hidden text-sm text-muted-foreground hover:text-foreground sm:inline">Sign in</Link>
                    <Link to="/signup" className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90">
                        Get started
                    </Link>
                </div>
            </div>
        </header>
    );
}

export function SiteFooter() {
    return (
        <footer className="border-t border-border/60 bg-parchment-deep/40">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-10 text-sm text-muted-foreground md:flex-row">
                <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-accent" />
                    <span className="font-serif text-foreground">QuizCraft AI</span>
                    <span>· Crafted for the curious</span>
                </div>
                <div className="flex gap-6">
                    <a href="#" className="hover:text-foreground">Privacy</a>
                    <a href="#" className="hover:text-foreground">Terms</a>
                    <a href="#" className="hover:text-foreground">Contact</a>
                </div>
            </div>
        </footer>
    );
}