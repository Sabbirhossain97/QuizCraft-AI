"use client"
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Languages, BarChart3, BookOpen, Brain, Globe2, Quote, CheckCircle2 } from "lucide-react";
import { SiteFooter, SiteHeader } from "./SiteHeader";

export function Home() {
    return (
        <div className="min-h-screen bg-paper">
            <Hero />
            <Marquee />
            <Features />
            <HowItWorks />
            <Testimonial />
            <CTA />
            <SiteFooter />
        </div>
    );
}

function Hero() {
    return (
        <section className="relative overflow-hidden">
            <div className="mx-auto grid max-w-7xl gap-12 px-6 pb-24 pt-16 md:pt-24 lg:grid-cols-12 lg:gap-8">
                <div className="lg:col-span-7">
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground"
                    >
                        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                        New · Bengali language support
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.05 }}
                        className="text-display mt-6 text-6xl font-semibold text-foreground md:text-7xl lg:text-[5.5rem]"
                    >
                        Quizzes,<br />
                        <span className="italic text-accent">crafted</span> for<br />
                        curious minds.
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.15 }}
                        className="mt-6 max-w-xl text-lg text-muted-foreground"
                    >
                        Pick a topic, set your difficulty, choose your language —
                        and let AI shape a quiz tailored to how you learn. From world wars
                        to quantum physics, in English or বাংলা.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.25 }}
                        className="mt-10 flex flex-wrap items-center gap-3"
                    >
                        <Link
                            href="/quiz"
                            className="group inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3.5 text-sm font-medium text-background shadow-lg shadow-foreground/10 transition-all hover:shadow-foreground/20"
                        >
                            Start a quiz
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        </Link>
                        <Link
                            href="/signup"
                            className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-6 py-3.5 text-sm font-medium text-foreground transition-colors hover:bg-card"
                        >
                            Create free account
                        </Link>
                    </motion.div>

                    <div className="ornament-rule mt-12 max-w-md" />

                    <div className="mt-6 flex flex-wrap gap-x-10 gap-y-3 text-sm">
                        <Stat n="12k+" label="quizzes generated" />
                        <Stat n="40+" label="topics & subtopics" />
                        <Stat n="2" label="languages, more soon" />
                    </div>
                </div>

                <div className="relative lg:col-span-5">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, rotate: -2 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                        className="relative"
                    >
                        <div className="absolute -inset-8 -z-10 rounded-[3rem] bg-gradient-to-br from-amber-soft/60 via-transparent to-sage/30 blur-2xl" />
                        <div className="mx-auto w-full max-w-md rounded-[2rem] border border-border bg-card p-6 shadow-xl shadow-foreground/5">
                            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Sample quiz</p>
                            <h3 className="mt-3 font-serif text-2xl text-foreground">Which event began World War I?</h3>
                            <div className="mt-5 space-y-3">
                                {["Assassination in Sarajevo", "Fall of the Berlin Wall", "Signing of Magna Carta", "Launch of Sputnik"].map((option, index) => (
                                    <div key={option} className={`rounded-xl border px-4 py-3 text-sm ${index === 0 ? "border-accent bg-amber-soft/50 text-foreground" : "border-border bg-background text-muted-foreground"}`}>
                                        {option}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5, duration: 0.6 }}
                        className="absolute -bottom-2 left-2 hidden rounded-2xl border border-border bg-card p-4 shadow-xl shadow-foreground/5 md:block"
                    >
                        <div className="flex items-center gap-3">
                            <CheckCircle2 className="h-5 w-5 text-sage" />
                            <div className="text-sm">
                                <div className="font-medium text-foreground">9 / 10 correct</div>
                                <div className="text-xs text-muted-foreground">World Wars · Standard</div>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7, duration: 0.6 }}
                        className="absolute -right-2 top-6 hidden rounded-2xl border border-border bg-card px-4 py-3 shadow-xl shadow-foreground/5 md:block"
                    >
                        <div className="flex items-center gap-2 text-sm">
                            <Sparkles className="h-4 w-4 text-accent" />
                            <span className="font-mono text-xs text-muted-foreground">groq · quiz model</span>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}

function Stat({ n, label }: { n: string; label: string }) {
    return (
        <div>
            <div className="font-serif text-2xl font-semibold text-foreground">{n}</div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        </div>
    );
}

function Marquee() {
    const items = ["History", "Science", "Literature", "Geography", "Mathematics", "Philosophy", "Cinema", "Music", "Sports", "Technology"];
    return (
        <div className="border-y border-border/60 bg-parchment-deep/40 py-5">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-6 text-sm font-serif italic text-muted-foreground">
                {items.map((t, i) => (
                    <span key={t} className="flex items-center gap-8">
                        {t}
                        {i < items.length - 1 && <span className="text-accent">✦</span>}
                    </span>
                ))}
            </div>
        </div>
    );
}

function Features() {
    const items = [
        { icon: Brain, title: "Tuned to your level", body: "Easy, standard, or hard — every question calibrated to keep you in the learning zone." },
        { icon: Languages, title: "Bilingual by design", body: "Generate quizzes in English or Bengali (বাংলা), with more languages on the roadmap." },
        { icon: BookOpen, title: "Deep topic library", body: "Choose from broad domains and drill down into specific subtopics like World Wars or Cell Biology." },
        { icon: Sparkles, title: "Powered by Groq", body: "Lightning-fast LLM inference means you spend more time learning, less time waiting." },
        { icon: BarChart3, title: "Track your growth", body: "A clean history of every quiz, your scores, and where you can improve next." },
        { icon: Globe2, title: "Anywhere, anytime", body: "Built as a fast web app — no installs, works on any device with a browser." },
    ];
    return (
        <section className="mx-auto max-w-7xl px-6 py-24">
            <div className="mb-16 max-w-2xl">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">— The toolkit</p>
                <h2 className="text-display mt-3 text-4xl text-foreground md:text-5xl">A small set of <span className="italic">considered</span> features.</h2>
            </div>
            <div className="grid gap-px overflow-hidden rounded-3xl border border-border bg-border md:grid-cols-2 lg:grid-cols-3">
                {items.map(({ icon: Icon, title, body }) => (
                    <div key={title} className="group bg-card p-8 transition-colors hover:bg-parchment-deep/40">
                        <Icon className="h-6 w-6 text-accent transition-transform group-hover:-rotate-6" />
                        <h3 className="mt-6 font-serif text-xl text-foreground">{title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}

function HowItWorks() {
    const steps = [
        { n: "01", title: "Choose a topic", body: "Pick from a curated library of subjects and narrow down to a specific subtopic." },
        { n: "02", title: "Set the rules", body: "Decide difficulty, number of questions, and the language you want to study in." },
        { n: "03", title: "Learn & repeat", body: "Get instant results with explanations, then revisit your history to track progress." },
    ];
    return (
        <section className="border-y border-border/60 bg-parchment-deep/40 py-24">
            <div className="mx-auto max-w-7xl px-6">
                <div className="mb-16 flex items-end justify-between gap-6">
                    <div>
                        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">— How it works</p>
                        <h2 className="text-display mt-3 text-4xl text-foreground md:text-5xl">Three steps. <span className="italic">No fuss.</span></h2>
                    </div>
                </div>
                <div className="grid gap-10 md:grid-cols-3">
                    {steps.map((s, i) => (
                        <motion.div
                            key={s.n}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: i * 0.1 }}
                            className="relative"
                        >
                            <div className="font-serif text-7xl font-light text-accent/40">{s.n}</div>
                            <h3 className="mt-2 font-serif text-2xl text-foreground">{s.title}</h3>
                            <p className="mt-3 text-muted-foreground">{s.body}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function Testimonial() {
    return (
        <section className="mx-auto max-w-4xl px-6 py-24 text-center">
            <Quote className="mx-auto h-10 w-10 text-accent" />
            <blockquote className="mt-6 font-serif text-3xl leading-snug text-foreground md:text-4xl">
                “It feels like having a patient tutor who already knows what I'm
                curious about — and never runs out of questions.”
            </blockquote>
            <div className="mt-8 flex items-center justify-center gap-3 text-sm">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-amber to-rose" />
                <div className="text-left">
                    <div className="font-medium text-foreground">Ananya R.</div>
                    <div className="text-muted-foreground">Graduate student, history</div>
                </div>
            </div>
        </section>
    );
}

function CTA() {
    return (
        <section className="px-6 pb-24">
            <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] bg-foreground px-8 py-20 text-center text-background">
                <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-accent/30 blur-3xl" />
                <div className="absolute -bottom-20 -right-20 h-60 w-60 rounded-full bg-sage/20 blur-3xl" />
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">— Begin</p>
                <h2 className="text-display relative mt-3 text-5xl md:text-6xl">Your next <span className="italic text-accent">good question</span> is one click away.</h2>
                <div className="relative mt-10 flex flex-wrap justify-center gap-3">
                    <Link href="/quiz" className="inline-flex items-center gap-2 rounded-full bg-background px-6 py-3.5 text-sm font-medium text-foreground hover:opacity-90">
                        Try it now <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link href="/signup" className="inline-flex items-center gap-2 rounded-full border border-background/30 px-6 py-3.5 text-sm font-medium text-background hover:bg-background/10">
                        Create account
                    </Link>
                </div>
            </div>
        </section>
    );
}
