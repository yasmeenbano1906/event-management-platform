"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    CalendarDays,
    Plus,
    Search,
    MapPin,
    Users,
    ArrowUpRight,
    Loader2,
    LayoutDashboard,
    Clock,
    X,
    Ticket,
} from "lucide-react";

type EventItem = {
    id: string;
    name: string;
    slug: string;
    category: string;
    startDate: string;
    endDate: string;
    mode: "ONLINE" | "OFFLINE";
    status: "DRAFT" | "PUBLISHED" | "CANCELLED";
    registrationOpen: boolean;
    capacity: number | null;
    _count?: { registrations: number };
};

export default function EventsPage() {
    const router = useRouter();

    const [events, setEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("ALL");

    useEffect(() => {
        async function loadEvents() {
            try {
                const response = await fetch("/api/events");
                const data = await response.json();

                if (response.status === 401) {
                    router.replace("/login");
                    return;
                }

                if (!response.ok || !data.success) {
                    throw new Error(data.message || "Unable to load events.");
                }

                setEvents(data.events || []);
            } catch (err) {
                setError(
                    err instanceof Error ? err.message : "Something went wrong."
                );
            } finally {
                setLoading(false);
            }
        }

        loadEvents();
    }, [router]);

    const filteredEvents = events.filter((event) => {
        const matchesSearch =
            event.name.toLowerCase().includes(search.toLowerCase()) ||
            event.category.toLowerCase().includes(search.toLowerCase());

        const matchesFilter = filter === "ALL" || event.status === filter;

        return matchesSearch && matchesFilter;
    });

    function formatDate(date: string) {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    }

    const publishedCount = events.filter(
        (event) => event.status === "PUBLISHED"
    ).length;

    const draftCount = events.filter(
        (event) => event.status === "DRAFT"
    ).length;

    const cancelledCount = events.filter(
        (event) => event.status === "CANCELLED"
    ).length;

    return (
        <main className="min-h-screen bg-[#faf9f6] text-[#202020]">
            <div className="max-w-[1500px] mx-auto px-5 py-8 sm:px-8 lg:px-10">

                {/* Header */}
                <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-10">
                    <div>
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-2 text-sm text-[#99918a] hover:text-[#e65b42] transition mb-5"
                        >
                            <LayoutDashboard size={16} />
                            Back to Dashboard
                        </Link>

                        <p className="text-sm font-semibold text-[#e65b42] mb-2">
                            EVENT MANAGEMENT
                        </p>

                        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                            My Events
                        </h1>

                        <p className="text-sm sm:text-base text-[#888078] mt-3">
                            Create, organize and manage your events in one place.
                        </p>
                    </div>

                    <Link
                        href="/events/create"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#e65b42] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#cf4d37] transition"
                    >
                        <Plus size={19} />
                        Create Event
                    </Link>
                </header>

                {/* Statistics */}
                <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-9">
                    {[
                        {
                            label: "Total Events",
                            value: events.length,
                            icon: CalendarDays,
                            color: "bg-[#fff0ec] text-[#e65b42]",
                        },
                        {
                            label: "Published",
                            value: publishedCount,
                            icon: Ticket,
                            color: "bg-[#edf6ef] text-[#438c58]",
                        },
                        {
                            label: "Draft Events",
                            value: draftCount,
                            icon: Clock,
                            color: "bg-[#fff4e8] text-[#bd8034]",
                        },
                        {
                            label: "Cancelled",
                            value: cancelledCount,
                            icon: X,
                            color: "bg-[#fceeee] text-[#c45b5b]",
                        },
                    ].map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.label}
                                className="bg-white border border-[#eeeae5] rounded-2xl p-6"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm text-[#888078] font-medium">
                                        {item.label}
                                    </p>

                                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${item.color}`}>
                                        <Icon size={21} />
                                    </div>
                                </div>

                                <p className="text-4xl font-bold mt-5">
                                    {item.value.toLocaleString()}
                                </p>
                            </div>
                        );
                    })}
                </section>

                {/* Search and Filters */}
                <section className="bg-white border border-[#eeeae5] rounded-2xl p-5 mb-7">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#aaa39a]"
                                size={19}
                            />

                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by event name or category..."
                                className="w-full rounded-xl border border-[#eeeae5] bg-[#faf9f6] py-3.5 pl-12 pr-4 text-sm outline-none focus:border-[#e65b42] transition"
                            />
                        </div>

                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="rounded-xl border border-[#eeeae5] bg-[#faf9f6] px-5 py-3.5 text-sm outline-none focus:border-[#e65b42] transition"
                        >
                            <option value="ALL">All Events</option>
                            <option value="PUBLISHED">Published</option>
                            <option value="DRAFT">Draft</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>
                    </div>
                </section>

                {/* Events Heading */}
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h2 className="text-xl font-bold">
                            All Events
                        </h2>
                        <p className="text-sm text-[#99918a] mt-1">
                            Showing {filteredEvents.length} of {events.length} events
                        </p>
                    </div>
                </div>

                {/* Loading */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 text-[#99918a]">
                        <Loader2 className="animate-spin text-[#e65b42] mb-3" size={32} />
                        <p className="text-sm">Loading your events...</p>
                    </div>
                ) : error ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
                        {error}
                    </div>
                ) : filteredEvents.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#ded8cf] bg-white px-6 py-20 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-[#fff0ec] text-[#e65b42] flex items-center justify-center mx-auto mb-5">
                            <CalendarDays size={30} />
                        </div>

                        <h2 className="text-xl font-bold">
                            {events.length === 0
                                ? "Your events start here"
                                : "No events found"}
                        </h2>

                        <p className="mt-2 text-sm text-[#99918a]">
                            {events.length === 0
                                ? "Create your first event and start managing registrations."
                                : "Try changing your search or selected filter."}
                        </p>

                        {events.length === 0 && (
                            <Link
                                href="/events/create"
                                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#e65b42] px-6 py-3 text-sm font-semibold text-white hover:bg-[#cf4d37] transition"
                            >
                                <Plus size={18} />
                                Create Your First Event
                            </Link>
                        )}
                    </div>
                ) : (
                    /* Event Cards */
                    <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {filteredEvents.map((event) => (
                            <article
                                key={event.id}
                                className="group bg-white border border-[#eeeae5] rounded-2xl p-6 hover:border-[#e65b42]/40 hover:shadow-md transition-all duration-200"
                            >
                                {/* Card Header */}
                                <div className="flex items-start justify-between gap-3 mb-6">
                                    <span className="rounded-lg bg-[#fff0ec] px-3 py-1.5 text-xs font-semibold text-[#e65b42]">
                                        {event.category}
                                    </span>

                                    <span
                                        className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${
                                            event.status === "PUBLISHED"
                                                ? "bg-[#edf6ef] text-[#438c58]"
                                                : event.status === "DRAFT"
                                                    ? "bg-[#fff4e8] text-[#bd8034]"
                                                    : "bg-[#fceeee] text-[#c45b5b]"
                                        }`}
                                    >
                                        {event.status}
                                    </span>
                                </div>

                                {/* Event Name */}
                                <h3 className="text-xl font-bold leading-snug min-h-[56px] group-hover:text-[#e65b42] transition">
                                    {event.name}
                                </h3>

                                {/* Details */}
                                <div className="mt-6 space-y-4 text-sm text-[#888078]">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-lg bg-[#faf9f6] flex items-center justify-center text-[#e65b42]">
                                            <CalendarDays size={17} />
                                        </div>

                                        <div>
                                            <p className="text-[11px] text-[#aaa39a]">
                                                Event Date
                                            </p>
                                            <p className="font-medium text-[#444] mt-0.5">
                                                {formatDate(event.startDate)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-lg bg-[#faf9f6] flex items-center justify-center text-[#e65b42]">
                                            <MapPin size={17} />
                                        </div>

                                        <div>
                                            <p className="text-[11px] text-[#aaa39a]">
                                                Event Mode
                                            </p>
                                            <p className="font-medium text-[#444] mt-0.5">
                                                {event.mode === "ONLINE"
                                                    ? "Online Event"
                                                    : "Offline Event"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-lg bg-[#faf9f6] flex items-center justify-center text-[#e65b42]">
                                            <Users size={17} />
                                        </div>

                                        <div>
                                            <p className="text-[11px] text-[#aaa39a]">
                                                Capacity
                                            </p>
                                            <p className="font-medium text-[#444] mt-0.5">
                                                {event.capacity ?? "Unlimited"}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="mt-7 pt-5 border-t border-[#f0ede8] flex items-center justify-between gap-3">
                                    <span
                                        className={`text-xs font-medium ${
                                            event.registrationOpen
                                                ? "text-[#438c58]"
                                                : "text-[#99918a]"
                                        }`}
                                    >
                                        {event.registrationOpen
                                            ? "● Registration open"
                                            : "● Registration closed"}
                                    </span>

                                    <Link
                                        href={`/events/${event.id}`}
                                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#e65b42] hover:gap-3 transition-all"
                                    >
                                        Manage
                                        <ArrowUpRight size={17} />
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </section>
                )}

                {/* Footer */}
                <footer className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-12 text-xs text-[#aaa39a]">
                    <p>© 2026 EventFlow. All rights reserved.</p>
                    <Link
                        href="/dashboard"
                        className="hover:text-[#e65b42] transition"
                    >
                        Back to Workspace
                    </Link>
                </footer>
            </div>
        </main>
    );
}
