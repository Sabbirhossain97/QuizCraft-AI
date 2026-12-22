"use client"
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Gauge, GraduationCap, History, LogOut, Moon, Settings, Sun } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { useTheme } from "../theme-provider";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const nav = [
    { to: "/", label: "Home" },
    { to: "/quiz", label: "Quiz" },
    { to: "/history", label: "History" },
    { to: "/settings", label: "Settings" },
] as const;

function initials(name?: string | null, email?: string | null) {
    const source = (name || email || "Account").trim();
    const parts = source.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
}

function AccountMenu() {
    const { data: session } = useSession();
    const name = session?.user?.name || "Account";
    const email = session?.user?.email;
    const image = session?.user?.image;
    const letters = initials(name, email);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label="Account menu"
                    className="group flex items-center gap-1 rounded-full border border-border bg-card p-1 pr-2 text-foreground shadow-sm transition hover:border-accent/50"
                >
                    <span className="grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-foreground text-[11px] font-semibold tracking-wide text-background">
                        {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : letters}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={10} className="w-64 rounded-2xl p-2 shadow-xl">
                <div className="flex items-center gap-3 px-2 py-2">
                    <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-foreground text-xs font-semibold text-background">
                        {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : letters}
                    </span>
                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{name}</p>
                        {email && <p className="truncate text-xs text-muted-foreground">{email}</p>}
                    </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="rounded-lg px-2 py-2 focus:bg-secondary focus:text-foreground">
                    <Link href="/history"><History /> History</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="rounded-lg px-2 py-2 focus:bg-secondary focus:text-foreground">
                    <Link href="/settings"><Settings /> Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="rounded-lg px-2 py-2 focus:bg-secondary focus:text-foreground">
                    <Link href="/settings#usage"><Gauge /> Usage quota</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    variant="destructive"
                    className="rounded-lg px-2 py-2"
                    onSelect={() => signOut({ callbackUrl: "/" })}
                >
                    <LogOut /> Sign out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export function SiteHeader() {
    const pathname = usePathname();
    const { status } = useSession();
    const { resolvedTheme, setTheme } = useTheme();

    return (
        <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
                <Link href="/" className="group flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-md bg-foreground text-background transition-transform group-hover:-rotate-6">
                        <GraduationCap className="h-5 w-5" />
                    </span>
                    <span className="font-serif text-xl font-semibold tracking-tight">QuizCraft <span className="text-accent">AI</span></span>
                </Link>
                <nav className="hidden items-center gap-1 md:flex">
                    {nav.map((item) => {
                        const isActive = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                        return (
                            <Link
                                key={item.to}
                                href={item.to}
                                className={`rounded-md px-3 py-1.5 text-sm transition-colors hover:text-foreground ${isActive ? "bg-secondary text-foreground" : "text-muted-foreground"}`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        aria-label="Toggle theme"
                        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                        className="grid h-9 w-9 place-items-center rounded-full border border-border bg-card text-foreground"
                    >
                        {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </button>
                    {status === "authenticated" ? (
                        <AccountMenu />
                    ) : status === "loading" ? (
                        <span className="h-10 w-10 animate-pulse rounded-full bg-muted" />
                    ) : (
                        <>
                            <Link href="/signin" className="hidden text-sm text-muted-foreground hover:text-foreground sm:inline">Sign in</Link>
                            <Link href="/signup" className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90">
                                Get started
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
