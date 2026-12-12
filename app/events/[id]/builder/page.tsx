"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
    ArrowLeft,
    ArrowDown,
    ArrowUp,
    Eye,
    Loader2,
    Save,
    Palette,
} from "lucide-react";

type Section = {
    id: string;
    type: string;
    title: string;
    description?: string;
    enabled: boolean;
    content: Record<string, unknown>;
};

type Theme = {
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily: "Inter" | "Roboto" | "Poppins" | "Arial";
};

const defaultTheme: Theme = {
    primaryColor: "#2563EB",
    secondaryColor: "#111827",
    backgroundColor: "#FFFFFF",
    textColor: "#374151",
    fontFamily: "Inter",
};

export default function LandingPageBuilder() {
    const params = useParams();
    const router = useRouter();
    const eventId = params.id as string;

    const [sections, setSections] = useState<Section[]>([]);
    const [theme, setTheme] = useState<Theme>(defaultTheme);
    const [template, setTemplate] = useState("default");
    const [eventName, setEventName] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [preview, setPreview] = useState(false);

    useEffect(() => {
        async function loadBuilder() {
            try {
                const [pageResponse, eventResponse] = await Promise.all([
                    fetch(`/api/events/${eventId}/page`),
                    fetch(`/api/events/${eventId}`),
                ]);

                if (pageResponse.status === 401 || eventResponse.status === 401) {
                    router.replace("/login");
                    return;
                }

                const pageData = await pageResponse.json();
                const eventData = await eventResponse.json();

                if (!pageResponse.ok || !pageData.success) {
                    throw new Error(pageData.message || "Unable to load page builder.");
                }

                if (!eventResponse.ok || !eventData.success) {
                    throw new Error(eventData.message || "Unable to load event.");
                }

                setSections(pageData.page.sections);
                setTheme(pageData.page.theme);
                setTemplate(pageData.page.template);
                setEventName(eventData.event.name);
            } catch (err) {
                setError(
                    err instanceof Error ? err.message : "Something went wrong."
                );
            } finally {
                setLoading(false);
            }
        }

        loadBuilder();
    }, [eventId, router]);

    function updateSection(
        id: string,
        changes: Partial<Section>
    ) {
        setSections((current) =>
            current.map((section) =>
                section.id === id ? { ...section, ...changes } : section
            )
        );
    }

    function moveSection(index: number, direction: number) {
        const targetIndex = index + direction;

        if (targetIndex < 0 || targetIndex >= sections.length) return;

        const updated = [...sections];
        [updated[index], updated[targetIndex]] = [
            updated[targetIndex],
            updated[index],
        ];

        setSections(updated);
    }

    function addSection(type: string) {
        const section: Section = {
            id: crypto.randomUUID(),
            type,
            title: type.charAt(0) + type.slice(1).toLowerCase(),
            description: "",
            enabled: true,
            content: {},
        };

        setSections((current) => [...current, section]);
    }

    function removeSection(id: string) {
        setSections((current) =>
            current.filter((section) => section.id !== id)
        );
    }

    async function saveChanges() {
        setSaving(true);
        setError("");
        setMessage("");

        try {
            const response = await fetch(`/api/events/${eventId}/page`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    template,
                    sections,
                    theme,
                }),
            });

            if (response.status === 401) {
                router.replace("/login");
                return;
            }

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to save changes.");
            }

            setMessage("Landing page saved successfully.");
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

    if (error && sections.length === 0) {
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
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link
                            href={`/events/${eventId}`}
                            className="mb-1 inline-flex items-center gap-2 text-xs text-gray-500 hover:text-blue-600"
                        >
                            <ArrowLeft size={14} />
                            Back to Event
                        </Link>
                        <h1 className="text-xl font-bold">Landing Page Builder</h1>
                        <p className="text-sm text-gray-500">{eventName}</p>
                    </div>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => setPreview(!preview)}
                            className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold hover:bg-gray-50"
                        >
                            <Eye size={17} />
                            {preview ? "Edit Page" : "Preview"}
                        </button>

                        <button
                            type="button"
                            onClick={saveChanges}
                            disabled={saving}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                            {saving ? (
                                <Loader2 size={17} className="animate-spin" />
                            ) : (
                                <Save size={17} />
                            )}
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-7xl px-5 py-8">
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
                    <div
                        className="mx-auto max-w-4xl overflow-hidden rounded-2xl border bg-white shadow-sm"
                        style={{
                            backgroundColor: theme.backgroundColor,
                            color: theme.textColor,
                            fontFamily: theme.fontFamily,
                        }}
                    >
                        <div
                            className="px-8 py-20 text-center text-white"
                            style={{ backgroundColor: theme.primaryColor }}
                        >
                            <p className="mb-3 text-sm uppercase tracking-widest">
                                Event
                            </p>
                            <h2 className="text-4xl font-bold">{eventName}</h2>
                            <p className="mt-4">
                                Your event landing page preview
                            </p>
                        </div>

                        <div className="space-y-8 p-8">
                            {sections
                                .filter((section) => section.enabled)
                                .map((section) => (
                                    <section
                                        key={section.id}
                                        className="rounded-xl border p-6"
                                    >
                                        <h3
                                            className="mb-3 text-2xl font-bold"
                                            style={{ color: theme.secondaryColor }}
                                        >
                                            {section.title}
                                        </h3>
                                        <p className="whitespace-pre-wrap leading-7">
                                            {section.description ||
                                                "Add content for this section using the editor."}
                                        </p>
                                    </section>
                                ))}
                        </div>
                    </div>
                ) : (
                    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
                        <div className="space-y-6">
                            <section className="rounded-2xl border bg-white p-6">
                                <h2 className="mb-5 text-lg font-bold">
                                    Page Template
                                </h2>

                                <label className="text-sm font-medium">
                                    Choose Template
                                </label>

                                <select
                                    value={template}
                                    onChange={(e) => setTemplate(e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="default">Default Event Template</option>
                                </select>

                                <p className="mt-2 text-xs text-gray-500">
                                    More templates can be added later.
                                </p>
                            </section>

                            <section className="rounded-2xl border bg-white p-6">
                                <h2 className="mb-5 text-lg font-bold">
                                    Page Sections
                                </h2>

                                <div className="flex flex-wrap gap-2">
                                    {[
                                        "ABOUT",
                                        "SCHEDULE",
                                        "SPEAKERS",
                                        "SPONSORS",
                                        "VENUE",
                                        "FAQ",
                                        "CONTACT",
                                    ]
                                        .filter((type) => !sections.some((section) => section.type === type))
                                        .map((type) => (
                                            <button
                                                key={type}
                                                type="button"
                                                onClick={() => addSection(type)}
                                                className="rounded-lg border border-blue-200 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50"
                                            >
                                                + {type}
                                            </button>
                                        ))}
                                </div>
                                <div className="space-y-5">
                                    {sections.map((section, index) => (
                                        <div
                                            key={section.id}
                                            className="rounded-xl border border-gray-200 p-5"
                                        >
                                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                                <div>
                                                    <h3 className="font-semibold">
                                                        {section.type}
                                                    </h3>
                                                    <p className="text-xs text-gray-500">
                                                        Section {index + 1}
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => moveSection(index, -1)}
                                                        disabled={index === 0}
                                                        className="rounded-lg border p-2 disabled:opacity-30"
                                                        aria-label="Move section up"
                                                    >
                                                        <ArrowUp size={16} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => moveSection(index, 1)}
                                                        disabled={index === sections.length - 1}
                                                        className="rounded-lg border p-2 disabled:opacity-30"
                                                        aria-label="Move section down"
                                                    >
                                                        <ArrowDown size={16} />
                                                    </button>

                                                    <label className="flex items-center gap-2 text-sm">
                                                        <input
                                                            type="checkbox"
                                                            checked={section.enabled}
                                                            onChange={(e) =>
                                                                updateSection(section.id, {
                                                                    enabled: e.target.checked,
                                                                })
                                                            }
                                                            className="h-4 w-4 accent-blue-600"
                                                        />
                                                        Visible
                                                    </label>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeSection(section.id)}
                                                        className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600 hover:bg-red-50"
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                <div>
                                                    <label className="text-sm font-medium">
                                                        Section Heading
                                                    </label>
                                                    <input
                                                        value={section.title}
                                                        onChange={(e) =>
                                                            updateSection(section.id, {
                                                                title: e.target.value,
                                                            })
                                                        }
                                                        maxLength={150}
                                                        className={inputClass}
                                                    />
                                                </div>

                                                <div>
                                                    <label className="text-sm font-medium">
                                                        Section Description
                                                    </label>
                                                    <textarea
                                                        value={section.description || ""}
                                                        onChange={(e) =>
                                                            updateSection(section.id, {
                                                                description: e.target.value,
                                                            })
                                                        }
                                                        rows={3}
                                                        maxLength={3000}
                                                        placeholder="Write section content..."
                                                        className={inputClass}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>

                        <aside className="h-fit rounded-2xl border bg-white p-6 lg:sticky lg:top-28">
                            <div className="mb-5 flex items-center gap-2">
                                <Palette size={19} className="text-blue-600" />
                                <h2 className="text-lg font-bold">Page Appearance</h2>
                            </div>

                            {(
                                [
                                    ["primaryColor", "Primary Color"],
                                    ["secondaryColor", "Secondary Color"],
                                    ["backgroundColor", "Background Color"],
                                    ["textColor", "Text Color"],
                                ] as const
                            ).map(([key, label]) => (
                                <div key={key} className="mb-5">
                                    <label className="text-sm font-medium">{label}</label>
                                    <div className="mt-2 flex items-center gap-3">
                                        <input
                                            type="color"
                                            value={theme[key]}
                                            onChange={(e) =>
                                                setTheme({ ...theme, [key]: e.target.value })
                                            }
                                            className="h-10 w-12 cursor-pointer rounded border"
                                        />
                                        <span className="text-sm text-gray-500">
                                            {theme[key]}
                                        </span>
                                    </div>
                                </div>
                            ))}

                            <div>
                                <label className="text-sm font-medium">Font Family</label>
                                <select
                                    value={theme.fontFamily}
                                    onChange={(e) =>
                                        setTheme({
                                            ...theme,
                                            fontFamily: e.target.value as Theme["fontFamily"],
                                        })
                                    }
                                    className={inputClass}
                                >
                                    <option value="Inter">Inter</option>
                                    <option value="Roboto">Roboto</option>
                                    <option value="Poppins">Poppins</option>
                                    <option value="Arial">Arial</option>
                                </select>
                            </div>

                            <div
                                className="mt-6 rounded-xl p-5"
                                style={{
                                    backgroundColor: theme.primaryColor,
                                    color: "#FFFFFF",
                                    fontFamily: theme.fontFamily,
                                }}
                            >
                                <p className="text-xs uppercase tracking-wider">
                                    Live Theme Sample
                                </p>
                                <h3 className="mt-2 text-xl font-bold">
                                    Your Event Title
                                </h3>
                                <p className="mt-2 text-sm opacity-90">
                                    Preview your selected colors and typography.
                                </p>
                            </div>
                        </aside>
                    </div>
                )}
            </div>
        </main>
    );
}