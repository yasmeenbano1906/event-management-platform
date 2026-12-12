"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    CalendarDays,
    LayoutDashboard,
    Plus,
    Users,
    CalendarCheck,
    Clock,
    TrendingUp,
    LogOut,
    Loader2,
    ArrowUpRight,
    Building2,
    Menu,
    X,
    Ticket,
    ChevronRight,
} from "lucide-react";

type Organization = {
    id: string;
    name: string;
    email: string;
};

type DashboardStats = {
    totalEvents: number;
    publishedEvents: number;
    draftEvents: number;
    totalRegistrations: number;
    upcomingEvents: number;
    recentRegistrations: {
        id: string;
        registrationCode: string;
        name: string;
        email: string;
        createdAt: string;
        event: { name: string };
        ticketCategory: { name: string };
    }[];
};

type EventItem = {
    id: string;
    name: string;
    slug: string;
    category: string;
    startDate: string;
    status: "DRAFT" | "PUBLISHED" | "CANCELLED";
    _count?: { registrations: number };
};

export default function DashboardPage() {
    const router = useRouter();

    const [organization, setOrganization] = useState<Organization | null>(null);
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [events, setEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [loggingOut, setLoggingOut] = useState(false);
    const [mobileMenu, setMobileMenu] = useState(false);

    useEffect(() => {
        async function loadDashboard() {
            try {
                const [meResponse, dashboardResponse, eventsResponse] =
                    await Promise.all([
                        fetch("/api/auth/me"),
                        fetch("/api/dashboard"),
                        fetch("/api/events"),
                    ]);

                if (
                    meResponse.status === 401 ||
                    dashboardResponse.status === 401 ||
                    eventsResponse.status === 401
                ) {
                    router.replace("/login");
                    return;
                }

                if (
                    !meResponse.ok ||
                    !dashboardResponse.ok ||
                    !eventsResponse.ok
                ) {
                    throw new Error("Unable to load dashboard data.");
                }

                const meData = await meResponse.json();
                const dashboardData = await dashboardResponse.json();
                const eventsData = await eventsResponse.json();

                if (
                    !meData.success ||
                    !dashboardData.success ||
                    !eventsData.success
                ) {
                    throw new Error("Unable to load dashboard data.");
                }

                setOrganization(meData.organization);
                setStats(dashboardData.dashboard);
                setEvents(eventsData.events ?? []);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong."
                );
            } finally {
                setLoading(false);
            }
        }

        loadDashboard();
    }, [router]);

    async function handleLogout() {
        setLoggingOut(true);

        try {
            await fetch("/api/auth/logout", { method: "POST" });
            router.replace("/login");
            router.refresh();
        } catch {
            setError("Unable to log out. Please try again.");
            setLoggingOut(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-[#faf9f6] flex items-center justify-center">
                <div className="flex items-center gap-3 text-[#777]">
                    <Loader2 className="animate-spin" size={22} />
                    Loading your workspace...
                </div>
            </div>
        );
    }

    if (error || !stats || !organization) {
        return (
            <div className="min-h-screen bg-[#faf9f6] flex flex-col items-center justify-center p-6">
                <p className="text-red-600 mb-4">
                    {error || "Unable to load your dashboard."}
                </p>
                <button
                    onClick={() => window.location.reload()}
                    className="px-5 py-3 rounded-xl bg-[#e65b42] text-white font-semibold"
                >
                    Try again
                </button>
            </div>
        );
    }

    const cards = [
        {
            label: "Total Events",
            value: stats.totalEvents,
            icon: CalendarDays,
        },
        {
            label: "Published Events",
            value: stats.publishedEvents,
            icon: CalendarCheck,
        },
        {
            label: "Total Registrations",
            value: stats.totalRegistrations,
            icon: Users,
        },
        {
            label: "Upcoming Events",
            value: stats.upcomingEvents,
            icon: Clock,
        },
    ];

    const publishedPercentage = stats.totalEvents
        ? (stats.publishedEvents / stats.totalEvents) * 100
        : 0;

    const draftPercentage = stats.totalEvents
        ? (stats.draftEvents / stats.totalEvents) * 100
        : 0;

    return (
        <div className="min-h-screen bg-[#faf9f6] text-[#202020]">

            {/* Mobile Header */}
            <header className="lg:hidden h-[72px] bg-white border-b border-[#eeeae5] flex items-center justify-between px-5 sticky top-0 z-30">
                <Link href="/dashboard" className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-[#e65b42] flex items-center justify-center text-white">
                        <CalendarDays size={20} />
                    </div>
                    <span className="text-xl font-bold tracking-tight">
                        EventFlow
                    </span>
                </Link>

                <button
                    onClick={() => setMobileMenu(!mobileMenu)}
                    className="p-2 rounded-lg hover:bg-[#f5f2ed]"
                    aria-label="Toggle navigation"
                >
                    {mobileMenu ? <X size={22} /> : <Menu size={22} />}
                </button>
            </header>

            <div className="flex min-h-screen">

                {/* Sidebar */}
                <aside
                    className={`fixed lg:sticky top-0 z-40 h-screen w-[260px] bg-white border-r border-[#eeeae5] flex flex-col transition-transform duration-300 ${mobileMenu
                            ? "translate-x-0"
                            : "-translate-x-full lg:translate-x-0"
                        }`}
                >
                    {/* Logo */}
                    <div className="h-[90px] px-7 flex items-center gap-3 border-b border-[#f1eee9]">
                        <div className="w-11 h-11 rounded-xl bg-[#e65b42] flex items-center justify-center text-white">
                            <CalendarDays size={24} />
                        </div>
                        <span className="text-2xl font-bold tracking-tight">
                            EventFlow
                        </span>
                    </div>

                    {/* Navigation */}
                    <div className="flex-1 p-5">
                        <p className="text-[11px] font-bold uppercase tracking-[2px] text-[#aaa39a] px-3 mb-4">
                            Workspace
                        </p>

                        <Link
                            href="/dashboard"
                            onClick={() => setMobileMenu(false)}
                            className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-[#fff0ec] text-[#e65b42] font-semibold text-sm"
                        >
                            <LayoutDashboard size={19} />
                            Overview
                        </Link>

                        <Link
                            href="/events"
                            onClick={() => setMobileMenu(false)}
                            className="flex items-center gap-3 px-4 py-3.5 mt-2 rounded-xl text-[#77716b] hover:bg-[#faf9f6] hover:text-[#202020] text-sm transition"
                        >
                            <CalendarDays size={19} />
                            My Events
                        </Link>

                        <Link
                            href="/events/create"
                            onClick={() => setMobileMenu(false)}
                            className="flex items-center gap-3 px-4 py-3.5 mt-2 rounded-xl text-[#77716b] hover:bg-[#faf9f6] hover:text-[#202020] text-sm transition"
                        >
                            <Plus size={19} />
                            Create Event
                        </Link>
                    </div>

                    {/* Organization */}
                    <div className="p-5 border-t border-[#eeeae5]">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-11 h-11 rounded-full bg-[#fff0ec] text-[#e65b42] flex items-center justify-center shrink-0">
                                <Building2 size={20} />
                            </div>

                            <div className="min-w-0">
                                <p className="text-sm font-bold truncate">
                                    {organization.name}
                                </p>
                                <p className="text-xs text-[#999] truncate mt-1">
                                    {organization.email}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={handleLogout}
                            disabled={loggingOut}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-[#77716b] hover:bg-red-50 hover:text-red-600 transition disabled:opacity-50"
                        >
                            {loggingOut ? (
                                <Loader2 size={19} className="animate-spin" />
                            ) : (
                                <LogOut size={19} />
                            )}
                            {loggingOut ? "Signing out..." : "Sign out"}
                        </button>
                    </div>
                </aside>

                {/* Mobile Overlay */}
                {mobileMenu && (
                    <button
                        aria-label="Close navigation"
                        onClick={() => setMobileMenu(false)}
                        className="fixed inset-0 bg-black/30 z-30 lg:hidden"
                    />
                )}

                {/* Main Content */}
                <main className="flex-1 min-w-0">

                    {/* Desktop Header */}
                    <header className="hidden lg:flex h-[90px] bg-white border-b border-[#eeeae5] items-center justify-between px-10">
                        <div>
                            <p className="text-xs text-[#aaa39a] font-medium">
                                WORKSPACE / OVERVIEW
                            </p>
                            <h1 className="text-xl font-bold mt-1">
                                Dashboard
                            </h1>
                        </div>

                        <Link
                            href="/events/create"
                            className="flex items-center gap-2 bg-[#e65b42] hover:bg-[#cf4d37] text-white px-5 py-3 rounded-xl text-sm font-semibold transition"
                        >
                            <Plus size={18} />
                            Create Event
                        </Link>
                    </header>

                    <div className="p-5 sm:p-8 lg:p-10 max-w-[1500px] mx-auto">

                        {/* Welcome Section */}
                        <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-9">
                            <div>
                                <p className="text-sm font-semibold text-[#e65b42] mb-3">
                                    YOUR EVENT WORKSPACE
                                </p>

                                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                                    Welcome back,
                                    <br className="sm:hidden" />{" "}
                                    {organization.name}
                                </h2>

                                <p className="text-[#888078] mt-3 text-sm sm:text-base">
                                    Here's an overview of your event activity.
                                </p>
                            </div>

                            <Link
                                href="/events/create"
                                className="lg:hidden inline-flex items-center justify-center gap-2 bg-[#e65b42] hover:bg-[#cf4d37] text-white px-5 py-3 rounded-xl text-sm font-semibold transition"
                            >
                                <Plus size={18} />
                                Create Event
                            </Link>
                        </section>

                        {/* Statistics */}
                        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
                            {cards.map((card, index) => {
                                const Icon = card.icon;

                                return (
                                    <div
                                        key={card.label}
                                        className="bg-white border border-[#eeeae5] rounded-2xl p-6 hover:shadow-sm transition"
                                    >
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-[#888078]">
                                                {card.label}
                                            </p>

                                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${index === 0
                                                    ? "bg-[#fff0ec] text-[#e65b42]"
                                                    : index === 1
                                                        ? "bg-[#edf6ef] text-[#438c58]"
                                                        : index === 2
                                                            ? "bg-[#f0edfa] text-[#7963b5]"
                                                            : "bg-[#fff4e8] text-[#d18b3e]"
                                                }`}>
                                                <Icon size={21} />
                                            </div>
                                        </div>

                                        <p className="text-4xl font-bold tracking-tight mt-6">
                                            {card.value.toLocaleString()}
                                        </p>
                                    </div>
                                );
                            })}
                        </section>

                        {/* Main Grid */}
                        <section className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-8">

                            {/* Events */}
                            <div className="xl:col-span-2 bg-white border border-[#eeeae5] rounded-2xl p-6 sm:p-7">
                                <div className="flex items-center justify-between mb-7">
                                    <div>
                                        <h3 className="text-lg font-bold">
                                            Your Events
                                        </h3>
                                        <p className="text-sm text-[#99918a] mt-1">
                                            Events created by your organization
                                        </p>
                                    </div>

                                    <Link
                                        href="/events"
                                        className="text-sm font-semibold text-[#e65b42] flex items-center gap-1 hover:gap-2 transition-all"
                                    >
                                        View all <ArrowUpRight size={16} />
                                    </Link>
                                </div>

                                {events.length === 0 ? (
                                    <div className="py-14 text-center">
                                        <div className="w-16 h-16 bg-[#fff0ec] rounded-2xl flex items-center justify-center mx-auto mb-4 text-[#e65b42]">
                                            <CalendarDays size={28} />
                                        </div>

                                        <p className="font-bold text-[#333]">
                                            No events created yet
                                        </p>

                                        <p className="text-sm text-[#999] mt-2">
                                            Your next great event starts here.
                                        </p>

                                        <Link
                                            href="/events/create"
                                            className="inline-flex items-center gap-2 mt-5 bg-[#e65b42] text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-[#cf4d37] transition"
                                        >
                                            <Plus size={17} />
                                            Create your first event
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {events.slice(0, 5).map((event) => (
                                            <Link
                                                href={`/events/${event.id}`}
                                                key={event.id}
                                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-[#f0ede8] hover:border-[#e65b42]/40 hover:bg-[#fdfbf9] transition group"
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className="w-11 h-11 rounded-xl bg-[#fff0ec] text-[#e65b42] flex items-center justify-center shrink-0">
                                                        <CalendarDays size={20} />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-sm truncate group-hover:text-[#e65b42] transition">
                                                            {event.name}
                                                        </p>

                                                        <p className="text-xs text-[#99918a] mt-1">
                                                            {event.category} ·{" "}
                                                            {new Date(event.startDate).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3 pl-14 sm:pl-0">
                                                    <span
                                                        className={`text-[11px] font-bold px-3 py-1.5 rounded-full ${event.status === "PUBLISHED"
                                                                ? "bg-[#edf6ef] text-[#438c58]"
                                                                : event.status === "DRAFT"
                                                                    ? "bg-[#fff4e8] text-[#bd8034]"
                                                                    : "bg-red-50 text-red-600"
                                                            }`}
                                                    >
                                                        {event.status}
                                                    </span>

                                                    <ChevronRight
                                                        size={17}
                                                        className="text-[#bbb] group-hover:text-[#e65b42] transition"
                                                    />
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Event Overview */}
                            <div className="bg-[#242321] rounded-2xl p-7 text-white relative overflow-hidden">
                                <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full border border-white/10" />
                                <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full border border-white/10" />

                                <div className="relative">
                                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mb-6">
                                        <TrendingUp size={23} />
                                    </div>

                                    <h3 className="text-xl font-bold">
                                        Event Overview
                                    </h3>

                                    <p className="text-sm text-white/50 mt-2">
                                        Your publishing activity at a glance.
                                    </p>

                                    <div className="mt-9 space-y-7">

                                        {/* Published */}
                                        <div>
                                            <div className="flex justify-between text-sm mb-3">
                                                <span className="text-white/70">
                                                    Published Events
                                                </span>
                                                <span className="font-bold">
                                                    {stats.publishedEvents}
                                                </span>
                                            </div>

                                            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-[#e65b42]"
                                                    style={{
                                                        width: `${publishedPercentage}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        {/* Drafts */}
                                        <div>
                                            <div className="flex justify-between text-sm mb-3">
                                                <span className="text-white/70">
                                                    Draft Events
                                                </span>
                                                <span className="font-bold">
                                                    {stats.draftEvents}
                                                </span>
                                            </div>

                                            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-[#e7ad70]"
                                                    style={{
                                                        width: `${draftPercentage}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-9 pt-6 border-t border-white/10">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-xs text-white/50">
                                                    Total Events
                                                </p>
                                                <p className="text-3xl font-bold mt-1">
                                                    {stats.totalEvents}
                                                </p>
                                            </div>

                                            <CalendarDays
                                                size={34}
                                                className="text-white/30"
                                            />
                                        </div>
                                    </div>

                                    <Link
                                        href="/events/create"
                                        className="mt-7 flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-[#e65b42] hover:bg-[#cf4d37] text-white text-sm font-semibold transition"
                                    >
                                        <Plus size={18} />
                                        Create New Event
                                    </Link>
                                </div>
                            </div>
                        </section>

                        {/* Recent Registrations */}
                        <section className="bg-white border border-[#eeeae5] rounded-2xl p-6 sm:p-7">
                            <div className="flex items-center justify-between mb-7">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <Ticket
                                            size={19}
                                            className="text-[#e65b42]"
                                        />
                                        <h3 className="text-lg font-bold">
                                            Recent Registrations
                                        </h3>
                                    </div>

                                    <p className="text-sm text-[#99918a] mt-2">
                                        Latest participants across your events
                                    </p>
                                </div>
                            </div>

                            {stats.recentRegistrations.length === 0 ? (
                                <div className="py-12 text-center">
                                    <div className="w-14 h-14 rounded-2xl bg-[#fff0ec] text-[#e65b42] flex items-center justify-center mx-auto mb-4">
                                        <Users size={25} />
                                    </div>

                                    <p className="font-semibold text-[#444]">
                                        No registrations yet
                                    </p>

                                    <p className="text-sm text-[#999] mt-2">
                                        Registrations will appear here when participants join your events.
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left min-w-[650px]">
                                        <thead>
                                            <tr className="border-b border-[#eeeae5] text-[11px] uppercase tracking-wider text-[#aaa39a]">
                                                <th className="pb-4 font-bold">
                                                    Participant
                                                </th>
                                                <th className="pb-4 font-bold">
                                                    Event
                                                </th>
                                                <th className="pb-4 font-bold">
                                                    Ticket
                                                </th>
                                                <th className="pb-4 font-bold">
                                                    Registration Date
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {stats.recentRegistrations.map(
                                                (registration) => (
                                                    <tr
                                                        key={registration.id}
                                                        className="border-b border-[#f5f2ed] last:border-0"
                                                    >
                                                        <td className="py-5">
                                                            <p className="text-sm font-semibold">
                                                                {registration.name}
                                                            </p>
                                                            <p className="text-xs text-[#99918a] mt-1">
                                                                {registration.email}
                                                            </p>
                                                        </td>

                                                        <td className="py-5 text-sm text-[#68615a]">
                                                            {registration.event.name}
                                                        </td>

                                                        <td className="py-5 text-sm text-[#68615a]">
                                                            {registration.ticketCategory.name}
                                                        </td>

                                                        <td className="py-5 text-sm text-[#888078]">
                                                            {new Date(
                                                                registration.createdAt
                                                            ).toLocaleDateString()}
                                                        </td>
                                                    </tr>
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>

                        {/* Footer */}
                        <footer className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-9 text-xs text-[#aaa39a]">
                            <p>
                                © 2026 EventFlow. All rights reserved.
                            </p>
                            <p>
                                Made for better event experiences.
                            </p>
                        </footer>
                    </div>
                </main>
            </div>
        </div>
    );
}