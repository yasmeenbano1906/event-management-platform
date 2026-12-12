"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type RegistrationField = {
    id: string;
    label: string;
    type: string;
    placeholder?: string;
    required: boolean;
    options?: string[];
};

type Ticket = {
    id: string;
    name: string;
    description: string | null;
    remaining: number;
    available: boolean;
};

type EventData = {
    id: string;
    name: string;
    slug: string;
    registration: {
        available: boolean;
        totalRegistrations: number;
        capacityRemaining: number;
    };
    registrationForm: {
        fields: RegistrationField[];
    } | null;
    ticketCategories: Ticket[];
};

function RegistrationForm() {
    const params = useParams<{ slug: string }>();
    const router = useRouter();
    const slug = params.slug;

    const [event, setEvent] = useState<EventData | null>(null);
    const [answers, setAnswers] = useState<Record<string, unknown>>({});
    const [ticketCategoryId, setTicketCategoryId] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadEvent() {
            try {
                const response = await fetch(`/api/public/events/${slug}`);
                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message || "Unable to load event.");
                }

                setEvent(data.event);

                const firstAvailableTicket = data.event.ticketCategories.find(
                    (ticket: Ticket) => ticket.available
                );

                if (firstAvailableTicket) {
                    setTicketCategoryId(firstAvailableTicket.id);
                }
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

    function updateAnswer(id: string, value: unknown) {
        setAnswers((previous) => ({
            ...previous,
            [id]: value,
        }));
    }

    function renderField(field: RegistrationField) {
        const value = answers[field.id];

        const inputClass =
            "mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

        switch (field.type) {
            case "LONG_TEXT":
                return (
                    <textarea
                        className={inputClass}
                        placeholder={field.placeholder || ""}
                        required={field.required}
                        rows={4}
                        value={String(value ?? "")}
                        onChange={(e) => updateAnswer(field.id, e.target.value)}
                    />
                );

            case "DROPDOWN":
                return (
                    <select
                        className={inputClass}
                        required={field.required}
                        value={String(value ?? "")}
                        onChange={(e) => updateAnswer(field.id, e.target.value)}
                    >
                        <option value="">Select an option</option>
                        {field.options?.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                );

            case "RADIO":
                return (
                    <div className="mt-3 space-y-3">
                        {field.options?.map((option) => (
                            <label key={option} className="flex items-center gap-3 text-gray-700">
                                <input
                                    type="radio"
                                    name={field.id}
                                    value={option}
                                    required={field.required && !value}
                                    checked={value === option}
                                    onChange={() => updateAnswer(field.id, option)}
                                />
                                {option}
                            </label>
                        ))}
                    </div>
                );

            case "CHECKBOX":
                return (
                    <div className="mt-3 space-y-3">
                        {field.options?.map((option) => {
                            const selected = Array.isArray(value) ? value : [];

                            return (
                                <label key={option} className="flex items-center gap-3 text-gray-700">
                                    <input
                                        type="checkbox"
                                        checked={selected.includes(option)}
                                        onChange={(e) => {
                                            const updated = e.target.checked
                                                ? [...selected, option]
                                                : selected.filter((item) => item !== option);

                                            updateAnswer(field.id, updated);
                                        }}
                                    />
                                    {option}
                                </label>
                            );
                        })}
                    </div>
                );

            default: {
                const inputType =
                    field.type === "EMAIL"
                        ? "email"
                        : field.type === "PHONE"
                            ? "tel"
                            : field.type === "NUMBER"
                                ? "number"
                                : field.type === "DATE"
                                    ? "date"
                                    : "text";

                return (
                    <input
                        type={inputType}
                        className={inputClass}
                        placeholder={field.placeholder || ""}
                        required={field.required}
                        value={String(value ?? "")}
                        onChange={(e) => updateAnswer(field.id, e.target.value)}
                    />
                );
            }
        }
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!event) return;

        setError("");
        setSubmitting(true);

        try {
            const response = await fetch(`/api/public/events/${slug}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ticketCategoryId,
                    name: answers.name,
                    email: answers.email,
                    phone: answers.phone || "",
                    answers,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Registration failed.");
            }

            sessionStorage.setItem(
                "eventflow_registration",
                JSON.stringify(data.registration)
            );

            router.push(`/e/${slug}/confirmation`);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setSubmitting(false);
        }
    }

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center text-gray-500">
                Loading registration form...
            </main>
        );
    }

    if (error && !event) {
        return (
            <main className="flex min-h-screen items-center justify-center px-6">
                <p className="text-red-600">{error}</p>
            </main>
        );
    }

    if (!event) return null;

    if (event.registration?.available === false) {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6">
                <h1 className="text-2xl font-bold">Registration is closed</h1>
                <p className="text-gray-500">
                    Registration for this event is currently unavailable.
                </p>
                <Link href={`/e/${slug}`} className="text-blue-600 hover:underline">
                    Back to event
                </Link>
            </main>
        );
    }

    const availableTickets = event.ticketCategories.filter(
        (ticket) => ticket.available
    );

    return (
        <main className="min-h-screen bg-gray-50 px-5 py-12">
            <div className="mx-auto max-w-2xl">
                <Link
                    href={`/e/${slug}`}
                    className="text-sm font-medium text-blue-600 hover:underline"
                >
                    ← Back to event
                </Link>

                <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-9">
                    <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
                        Event Registration
                    </p>

                    <h1 className="mt-2 text-3xl font-bold text-gray-900">
                        {event.name}
                    </h1>

                    <p className="mt-2 text-gray-500">
                        Complete the form below to reserve your place.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                        <div>
                            <label className="font-semibold text-gray-900">
                                Ticket Category <span className="text-red-500">*</span>
                            </label>

                            <select
                                required
                                value={ticketCategoryId}
                                onChange={(e) => setTicketCategoryId(e.target.value)}
                                className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500"
                            >
                                <option value="">Select a ticket</option>

                                {availableTickets.map((ticket) => (
                                    <option key={ticket.id} value={ticket.id}>
                                        {ticket.name} — {ticket.remaining} seats remaining
                                    </option>
                                ))}
                            </select>

                            {availableTickets.length === 0 && (
                                <p className="mt-2 text-sm text-red-600">
                                    No tickets are currently available.
                                </p>
                            )}
                        </div>

                        {event.registrationForm?.fields
                            .filter(
                                (field) => field.label.trim().toLowerCase() !== "ticket category"
                            )
                            .map((field) => (
                                <div key={field.id}>
                                    <label className="font-semibold text-gray-900">
                                        {field.label}
                                        {field.required && (
                                            <span className="ml-1 text-red-500">*</span>
                                        )}
                                    </label>

                                    {renderField(field)}
                                </div>
                            ))}

                        {error && (
                            <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitting || availableTickets.length === 0 || !ticketCategoryId}
                            className="w-full rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {submitting ? "Submitting..." : "Complete Registration"}
                        </button>
                    </form>
                </div>

                <p className="mt-6 text-center text-sm text-gray-400">
                    Powered by EventFlow
                </p>
            </div>
        </main>
    );
}

export default function RegistrationPage() {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-screen items-center justify-center text-gray-500">
                    Loading registration form...
                </main>
            }
        >
            <RegistrationForm />
        </Suspense>
    );
}