"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, CalendarDays, Ticket, User, Mail } from "lucide-react";

type Registration = {
    id: string;
    registrationCode: string;
    name: string;
    email: string;
    date: string;
    ticketCategory: {
        name: string;
    };
};

function ConfirmationContent() {
    const params = useParams<{ slug: string }>();
    const [registration, setRegistration] = useState<Registration | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const saved = sessionStorage.getItem("eventflow_registration");

        if (saved) {
            try {
                setRegistration(JSON.parse(saved));
            } catch {
                setRegistration(null);
            }
        }

        setLoading(false);
    }, []);

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center text-gray-500">
                Loading confirmation...
            </main>
        );
    }

    if (!registration) {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6">
                <h1 className="text-2xl font-bold text-gray-900">
                    Confirmation unavailable
                </h1>
                <p className="text-gray-500">
                    No registration details were found in this browser session.
                </p>
                <Link
                    href={`/e/${params.slug}`}
                    className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white"
                >
                    Back to Event
                </Link>
            </main>
        );
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-50 px-5 py-12">
            <div className="w-full max-w-xl rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm sm:p-12">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
                    <CheckCircle2 className="h-12 w-12 text-green-600" />
                </div>

                <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-green-600">
                    Registration Successful
                </p>

                <h1 className="mt-3 text-3xl font-bold text-gray-900">
                    You're registered!
                </h1>

                <p className="mt-3 text-gray-500">
                    Your event registration has been confirmed. Keep your registration
                    code safe.
                </p>

                <div className="mt-8 rounded-2xl border border-dashed border-blue-300 bg-blue-50 p-6">
                    <p className="text-sm font-medium text-gray-500">
                        Registration ID
                    </p>

                    <p className="mt-2 break-all text-2xl font-bold tracking-wider text-blue-700">
                        {registration.registrationCode}
                    </p>
                </div>

                <div className="mt-8 space-y-5 text-left">
                    <div className="flex items-center gap-4">
                        <User className="h-5 w-5 text-gray-400" />
                        <div>
                            <p className="text-xs text-gray-400">Participant</p>
                            <p className="font-semibold text-gray-900">
                                {registration.name}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <Mail className="h-5 w-5 text-gray-400" />
                        <div>
                            <p className="text-xs text-gray-400">Email Address</p>
                            <p className="font-semibold text-gray-900">
                                {registration.email}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <Ticket className="h-5 w-5 text-gray-400" />
                        <div>
                            <p className="text-xs text-gray-400">Ticket Category</p>
                            <p className="font-semibold text-gray-900">
                                {registration.ticketCategory?.name || "Event Ticket"}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <CalendarDays className="h-5 w-5 text-gray-400" />
                        <div>
                            <p className="text-xs text-gray-400">Registration Date</p>
                            <p className="font-semibold text-gray-900">
                                {new Date(registration.date).toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>

                <button
                    onClick={() => window.print()}
                    className="mt-10 w-full rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-700"
                >
                    Print Confirmation
                </button>

                <Link
                    href={`/e/${params.slug}`}
                    className="mt-5 inline-block text-sm font-medium text-gray-500 hover:text-blue-600"
                >
                    Return to Event
                </Link>
            </div>
        </main>
    );
}

export default function ConfirmationPage() {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-screen items-center justify-center">
                    Loading confirmation...
                </main>
            }
        >
            <ConfirmationContent />
        </Suspense>
    );
}