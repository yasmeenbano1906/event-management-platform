"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
    ArrowLeft,
    ArrowDown,
    ArrowUp,
    Plus,
    Trash2,
    Save,
    Eye,
    Loader2,
} from "lucide-react";

type Field = {
    id: string;
    label: string;
    type: string;
    placeholder?: string;
    required: boolean;
    options?: string[];
};

const fieldTypes = [
    "SHORT_TEXT",
    "LONG_TEXT",
    "EMAIL",
    "PHONE",
    "NUMBER",
    "DROPDOWN",
    "RADIO",
    "CHECKBOX",
    "DATE",
];
export default function RegistrationFormBuilder() {
    const params = useParams();
    const router = useRouter();
    const eventId = params.id as string;

    const [fields, setFields] = useState<Field[]>([]);
    const [eventName, setEventName] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [preview, setPreview] = useState(false);

    useEffect(() => {
        async function loadForm() {
            try {
                const [formResponse, eventResponse] = await Promise.all([
                    fetch(`/api/events/${eventId}/registration-form`),
                    fetch(`/api/events/${eventId}`),
                ]);
                if (
                    formResponse.status === 401 ||
                    eventResponse.status === 401
                ) {
                    router.replace("/login");
                    return;
                }
                const formData = await formResponse.json();
                const eventData = await eventResponse.json();

                if (!formResponse.ok || !formData.success) {
                    throw new Error(
                        formData.message || "Unable to load registration form."
                    );
                }

                if (!eventResponse.ok || !eventData.success) {
                    throw new Error(
                        eventData.message || "Unable to load event."
                    );
                }
                setFields(formData.form.fields);
                setEventName(eventData.event.name);
            } catch (err) {
                setError(
                    err instanceof Error ? err.message : "Something went wrong."
                );
            } finally {
                setLoading(false);
            }
        }
        loadForm();
    }, [eventId, router]);

    function addField() {
        const field: Field = {
            id: crypto.randomUUID(),
            label: "New Question",
            type: "SHORT_TEXT",
            placeholder: "",
            required: false,
            options: [],
        };

        setFields((current) => [...current, field]);
    }

    function updateField(id: string, changes: Partial<Field>) {
        setFields((current) =>
            current.map((field) =>
                field.id === id ? { ...field, ...changes } : field
            )
        );
    }

    function removeField(id: string) {
        setFields((current) =>
            current.filter((field) => field.id !== id)
        );
    }

    function moveField(index: number, direction: number) {
        const targetIndex = index + direction;

        if (targetIndex < 0 || targetIndex >= fields.length) return;

        const updated = [...fields];

        [updated[index], updated[targetIndex]] = [
            updated[targetIndex],
            updated[index],
        ];

        setFields(updated);
    }
    async function saveForm() {
        setSaving(true);
        setError("");
        setMessage("");

        try {
            const response = await fetch(
                `/api/events/${eventId}/registration-form`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ fields }),
                }
            );

            if (response.status === 401) {
                router.replace("/login");
                return;
            }

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to save registration form."
                );
            }

            setMessage("Registration form saved successfully.");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setSaving(false);
        }
    }

    const inputClass =
        "mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500";

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <Loader2 className="animate-spin text-blue-600" size={32} />
            </div>
        );
    }

    if (error && fields.length === 0) {
        return (
            <div className="p-8 text-center text-red-600">
                {error}
                <div className="mt-4">
                    <Link href="/events" className="text-blue-600 underline">
                        Back to Events
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50 text-gray-900">
            <header className="sticky top-0 z-20 border-b bg-white px-5 py-4">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link
                            href={`/events/${eventId}`}
                            className="mb-1 inline-flex items-center gap-2 text-xs text-gray-500 hover:text-blue-600"
                        >
                            <ArrowLeft size={14} />
                            Back to Event
                        </Link>

                        <h1 className="text-xl font-bold">
                            Registration Form Builder
                        </h1>

                        <p className="text-sm text-gray-500">{eventName}</p>
                    </div>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => setPreview(!preview)}
                            className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold hover:bg-gray-50"
                        >
                            <Eye size={17} />
                            {preview ? "Edit Form" : "Preview"}
                        </button>

                        <button
                            type="button"
                            onClick={saveForm}
                            disabled={saving}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                            {saving ? (
                                <Loader2 size={17} className="animate-spin" />
                            ) : (
                                <Save size={17} />
                            )}
                            {saving ? "Saving..." : "Save Form"}
                        </button>
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-5xl px-5 py-8">
                {error && (
                    <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
                        {message}
                    </div>
                )}

                {preview ? (
                    <div className="mx-auto max-w-2xl rounded-2xl border bg-white p-8 shadow-sm">
                        <h2 className="text-2xl font-bold">{eventName}</h2>
                        <p className="mt-2 text-sm text-gray-500">
                            Registration Form
                        </p>
                        <div className="mt-8 space-y-6">
                            {fields.map((field) => (
                                <div key={field.id}>
                                    <label className="text-sm font-semibold">
                                        {field.label}
                                        {field.required && (
                                            <span className="ml-1 text-red-500">*</span>
                                        )}
                                    </label>

                                    {field.type === "LONG_TEXT" ? (
                                        <textarea
                                            placeholder={field.placeholder}
                                            rows={3}
                                            className={inputClass}
                                        />
                                    ) : field.type === "DROPDOWN" ? (
                                        <select defaultValue="" className={inputClass}>
                                            <option value="" disabled>
                                                Select an option
                                            </option>
                                            {(field.options || []).map((option) => (
                                                <option key={option} value={option}>
                                                    {option}
                                                </option>
                                            ))}
                                        </select>
                                    ) : field.type === "RADIO" ||
                                        field.type === "CHECKBOX" ? (
                                        <div className="mt-3 space-y-3">
                                            {(field.options || []).map((option) => (
                                                <label
                                                    key={option}
                                                    className="flex items-center gap-2 text-sm"
                                                >
                                                    <input
                                                        type={field.type === "RADIO" ? "radio" : "checkbox"}
                                                        name={field.id}
                                                        value={option}
                                                    />
                                                    {option}
                                                </label>
                                            ))}
                                        </div>
                                    ) : (
                                        <input
                                            type={
                                                field.type === "EMAIL"
                                                    ? "email"
                                                    : field.type === "PHONE"
                                                        ? "tel"
                                                        : field.type === "NUMBER"
                                                            ? "number"
                                                            : field.type === "DATE"
                                                                ? "date"
                                                                : "text"
                                            }
                                            placeholder={field.placeholder}
                                            className={inputClass}
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-white p-6 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-lg font-bold">
                                    Registration Questions
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Create the fields participants must complete.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={addField}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                <Plus size={17} />
                                Add Field
                            </button>
                        </div>

                        {fields.length === 0 ? (
                            <div className="rounded-2xl border border-dashed bg-white p-12 text-center">
                                <h3 className="font-semibold">No fields added</h3>
                                <p className="mt-2 text-sm text-gray-500">
                                    Add your first registration question.
                                </p>
                                <button
                                    type="button"
                                    onClick={addField}
                                    className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
                                >
                                    Add First Field
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-5">
                                {fields.map((field, index) => (
                                    <div
                                        key={field.id}
                                        className="rounded-2xl border bg-white p-6"
                                    >
                                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                            <div>
                                                <h3 className="font-bold">
                                                    Field {index + 1}
                                                </h3>
                                                <p className="text-xs text-gray-500">
                                                    {field.type.replace("_", " ")}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => moveField(index, -1)}
                                                    disabled={index === 0}
                                                    className="rounded-lg border p-2 disabled:opacity-30"
                                                    aria-label="Move field up"
                                                >
                                                    <ArrowUp size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => moveField(index, 1)}
                                                    disabled={index === fields.length - 1}
                                                    className="rounded-lg border p-2 disabled:opacity-30"
                                                    aria-label="Move field down"
                                                >
                                                    <ArrowDown size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => removeField(field.id)}
                                                    className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                                                    aria-label="Remove field"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <div>
                                                <label className="text-sm font-medium">
                                                    Field Label *
                                                </label>
                                                <input
                                                    value={field.label}
                                                    onChange={(e) =>
                                                        updateField(field.id, {
                                                            label: e.target.value,
                                                        })
                                                    }
                                                    maxLength={100}
                                                    className={inputClass}
                                                />
                                            </div>

                                            <div>
                                                <label className="text-sm font-medium">
                                                    Field Type
                                                </label>
                                                <select
                                                    value={field.type}
                                                    onChange={(e) =>
                                                        updateField(field.id, {
                                                            type: e.target.value,
                                                            options: [],
                                                        })
                                                    }
                                                    className={inputClass}
                                                >
                                                    {fieldTypes.map((type) => (
                                                        <option key={type} value={type}>
                                                            {type.replace("_", " ")}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="sm:col-span-2">
                                                <label className="text-sm font-medium">
                                                    Placeholder
                                                </label>
                                                <input
                                                    value={field.placeholder || ""}
                                                    onChange={(e) =>
                                                        updateField(field.id, {
                                                            placeholder: e.target.value,
                                                        })
                                                    }
                                                    maxLength={200}
                                                    placeholder="Enter placeholder text..."
                                                    className={inputClass}
                                                />
                                            </div>

                                            {["DROPDOWN", "RADIO", "CHECKBOX"].includes(
                                                field.type
                                            ) && (
                                                    <div className="sm:col-span-2">
                                                        <label className="text-sm font-medium">
                                                            Options (one per line) *
                                                        </label>
                                                        <textarea
                                                            value={(field.options || []).join("\n")}
                                                            onChange={(e) =>
                                                                updateField(field.id, {
                                                                    options: e.target.value
                                                                        .split("\n")
                                                                        .map((option) => option.trim())
                                                                        .filter(Boolean),
                                                                })
                                                            }
                                                            rows={4}
                                                            placeholder={"General Admission\nVIP Admission\nStudent"}
                                                            className={inputClass}
                                                        />
                                                    </div>
                                                )}

                                            <div className="sm:col-span-2">
                                                <label className="flex items-center gap-2 text-sm font-medium">
                                                    <input
                                                        type="checkbox"
                                                        checked={field.required}
                                                        onChange={(e) =>
                                                            updateField(field.id, {
                                                                required: e.target.checked,
                                                            })
                                                        }
                                                        className="h-4 w-4 accent-blue-600"
                                                    />
                                                    Required field
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={addField}
                                className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                            >
                                <Plus size={17} />
                                Add Another Field
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}