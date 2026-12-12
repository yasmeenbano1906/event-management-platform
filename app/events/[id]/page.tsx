"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    CalendarDays,
    MapPin,
    Users,
    Ticket,
    Globe,
    Settings,
    Layout,
    ClipboardList,
    BarChart3,
    Eye,
    EyeOff,
    Lock,
    Unlock,
    Loader2,
    Pencil,
    Save,
    X,
} from "lucide-react";

type EventData = {
    id: string;
    name: string;
    slug: string;
    description: string;
    category: string;
    startDate: string;
    endDate: string;
    venue: string | null;
    mode: "ONLINE" | "OFFLINE";
    organizerName: string;
    contactEmail: string;
    contactPhone: string;
    capacity: number | null;
    status: "DRAFT" | "PUBLISHED" | "CANCELLED";
    registrationOpen: boolean;
    registrationStart: string | null;
    registrationEnd: string | null;
    _count?: {
        registrations: number;
    };
    ticketCategories?: {
        id: string;
        name: string;
        quantity: number;
    }[];
};

const inputClass =
    "w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500";

function formatDate(value: string) {
    return new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function toDateTimeLocal(value: string) {
    const date = new Date(value);
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export default function EventOverviewPage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();
    const eventId = params.id;

    const [event, setEvent] = useState<EventData | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [editing, setEditing] = useState(false);

    const [form, setForm] = useState({
        name: "",
        description: "",
        category: "",
        startDate: "",
        endDate: "",
        venue: "",
        mode: "OFFLINE",
        organizerName: "",
        contactEmail: "",
        contactPhone: "",
        capacity: "",
    });

    async function loadEvent() {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(`/api/events/${eventId}`);
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to load event.");
            }

            const loadedEvent = result.event as EventData;

            setEvent(loadedEvent);

            setForm({
                name: loadedEvent.name,
                description: loadedEvent.description,
                category: loadedEvent.category,
                startDate: toDateTimeLocal(loadedEvent.startDate),
                endDate: toDateTimeLocal(loadedEvent.endDate),
                venue: loadedEvent.venue || "",
                mode: loadedEvent.mode,
                organizerName: loadedEvent.organizerName,
                contactEmail: loadedEvent.contactEmail,
                contactPhone: loadedEvent.contactPhone,
                capacity: loadedEvent.capacity
                    ? String(loadedEvent.capacity)
                    : "",
            });
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadEvent();
    }, [eventId]);

    async function updateEvent(payload: Record<string, unknown>, message: string) {
        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const response = await fetch(`/api/events/${eventId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to update event.");
            }

            setSuccess(message);
            setEditing(false);
            await loadEvent();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setSaving(false);
        }
    }

    async function saveDetails(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        await updateEvent(
            {
                ...form,
                capacity: form.capacity ? Number(form.capacity) : null,
            },
            "Event details updated successfully."
        );
    }

    async function togglePublish() {
        if (!event) return;

        if (event.status === "PUBLISHED") {
            await updateEvent(
                { status: "DRAFT" },
                "Event unpublished successfully."
            );
            return;
        }

        const confirmed = window.confirm(
            "Publish this event? Its public landing page will become accessible."
        );

        if (!confirmed) return;

        await updateEvent(
            { status: "PUBLISHED" },
            "Event published successfully."
        );
    }

    async function toggleRegistration() {
        if (!event) return;

        await updateEvent(
            { registrationOpen: !event.registrationOpen },
            event.registrationOpen
                ? "Registrations closed successfully."
                : "Registrations opened successfully."
        );
    }

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-gray-50">
                <Loader2 className="animate-spin text-blue-600" size={32} />
            </main>
        );
    }

    if (!event) {
        return (
            <main className="min-h-screen bg-gray-50 p-8">
                <div className="mx-auto max-w-3xl rounded-xl border bg-white p-8 text-center">
                    <p className="font-semibold text-red-600">
                        {error || "Event not found."}
                    </p>
                    <Link
                        href="/events"
                        className="mt-5 inline-block text-sm font-semibold text-blue-600"
                    >
                        Back to Events
                    </Link>
                </div>
            </main>
        );
    }

    const navigationCards = [
        {
            title: "Landing Page Builder",
            description: "Customize your event page, sections and theme.",
            href: `/events/${eventId}/builder`,
            icon: Layout,
        },
        {
            title: "Registration Form Builder",
            description: "Add and manage participant registration fields.",
            href: `/events/${eventId}/form-builder`,
            icon: ClipboardList,
        },
        {
            title: "Ticket Management",
            description: "Create categories and manage ticket capacity.",
            href: `/events/${eventId}/tickets`,
            icon: Ticket,
        },
        {
            title: "Participants & Analytics",
            description: "View registrations, statistics and export CSV.",
            href: `/events/${eventId}/manage`,
            icon: BarChart3,
        },
    ];

    return (
        <main className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="mx-auto max-w-7xl">

                <Link
                    href="/events"
                    className="mb-5 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
                >
                    <ArrowLeft size={16} />
                    Back to Events
                </Link>

                {/* Header */}
                <section className="mb-8 rounded-2xl border bg-white p-6 shadow-sm md:p-8">
                    <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
                        <div>
                            <div className="mb-3 flex flex-wrap items-center gap-2">
                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-bold ${event.status === "PUBLISHED"
                                            ? "bg-green-100 text-green-700"
                                            : "bg-yellow-100 text-yellow-700"
                                        }`}
                                >
                                    {event.status}
                                </span>

                                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                                    {event.category}
                                </span>
                            </div>

                            <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
                                {event.name}
                            </h1>

                            <p className="mt-3 max-w-3xl text-sm leading-7 text-gray-500">
                                {event.description}
                            </p>

                            <div className="mt-5 flex flex-wrap gap-5 text-sm text-gray-500">
                                <span className="flex items-center gap-2">
                                    <CalendarDays size={17} />
                                    {formatDate(event.startDate)}
                                </span>

                                <span className="flex items-center gap-2">
                                    <MapPin size={17} />
                                    {event.mode === "ONLINE"
                                        ? "Online Event"
                                        : event.venue}
                                </span>

                                <span className="flex items-center gap-2">
                                    <Users size={17} />
                                    {event._count?.registrations ?? 0} registrations
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={() => setEditing(true)}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                        >
                            <Pencil size={17} />
                            Edit Event
                        </button>
                    </div>

                    {error && (
                        <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                            {success}
                        </div>
                    )}
                </section>

                {/* Event Actions */}
                <section className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <button
                        onClick={togglePublish}
                        disabled={saving}
                        className="flex items-center gap-4 rounded-xl border bg-white p-5 text-left shadow-sm hover:border-blue-300 disabled:opacity-50"
                    >
                        {event.status === "PUBLISHED" ? (
                            <EyeOff className="text-orange-500" size={25} />
                        ) : (
                            <Globe className="text-green-600" size={25} />
                        )}

                        <div>
                            <p className="font-bold text-gray-900">
                                {event.status === "PUBLISHED"
                                    ? "Unpublish Event"
                                    : "Publish Event"}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                                {event.status === "PUBLISHED"
                                    ? "Make the public page unavailable."
                                    : "Make your event publicly accessible."}
                            </p>
                        </div>
                    </button>

                    <button
                        onClick={toggleRegistration}
                        disabled={saving}
                        className="flex items-center gap-4 rounded-xl border bg-white p-5 text-left shadow-sm hover:border-blue-300 disabled:opacity-50"
                    >
                        {event.registrationOpen ? (
                            <Unlock className="text-green-600" size={25} />
                        ) : (
                            <Lock className="text-red-500" size={25} />
                        )}

                        <div>
                            <p className="font-bold text-gray-900">
                                {event.registrationOpen
                                    ? "Close Registrations"
                                    : "Open Registrations"}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                                {event.registrationOpen
                                    ? "Stop accepting new participants."
                                    : "Allow participants to register."}
                            </p>
                        </div>
                    </button>

                    <a
                        href={`/e/${event.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm hover:border-blue-300"
                    >
                        <Eye className="text-blue-600" size={25} />
                        <div>
                            <p className="font-bold text-gray-900">
                                View Public Page
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                                Preview the public event page.
                            </p>
                        </div>
                    </a>
                </section>

                {saving && (
                    <div className="mb-6 flex items-center gap-2 text-sm text-blue-600">
                        <Loader2 className="animate-spin" size={17} />
                        Updating event...
                    </div>
                )}

                {/* Navigation */}
                <section className="mb-8">
                    <h2 className="mb-4 text-lg font-bold text-gray-900">
                        Event Tools
                    </h2>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {navigationCards.map((card) => {
                            const Icon = card.icon;

                            return (
                                <Link
                                    key={card.title}
                                    href={card.href}
                                    className="group flex items-center gap-5 rounded-xl border bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                                >
                                    <div className="rounded-xl bg-blue-50 p-4 text-blue-600">
                                        <Icon size={25} />
                                    </div>

                                    <div>
                                        <h3 className="font-bold text-gray-900 group-hover:text-blue-600">
                                            {card.title}
                                        </h3>
                                        <p className="mt-1 text-sm text-gray-500">
                                            {card.description}
                                        </p>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </section>

                {/* Edit Event Form */}
                {editing && (
                    <section className="rounded-2xl border bg-white p-6 shadow-sm md:p-8">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">
                                    Edit Event Details
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Update your event information.
                                </p>
                            </div>

                            <button
                                onClick={() => setEditing(false)}
                                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={saveDetails} className="space-y-5">
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        Event Name
                                    </label>
                                    <input
                                        required
                                        value={form.name}
                                        onChange={(e) =>
                                            setForm({ ...form, name: e.target.value })
                                        }
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        Category
                                    </label>
                                    <input
                                        required
                                        value={form.category}
                                        onChange={(e) =>
                                            setForm({ ...form, category: e.target.value })
                                        }
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    Description
                                </label>
                                <textarea
                                    required
                                    rows={4}
                                    value={form.description}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            description: e.target.value,
                                        })
                                    }
                                    className={inputClass}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        Start Date & Time
                                    </label>
                                    <input
                                        type="datetime-local"
                                        required
                                        value={form.startDate}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                startDate: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        End Date & Time
                                    </label>
                                    <input
                                        type="datetime-local"
                                        required
                                        value={form.endDate}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                endDate: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        Event Mode
                                    </label>
                                    <select
                                        value={form.mode}
                                        onChange={(e) =>
                                            setForm({ ...form, mode: e.target.value })
                                        }
                                        className={inputClass}
                                    >
                                        <option value="OFFLINE">Offline</option>
                                        <option value="ONLINE">Online</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        Venue
                                    </label>
                                    <input
                                        required={form.mode === "OFFLINE"}
                                        value={form.venue}
                                        onChange={(e) =>
                                            setForm({ ...form, venue: e.target.value })
                                        }
                                        placeholder="Event venue"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        Organizer Name
                                    </label>
                                    <input
                                        required
                                        value={form.organizerName}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                organizerName: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        Contact Email
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={form.contactEmail}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                contactEmail: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        Contact Phone
                                    </label>
                                    <input
                                        required
                                        value={form.contactPhone}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                contactPhone: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        Event Capacity
                                    </label>
                                    <input
                                        type="number"
                                        min={1}
                                        value={form.capacity}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                capacity: e.target.value,
                                            })
                                        }
                                        placeholder="Leave empty for unlimited"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-3 border-t pt-5">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {saving ? (
                                        <Loader2 size={17} className="animate-spin" />
                                    ) : (
                                        <Save size={17} />
                                    )}
                                    Save Changes
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setEditing(false)}
                                    className="rounded-lg border px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                {/* Event Information */}
                <section className="mt-8 rounded-xl border bg-white p-6 shadow-sm">
                    <h2 className="mb-5 flex items-center gap-2 font-bold text-gray-900">
                        <Settings size={19} />
                        Event Information
                    </h2>

                    <div className="grid grid-cols-1 gap-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                            <p className="text-gray-500">Organizer</p>
                            <p className="mt-1 font-semibold text-gray-900">
                                {event.organizerName}
                            </p>
                        </div>

                        <div>
                            <p className="text-gray-500">Contact Email</p>
                            <p className="mt-1 font-semibold text-gray-900">
                                {event.contactEmail}
                            </p>
                        </div>

                        <div>
                            <p className="text-gray-500">Contact Phone</p>
                            <p className="mt-1 font-semibold text-gray-900">
                                {event.contactPhone}
                            </p>
                        </div>

                        <div>
                            <p className="text-gray-500">Event Capacity</p>
                            <p className="mt-1 font-semibold text-gray-900">
                                {event.capacity ?? "Unlimited"}
                            </p>
                        </div>

                        <div>
                            <p className="text-gray-500">Registration Status</p>
                            <p className="mt-1 font-semibold text-gray-900">
                                {event.registrationOpen ? "Open" : "Closed"}
                            </p>
                        </div>

                        <div>
                            <p className="text-gray-500">Event End</p>
                            <p className="mt-1 font-semibold text-gray-900">
                                {formatDate(event.endDate)}
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}