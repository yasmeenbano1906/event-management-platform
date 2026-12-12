"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
    ArrowLeft,
    Download,
    Search,
    Users,
    Ticket,
    CheckCircle2,
    XCircle,
    Loader2,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import Link from "next/link";

type Registration = {
    id: string;
    registrationCode: string;
    name: string;
    email: string;
    phone: string | null;
    answers: Record<string, unknown>;
    status: "CONFIRMED" | "CANCELLED";
    createdAt: string;
    ticketCategory: {
        id: string;
        name: string;
    };
};

type TicketStat = {
    id: string;
    name: string;
    quantity: number;
    registered: number;
    remaining: number;
};

type DashboardData = {
    event: {
        id: string;
        name: string;
    };
    statistics: {
        totalRegistrations: number;
        confirmedRegistrations: number;
        cancelledRegistrations: number;
        eventCapacity: number | null;
        remainingSeats: number | null;
    };
    ticketStats: TicketStat[];
    registrations: Registration[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
};

export default function EventManagePage() {
    const params = useParams<{ id: string }>();
    const eventId = params.id;

    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [ticketCategoryId, setTicketCategoryId] = useState("");
    const [page, setPage] = useState(1);

    useEffect(() => {
        let active = true;

        async function loadRegistrations() {
            setLoading(true);
            setError("");

            try {
                const query = new URLSearchParams({
                    search,
                    status,
                    ticketCategoryId,
                    page: String(page),
                    limit: "10",
                });

                const response = await fetch(
                    `/api/events/${eventId}/registrations?${query.toString()}`
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to load registrations."
                    );
                }

                if (active) {
                    setData(result);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Something went wrong."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadRegistrations();

        return () => {
            active = false;
        };
    }, [eventId, search, status, ticketCategoryId, page]);

    function exportCSV() {
        window.location.href =
            `/api/events/${eventId}/registrations/export`;
    }

    const statistics = data?.statistics;

    const statCards = [
        {
            title: "Total Registrations",
            value: statistics?.totalRegistrations ?? 0,
            icon: Users,
        },
        {
            title: "Confirmed",
            value: statistics?.confirmedRegistrations ?? 0,
            icon: CheckCircle2,
        },
        {
            title: "Cancelled",
            value: statistics?.cancelledRegistrations ?? 0,
            icon: XCircle,
        },
        {
            title: "Remaining Seats",
            value: statistics?.remainingSeats ?? "Unlimited",
            icon: Ticket,
        },
    ];

    return (
        <main className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <Link
                            href="/events"
                            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
                        >
                            <ArrowLeft size={16} />
                            Back to Events
                        </Link>

                        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
                            Event Management
                        </h1>

                        <p className="mt-1 text-sm text-gray-500">
                            {data?.event.name || "Loading event..."}
                        </p>
                    </div>

                    <button
                        onClick={exportCSV}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        <Download size={18} />
                        Export CSV
                    </button>
                </div>

                {/* Loading */}
                {loading && !data && (
                    <div className="flex items-center justify-center rounded-xl border bg-white py-20">
                        <Loader2 className="animate-spin text-blue-600" size={28} />
                        <span className="ml-3 text-gray-500">
                            Loading event data...
                        </span>
                    </div>
                )}

                {/* Error */}
                {error && (
                    <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {data && (
                    <>
                        {/* Statistics */}
                        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {statCards.map((stat) => {
                                const Icon = stat.icon;

                                return (
                                    <div
                                        key={stat.title}
                                        className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                                    >
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm text-gray-500">
                                                {stat.title}
                                            </p>
                                            <Icon size={21} className="text-blue-600" />
                                        </div>

                                        <p className="mt-3 text-3xl font-bold text-gray-900">
                                            {stat.value}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Ticket Statistics */}
                        <section className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                            <h2 className="mb-5 text-lg font-bold text-gray-900">
                                Ticket Availability
                            </h2>

                            {data.ticketStats.length === 0 ? (
                                <p className="text-sm text-gray-500">
                                    No ticket categories created yet.
                                </p>
                            ) : (
                                <div className="space-y-5">
                                    {data.ticketStats.map((ticket) => {
                                        const percentage =
                                            ticket.quantity > 0
                                                ? Math.min(
                                                    100,
                                                    (ticket.registered / ticket.quantity) * 100
                                                )
                                                : 0;

                                        return (
                                            <div key={ticket.id}>
                                                <div className="mb-2 flex flex-wrap justify-between gap-2">
                                                    <span className="font-semibold text-gray-800">
                                                        {ticket.name}
                                                    </span>

                                                    <span className="text-sm text-gray-500">
                                                        {ticket.registered} registered ·{" "}
                                                        {ticket.remaining} remaining
                                                    </span>
                                                </div>

                                                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                                                    <div
                                                        className="h-full rounded-full bg-blue-600"
                                                        style={{
                                                            width: `${percentage}%`,
                                                        }}
                                                    />
                                                </div>

                                                <p className="mt-1 text-xs text-gray-400">
                                                    Capacity: {ticket.quantity}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                        {/* Participants */}
                        <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="border-b border-gray-100 p-5">
                                <h2 className="text-lg font-bold text-gray-900">
                                    Participants
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Search and manage event registrations.
                                </p>

                                <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                                    <div className="relative">
                                        <Search
                                            size={18}
                                            className="absolute left-3 top-3 text-gray-400"
                                        />

                                        <input
                                            value={search}
                                            onChange={(e) => {
                                                setSearch(e.target.value);
                                                setPage(1);
                                            }}
                                            placeholder="Search name, email or code..."
                                            className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
                                        />
                                    </div>

                                    <select
                                        value={ticketCategoryId}
                                        onChange={(e) => {
                                            setTicketCategoryId(e.target.value);
                                            setPage(1);
                                        }}
                                        className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">All Ticket Categories</option>

                                        {data.ticketStats.map((ticket) => (
                                            <option key={ticket.id} value={ticket.id}>
                                                {ticket.name}
                                            </option>
                                        ))}
                                    </select>

                                    <select
                                        value={status}
                                        onChange={(e) => {
                                            setStatus(e.target.value);
                                            setPage(1);
                                        }}
                                        className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">All Statuses</option>
                                        <option value="CONFIRMED">Confirmed</option>
                                        <option value="CANCELLED">Cancelled</option>
                                    </select>
                                </div>
                            </div>

                            {/* Table */}
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-left text-sm">
                                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                        <tr>
                                            <th className="px-5 py-4">Participant</th>
                                            <th className="px-5 py-4">Registration ID</th>
                                            <th className="px-5 py-4">Ticket</th>
                                            <th className="px-5 py-4">Phone</th>
                                            <th className="px-5 py-4">Date</th>
                                            <th className="px-5 py-4">Status</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {data.registrations.map((registration) => (
                                            <tr key={registration.id} className="hover:bg-gray-50">
                                                <td className="px-5 py-4">
                                                    <p className="font-semibold text-gray-900">
                                                        {registration.name}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {registration.email}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 font-mono text-xs text-gray-600">
                                                    {registration.registrationCode}
                                                </td>

                                                <td className="px-5 py-4 text-gray-700">
                                                    {registration.ticketCategory.name}
                                                </td>

                                                <td className="px-5 py-4 text-gray-600">
                                                    {registration.phone || "—"}
                                                </td>

                                                <td className="px-5 py-4 text-gray-600">
                                                    {new Date(
                                                        registration.createdAt
                                                    ).toLocaleDateString()}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${registration.status === "CONFIRMED"
                                                                ? "bg-green-100 text-green-700"
                                                                : "bg-red-100 text-red-700"
                                                            }`}
                                                    >
                                                        {registration.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}

                                        {data.registrations.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={6}
                                                    className="px-5 py-12 text-center text-gray-500"
                                                >
                                                    No participants found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 p-5 sm:flex-row">
                                <p className="text-sm text-gray-500">
                                    Showing {data.registrations.length} of{" "}
                                    {data.pagination.total} participants
                                </p>

                                <div className="flex items-center gap-3">
                                    <button
                                        disabled={page <= 1 || loading}
                                        onClick={() => setPage((current) => current - 1)}
                                        className="rounded-lg border p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                                    >
                                        <ChevronLeft size={18} />
                                    </button>

                                    <span className="text-sm text-gray-600">
                                        Page {data.pagination.page} of{" "}
                                        {Math.max(1, data.pagination.totalPages)}
                                    </span>

                                    <button
                                        disabled={
                                            page >= data.pagination.totalPages || loading
                                        }
                                        onClick={() => setPage((current) => current + 1)}
                                        className="rounded-lg border p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                                    >
                                        <ChevronRight size={18} />
                                    </button>
                                </div>
                            </div>
                        </section>
                    </>
                )}
            </div>
        </main>
    );
}