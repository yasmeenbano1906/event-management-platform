"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    CalendarDays,
    Eye,
    EyeOff,
    Building2,
    Mail,
    Phone,
    LockKeyhole,
    ArrowRight,
    Loader2,
    Upload,
    ImagePlus,
    X,
    Check,
} from "lucide-react";

export default function SignupPage() {
    const router = useRouter();

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        description: "",
    });

    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        return () => {
            if (logoPreview) {
                URL.revokeObjectURL(logoPreview);
            }
        };
    }, [logoPreview]);

    function handleChange(
        e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) {
        setForm((previous) => ({
            ...previous,
            [e.target.name]: e.target.value,
        }));
    }

    function handleLogoChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setError("Only JPG, PNG and WEBP images are allowed.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Logo size must not exceed 5 MB.");
            e.target.value = "";
            return;
        }

        setError("");
        setLogoFile(file);
        setLogoPreview(URL.createObjectURL(file));
    }

    function removeLogo() {
        setLogoFile(null);
        setLogoPreview("");
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const formData = new FormData();

            Object.entries(form).forEach(([key, value]) => {
                formData.append(key, value);
            });

            if (logoFile) {
                formData.append("logo", logoFile);
            }

            const response = await fetch("/api/auth/signup", {
                method: "POST",
                body: formData,
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                setError(
                    data.message ||
                    data.error ||
                    "Unable to create your account. Please try again."
                );
                return;
            }

            router.push("/login?registered=true");
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    const inputClass =
        "w-full h-12 rounded-xl border border-black/10 bg-[#faf9f6] pl-11 pr-4 text-sm text-[#171717] placeholder:text-neutral-400 outline-none transition focus:border-[#e65b42] focus:ring-4 focus:ring-[#e65b42]/10";

    const labelClass =
        "mb-2 block text-sm font-semibold text-[#303030]";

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
                                Welcome to EventFlow
                            </p>

                            <h1 className="mt-6 text-5xl font-bold leading-[1.12] tracking-tight xl:text-6xl">
                                Make your
                                <br />
                                next event
                                <br />
                                <span className="text-[#e65b42]">
                                    happen.
                                </span>
                            </h1>

                            <p className="mt-7 max-w-md text-base leading-8 text-neutral-400">
                                Create your organization account and get
                                access to the tools you need to build and
                                manage your events.
                            </p>

                            <div className="mt-10 space-y-5">
                                {[
                                    "Create and manage events",
                                    "Build customized event pages",
                                    "Manage registrations and tickets",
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

                    {/* Decorative shapes */}
                    <div className="pointer-events-none absolute bottom-36 right-12 h-24 w-24 rotate-12 rounded-3xl border border-[#e65b42]/30" />

                    <div className="pointer-events-none absolute bottom-24 right-32 h-12 w-12 rounded-full bg-[#e65b42]/20" />
                </section>

                {/* Signup Form */}
                <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-16">

                    <div className="w-full max-w-[470px]">

                        {/* Mobile Logo */}
                        <Link
                            href="/"
                            className="mb-10 inline-flex items-center gap-3 lg:hidden"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e65b42] text-white">
                                <CalendarDays size={21} />
                            </div>

                            <span className="text-xl font-black tracking-tight text-[#171717]">
                                event<span className="text-[#e65b42]">flow</span>.
                            </span>
                        </Link>

                        {/* Heading */}
                        <div className="mb-8">
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e65b42]">
                                GET STARTED
                            </p>

                            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
                                Create your account
                            </h2>

                            <p className="mt-3 text-sm leading-7 text-neutral-500">
                                Set up your organization and start managing
                                your events with EventFlow.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">

                            {/* Organization Name */}
                            <div>
                                <label htmlFor="name" className={labelClass}>
                                    Organization name
                                </label>

                                <div className="relative">
                                    <Building2
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
                                    />

                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        required
                                        minLength={2}
                                        maxLength={100}
                                        autoComplete="organization"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Your organization name"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            {/* Organization Logo */}
                            <div>
                                <label className={labelClass}>
                                    Organization logo{" "}
                                    <span className="font-normal text-neutral-400">
                                        (Optional)
                                    </span>
                                </label>

                                <div className="flex items-center gap-4 rounded-xl border border-dashed border-black/15 bg-[#faf9f6] p-4">

                                    {logoPreview ? (
                                        <div className="relative">
                                            <img
                                                src={logoPreview}
                                                alt="Organization logo preview"
                                                className="h-16 w-16 rounded-xl border border-black/10 object-cover"
                                            />

                                            <button
                                                type="button"
                                                onClick={removeLogo}
                                                aria-label="Remove logo"
                                                className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#202020] text-white transition hover:bg-[#e65b42]"
                                            >
                                                <X size={13} />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#e65b42]/10 text-[#e65b42]">
                                            <ImagePlus size={25} />
                                        </div>
                                    )}

                                    <div className="min-w-0 flex-1">
                                        <label
                                            htmlFor="logo"
                                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#303030] shadow-sm ring-1 ring-black/5 transition hover:text-[#e65b42]"
                                        >
                                            <Upload size={14} />
                                            {logoFile ? "Change logo" : "Upload logo"}
                                        </label>

                                        <input
                                            id="logo"
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={handleLogoChange}
                                            className="hidden"
                                        />

                                        <p className="mt-2 text-xs text-neutral-400">
                                            JPG, PNG or WEBP · Maximum 5 MB
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Email */}
                            <div>
                                <label htmlFor="email" className={labelClass}>
                                    Email address
                                </label>

                                <div className="relative">
                                    <Mail
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
                                    />

                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        required
                                        autoComplete="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="name@organization.com"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            {/* Phone */}
                            <div>
                                <label htmlFor="phone" className={labelClass}>
                                    Phone number
                                </label>

                                <div className="relative">
                                    <Phone
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
                                    />

                                    <input
                                        id="phone"
                                        name="phone"
                                        type="tel"
                                        required
                                        minLength={10}
                                        maxLength={15}
                                        autoComplete="tel"
                                        value={form.phone}
                                        onChange={handleChange}
                                        placeholder="Enter phone number"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div>
                                <label htmlFor="password" className={labelClass}>
                                    Password
                                </label>

                                <div className="relative">
                                    <LockKeyhole
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
                                    />

                                    <input
                                        id="password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        required
                                        minLength={8}
                                        autoComplete="new-password"
                                        value={form.password}
                                        onChange={handleChange}
                                        placeholder="Minimum 8 characters"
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

                            {/* Description */}
                            <div>
                                <label
                                    htmlFor="description"
                                    className={labelClass}
                                >
                                    Organization description{" "}
                                    <span className="font-normal text-neutral-400">
                                        (Optional)
                                    </span>
                                </label>

                                <textarea
                                    id="description"
                                    name="description"
                                    rows={3}
                                    maxLength={500}
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Tell us briefly about your organization"
                                    className="w-full resize-none rounded-xl border border-black/10 bg-[#faf9f6] px-4 py-3 text-sm text-[#171717] outline-none transition placeholder:text-neutral-400 focus:border-[#e65b42] focus:ring-4 focus:ring-[#e65b42]/10"
                                />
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
                                        <Loader2
                                            size={18}
                                            className="animate-spin"
                                        />
                                        Creating account...
                                    </>
                                ) : (
                                    <>
                                        Create account
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Login */}
                        <div className="mt-7 text-center">
                            <p className="text-sm text-neutral-500">
                                Already have an account?{" "}
                                <Link
                                    href="/login"
                                    className="font-bold text-[#e65b42] transition hover:text-[#cf4932]"
                                >
                                    Sign in
                                </Link>
                            </p>
                        </div>

                        <p className="mt-10 text-center text-xs text-neutral-400">
                            © {new Date().getFullYear()} EventFlow. All rights reserved.
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}