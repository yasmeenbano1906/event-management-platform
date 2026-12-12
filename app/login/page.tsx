"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    CalendarDays,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    ArrowRight,
    Loader2,
    Check,
} from "lucide-react";

export default function LoginPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Invalid email or password.");
            }

            router.push("/dashboard");
            router.refresh();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    const inputClass =
        "h-12 w-full rounded-xl border border-black/10 bg-[#faf9f6] pl-11 pr-4 text-sm text-[#171717] outline-none transition placeholder:text-neutral-400 focus:border-[#e65b42] focus:ring-4 focus:ring-[#e65b42]/10";

    return (
        <main className="min-h-screen bg-[#faf9f6] p-4 sm:p-6 lg:p-10">
            <div className="mx-auto grid min-h-[calc(100vh-80px)] max-w-7xl overflow-hidden rounded-[28px] border border-black/5 bg-white shadow-xl shadow-black/[0.04] lg:grid-cols-[0.9fr_1.1fr]">

                {/* Left Panel */}
                <section className="relative hidden flex-col justify-between overflow-hidden bg-[#202020] p-10 text-white lg:flex xl:p-14">

                    <div className="pointer-events-none absolute -right-32 -top-32 h-[450px] w-[450px] rounded-full bg-[#e65b42]/20 blur-3xl" />

                    <div className="pointer-events-none absolute -bottom-32 -left-32 h-[400px] w-[400px] rounded-full bg-[#e65b42]/10 blur-3xl" />

                    <div className="relative z-10">
                        <Link href="/" className="inline-flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e65b42]">
                                <CalendarDays size={23} />
                            </div>

                            <span className="text-2xl font-black tracking-tight">
                                event<span className="text-[#f28b72]">flow</span>.
                            </span>
                        </Link>

                        <div className="mt-32">
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f28b72]">
                                Welcome back
                            </p>

                            <h1 className="mt-6 text-5xl font-bold leading-[1.12] tracking-tight xl:text-6xl">
                                Your events.
                                <br />
                                Your workspace.
                                <br />
                                <span className="text-[#e65b42]">
                                    Your flow.
                                </span>
                            </h1>

                            <p className="mt-7 max-w-md text-base leading-8 text-neutral-400">
                                Sign in to continue managing your events,
                                registrations, ticket categories, and
                                customized event pages.
                            </p>

                            <div className="mt-10 space-y-5">
                                {[
                                    "Manage your events from one dashboard",
                                    "Customize your event pages",
                                    "Track registrations and ticket capacity",
                                ].map((item) => (
                                    <div
                                        key={item}
                                        className="flex items-center gap-3 text-sm text-neutral-300"
                                    >
                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e65b42]/15 text-[#f28b72]">
                                            <Check size={14} />
                                        </span>

                                        {item}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 border-t border-white/10 pt-6">
                        <p className="text-sm text-neutral-500">
                            Event management, made simpler.
                        </p>
                    </div>

                    <div className="pointer-events-none absolute bottom-36 right-12 h-24 w-24 rotate-12 rounded-3xl border border-[#e65b42]/30" />

                    <div className="pointer-events-none absolute bottom-24 right-32 h-12 w-12 rounded-full bg-[#e65b42]/20" />
                </section>

                {/* Login Form */}
                <section className="flex items-center justify-center px-5 py-12 sm:px-10 lg:px-12 xl:px-16">

                    <div className="w-full max-w-[440px]">

                        {/* Mobile Logo */}
                        <Link
                            href="/"
                            className="mb-14 inline-flex items-center gap-3 lg:hidden"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e65b42] text-white">
                                <CalendarDays size={21} />
                            </div>

                            <span className="text-xl font-black tracking-tight text-[#171717]">
                                event<span className="text-[#e65b42]">flow</span>.
                            </span>
                        </Link>

                        {/* Heading */}
                        <div className="mb-10">
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e65b42]">
                                WELCOME BACK
                            </p>

                            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
                                Sign in to EventFlow
                            </h2>

                            <p className="mt-4 text-sm leading-7 text-neutral-500">
                                Enter your organization credentials to
                                access your workspace.
                            </p>
                        </div>

                        {/* Registration Success */}
                        {searchParams.get("registered") === "true" && (
                            <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                                Your account has been created successfully.
                                You can now sign in.
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">

                            {/* Email */}
                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-2 block text-sm font-semibold text-[#303030]"
                                >
                                    Email address
                                </label>

                                <div className="relative">
                                    <Mail
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
                                    />

                                    <input
                                        id="email"
                                        type="email"
                                        required
                                        autoComplete="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="name@organization.com"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-2 block text-sm font-semibold text-[#303030]"
                                >
                                    Password
                                </label>

                                <div className="relative">
                                    <LockKeyhole
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
                                    />

                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        required
                                        autoComplete="current-password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        className={`${inputClass} pr-12`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 transition hover:text-[#e65b42]"
                                    >
                                        {showPassword ? (
                                            <EyeOff size={18} />
                                        ) : (
                                            <Eye size={18} />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Error */}
                            {error && (
                                <div
                                    role="alert"
                                    className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
                                >
                                    {error}
                                </div>
                            )}

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#e65b42] px-6 text-sm font-semibold text-white shadow-lg shadow-[#e65b42]/15 transition hover:-translate-y-0.5 hover:bg-[#cf4932] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        Sign in
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Signup Link */}
                        <div className="mt-9 text-center">
                            <p className="text-sm text-neutral-500">
                                Don't have an organization account?{" "}
                                <Link
                                    href="/signup"
                                    className="font-bold text-[#e65b42] transition hover:text-[#cf4932]"
                                >
                                    Create account
                                </Link>
                            </p>
                        </div>

                        <p className="mt-14 text-center text-xs text-neutral-400">
                            © {new Date().getFullYear()} EventFlow. All rights reserved.
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}