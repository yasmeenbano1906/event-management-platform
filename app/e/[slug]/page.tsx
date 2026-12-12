"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
    CalendarDays,
    MapPin,
    Clock,
    Users,
    ArrowRight,
} from "lucide-react";

type PublicEvent = {
    id: string;
    name: string;
    slug: string;
    description: string;
    category: string;
    startDate: string;
    endDate: string;
    venue: string | null;
    mode: "ONLINE" | "OFFLINE";
    banner: string | null;
    organizerName: string;
    page: {
        sections: {
            id: string;
            type: string;
            title: string;
            description?: string;
            enabled: boolean;
            content: Record<string, unknown>;
        }[];
        theme: {
            primaryColor: string;
            secondaryColor: string;
            backgroundColor: string;
            textColor: string;
            fontFamily: string;
        };
    } | null;
    ticketCategories: {
        id: string;
        name: string;
        description: string | null;
        quantity: number;
        registered: number;
        remaining: number;
        available: boolean;
    }[];
    registration: {
        available: boolean;
        totalRegistrations: number;
        capacityRemaining: number | null;
    };
};

function PublicEventContent() {
    const params = useParams<{ slug: string }>();
    const slug = params.slug;

    const [event, setEvent] = useState<PublicEvent | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadEvent() {
            try {
                const response = await fetch(`/api/public/events/${slug}`);
                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message || "Event not found.");
                }

                setEvent({
                    ...data.event,
                    registration: data.registration,
                });
            } catch (err) {
                setError(
                    err instanceof Error ? err.message : "Unable to load event."
                );
            } finally {
                setLoading(false);
            }
        }

        loadEvent();
    }, [slug]);

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center text-gray-500">
                Loading event...
            </main>
        );
    }

    if (error || !event) {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-6">
                <h1 className="text-2xl font-bold text-gray-900">Event unavailable</h1>
                <p className="text-gray-500">{error || "This event could not be found."}</p>
                <Link href="/" className="text-blue-600 hover:underline">
                    Return home
                </Link>
            </main>
        );
    }

    const theme = event.page?.theme;
    const sections = event.page?.sections?.filter((section) => section.enabled) ?? [];

    const primaryColor = theme?.primaryColor || "#2563EB";
    const textColor = theme?.textColor || "#374151";
    const backgroundColor = theme?.backgroundColor || "#FFFFFF";

    return (
        <main
            className="min-h-screen"
            style={{
                backgroundColor,
                color: textColor,
                fontFamily: theme?.fontFamily || "Inter",
            }}
        >
            <header className="border-b border-gray-200 bg-white px-6 py-4">
                <div className="mx-auto flex max-w-6xl items-center justify-between">
                    <span className="text-xl font-bold text-gray-900">EventFlow</span>
                    <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700">
                        {event.category}
                    </span>
                </div>
            </header>

            <section className="relative isolate flex min-h-[600px] items-center overflow-hidden bg-gray-950 text-white md:min-h-[680px]">

                {/* Event Banner */}
                {event.banner && (
                    <img
                        src={event.banner}
                        alt={`${event.name} banner`}
                        className="absolute inset-0 -z-20 h-full w-full object-cover"
                    />
                )}

                {/* Dark Gradient Overlay */}
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/75 to-black/30" />

                {/* Hero Content */}
                <div className="mx-auto w-full max-w-6xl px-6 py-24 md:py-32">

                    <div className="max-w-4xl">

                        <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-blue-300 backdrop-blur-sm">
                            {event.category} Event
                        </span>

                        <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-7xl">
                            {event.name}
                        </h1>

                        <p className="mt-6 max-w-2xl text-base leading-8 text-gray-200 md:text-lg">
                            {event.description}
                        </p>

                        {/* Event Information */}
                        <div className="mt-8 flex flex-wrap gap-x-7 gap-y-4 text-sm text-gray-200">

                            <span className="flex items-center gap-2">
                                <CalendarDays size={19} className="text-blue-400" />
                                {new Date(event.startDate).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                })}
                            </span>

                            <span className="flex items-center gap-2">
                                <Clock size={19} className="text-blue-400" />
                                {new Date(event.startDate).toLocaleTimeString("en-IN", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })}
                            </span>

                            <span className="flex items-center gap-2">
                                <MapPin size={19} className="text-blue-400" />
                                {event.mode === "ONLINE" ? "Online Event" : event.venue}
                            </span>

                        </div>

                        {/* Registration Button */}
                        <div className="mt-10">
                            {event.registration.available ? (
                                <Link
                                    href={`/e/${event.slug}/register`}
                                    className="inline-flex items-center gap-3 rounded-xl px-8 py-4 text-sm font-bold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:opacity-90"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    Register Now
                                    <ArrowRight size={19} />
                                </Link>
                            ) : (
                                <span className="inline-block rounded-xl bg-gray-700 px-8 py-4 text-sm font-bold text-white">
                                    Registration Closed
                                </span>
                            )}
                        </div>

                    </div>
                </div>
            </section>

            <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-[1fr_320px]">
                <div className="space-y-12">
                    {sections.map((section) => (
                        <section key={section.id} id={section.type.toLowerCase()}>
                            <h2 className="mb-4 text-2xl font-bold text-gray-900">
                                {section.title}
                            </h2>

                            {section.description && (
                                <p className="whitespace-pre-line leading-8 text-gray-600">
                                    {section.description}
                                </p>
                            )}
                        </section>
                    ))}
                </div>

                <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                    <h2 className="text-xl font-bold text-gray-900">Ticket Categories</h2>

                    <div className="mt-5 space-y-4">
                        {event.ticketCategories.map((ticket) => (
                            <div
                                key={ticket.id}
                                className="rounded-xl border border-gray-200 p-4"
                            >
                                <h3 className="font-semibold text-gray-900">{ticket.name}</h3>

                                {ticket.description && (
                                    <p className="mt-1 text-sm text-gray-500">
                                        {ticket.description}
                                    </p>
                                )}

                                <p className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                                    <Users size={16} />
                                    {ticket.remaining} seats remaining
                                </p>

                                {!ticket.available && (
                                    <p className="mt-2 text-sm font-medium text-red-600">
                                        Sold out
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>

                    <p className="mt-5 text-sm text-gray-500">
                        Organized by {event.organizerName}
                    </p>
                </aside>
            </div>
            <footer className="border-t border-gray-200 px-6 py-8 text-center text-sm text-gray-500">
                Powered by EventFlow
            </footer>
        </main>
    );
}

export default function PublicEventPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center">
                    <p className="text-gray-500">Loading event...</p>
                </div>
            }
        >
            <PublicEventContent />
        </Suspense>
    );
}