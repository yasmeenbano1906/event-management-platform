"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Plus,
    Pencil,
    Trash2,
    Ticket,
    Users,
    Loader2,
    X,
    Save,
} from "lucide-react";

type TicketCategory = {
    id: string;
    name: string;
    description: string | null;
    quantity: number;
    sortOrder: number;
    registered: number;
    remaining: number;
};

const initialForm = {
    name: "",
    description: "",
    quantity: "100",
};

export default function TicketManagementPage() {
    const params = useParams<{ id: string }>();
    const eventId = params.id;

    const [tickets, setTickets] = useState<TicketCategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState(initialForm);

    async function loadTickets() {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(`/api/events/${eventId}/tickets`);
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to load tickets.");
            }

            setTickets(result.tickets || []);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadTickets();
    }, [eventId]);

    function openCreateForm() {
        setEditingId(null);
        setForm(initialForm);
        setError("");
        setSuccess("");
        setShowForm(true);
    }

    function openEditForm(ticket: TicketCategory) {
        setEditingId(ticket.id);
        setForm({
            name: ticket.name,
            description: ticket.description || "",
            quantity: String(ticket.quantity),
        });
        setError("");
        setSuccess("");
        setShowForm(true);
    }

    async function saveTicket(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const payload = {
                name: form.name.trim(),
                description: form.description.trim() || null,
                quantity: Number(form.quantity),
            };

            const url = editingId
                ? `/api/events/${eventId}/tickets/${editingId}`
                : `/api/events/${eventId}/tickets`;

            const response = await fetch(url, {
                method: editingId ? "PATCH" : "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to save ticket.");
            }

            setShowForm(false);
            setForm(initialForm);
            setEditingId(null);
            setSuccess(
                editingId
                    ? "Ticket category updated successfully."
                    : "Ticket category created successfully."
            );

            await loadTickets();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setSaving(false);
        }
    }

    async function deleteTicket(ticket: TicketCategory) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${ticket.name}"?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            const response = await fetch(
                `/api/events/${eventId}/tickets/${ticket.id}`,
                { method: "DELETE" }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to delete ticket.");
            }

            setSuccess("Ticket category deleted successfully.");
            await loadTickets();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        }
    }

    const totalCapacity = tickets.reduce(
        (total, ticket) => total + ticket.quantity,
        0
    );

    const totalRegistered = tickets.reduce(
        (total, ticket) => total + ticket.registered,
        0
    );

    return (
        <main className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="mx-auto max-w-6xl">

                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <Link
                            href={`/events/${eventId}`}
                            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
                        >
                            <ArrowLeft size={16} />
                            Back to Event
                        </Link>

                        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
                            Ticket Management
                        </h1>

                        <p className="mt-1 text-sm text-gray-500">
                            Manage ticket categories and seat availability.
                        </p>
                    </div>

                    <button
                        onClick={openCreateForm}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        <Plus size={18} />
                        Add Ticket Category
                    </button>
                </div>

                {error && (
                    <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                        {success}
                    </div>
                )}

                {/* Summary */}
                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border bg-white p-5 shadow-sm">
                        <Ticket className="mb-3 text-blue-600" size={22} />
                        <p className="text-sm text-gray-500">Ticket Categories</p>
                        <p className="mt-1 text-3xl font-bold text-gray-900">
                            {tickets.length}
                        </p>
                    </div>

                    <div className="rounded-xl border bg-white p-5 shadow-sm">
                        <Users className="mb-3 text-blue-600" size={22} />
                        <p className="text-sm text-gray-500">Total Capacity</p>
                        <p className="mt-1 text-3xl font-bold text-gray-900">
                            {totalCapacity}
                        </p>
                    </div>

                    <div className="rounded-xl border bg-white p-5 shadow-sm">
                        <Users className="mb-3 text-green-600" size={22} />
                        <p className="text-sm text-gray-500">Registered Participants</p>
                        <p className="mt-1 text-3xl font-bold text-gray-900">
                            {totalRegistered}
                        </p>
                    </div>
                </div>

                {/* Form */}
                {showForm && (
                    <section className="mb-8 rounded-xl border bg-white p-6 shadow-sm">
                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-gray-900">
                                {editingId ? "Edit Ticket Category" : "Create Ticket Category"}
                            </h2>

                            <button
                                onClick={() => setShowForm(false)}
                                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={saveTicket} className="space-y-5">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Ticket Name
                                </label>
                                <input
                                    required
                                    minLength={2}
                                    maxLength={100}
                                    value={form.name}
                                    onChange={(e) =>
                                        setForm({ ...form, name: e.target.value })
                                    }
                                    placeholder="e.g. General Admission"
                                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Description
                                </label>
                                <textarea
                                    value={form.description}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            description: e.target.value,
                                        })
                                    }
                                    rows={3}
                                    maxLength={500}
                                    placeholder="Describe this ticket category..."
                                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Available Quantity
                                </label>
                                <input
                                    type="number"
                                    required
                                    min={1}
                                    step={1}
                                    value={form.quantity}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            quantity: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                                >
                                    {saving ? (
                                        <Loader2 size={17} className="animate-spin" />
                                    ) : (
                                        <Save size={17} />
                                    )}
                                    {saving ? "Saving..." : "Save Ticket"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="rounded-lg border px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                {/* Ticket List */}
                <section className="rounded-xl border bg-white shadow-sm">
                    <div className="border-b p-5">
                        <h2 className="text-lg font-bold text-gray-900">
                            Ticket Categories
                        </h2>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-16">
                            <Loader2 className="animate-spin text-blue-600" size={28} />
                        </div>
                    ) : tickets.length === 0 ? (
                        <div className="py-16 text-center">
                            <Ticket className="mx-auto mb-3 text-gray-300" size={40} />
                            <p className="font-semibold text-gray-700">
                                No ticket categories yet
                            </p>
                            <p className="mt-1 text-sm text-gray-500">
                                Create your first ticket category.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {tickets.map((ticket) => {
                                const percentage =
                                    ticket.quantity > 0
                                        ? Math.min(
                                            100,
                                            (ticket.registered / ticket.quantity) * 100
                                        )
                                        : 0;

                                return (
                                    <div
                                        key={ticket.id}
                                        className="p-5"
                                    >
                                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                            <div className="flex-1">
                                                <h3 className="font-bold text-gray-900">
                                                    {ticket.name}
                                                </h3>

                                                {ticket.description && (
                                                    <p className="mt-1 text-sm text-gray-500">
                                                        {ticket.description}
                                                    </p>
                                                )}

                                                <div className="mt-4 grid grid-cols-3 gap-3">
                                                    <div>
                                                        <p className="text-xs text-gray-500">
                                                            Capacity
                                                        </p>
                                                        <p className="mt-1 font-semibold text-gray-900">
                                                            {ticket.quantity}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p className="text-xs text-gray-500">
                                                            Registered
                                                        </p>
                                                        <p className="mt-1 font-semibold text-gray-900">
                                                            {ticket.registered}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p className="text-xs text-gray-500">
                                                            Remaining
                                                        </p>
                                                        <p className="mt-1 font-semibold text-green-700">
                                                            {ticket.remaining}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
                                                    <div
                                                        className="h-full rounded-full bg-blue-600"
                                                        style={{
                                                            width: `${percentage}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => openEditForm(ticket)}
                                                    className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                                                >
                                                    <Pencil size={15} />
                                                    Edit
                                                </button>

                                                <button
                                                    onClick={() => deleteTicket(ticket)}
                                                    className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                                                >
                                                    <Trash2 size={15} />
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}