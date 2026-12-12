"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    CalendarDays,
    Loader2,
    Save,
} from "lucide-react";

export default function CreateEventPage() {
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [bannerFile, setBannerFile] = useState<File | null>(null);
    const [bannerPreview, setBannerPreview] = useState("");

    const [form, setForm] = useState({
        name: "",
        description: "",
        category: "",
        startDate: "",
        endDate: "",
        mode: "OFFLINE",
        venue: "",
        organizerName: "",
        contactEmail: "",
        contactPhone: "",
        capacity: "",
        registrationStart: "",
        registrationEnd: "",
    });
    function handleChange(
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }
    function handleBannerChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(file.type)) {
            setError("Please select a JPG, PNG, or WEBP image.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Banner image must not exceed 5 MB.");
            e.target.value = "";
            return;
        }

        setError("");
        setBannerFile(file);
        setBannerPreview(URL.createObjectURL(file));
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const formData = new FormData();

            formData.append("name", form.name);
            formData.append("description", form.description);
            formData.append("category", form.category);
            formData.append(
                "startDate",
                new Date(form.startDate).toISOString()
            );
            formData.append(
                "endDate",
                new Date(form.endDate).toISOString()
            );
            formData.append("mode", form.mode);
            formData.append("venue", form.venue);
            formData.append("organizerName", form.organizerName);
            formData.append("contactEmail", form.contactEmail);
            formData.append("contactPhone", form.contactPhone);
            formData.append("capacity", form.capacity);

            formData.append(
                "registrationStart",
                form.registrationStart
                    ? new Date(form.registrationStart).toISOString()
                    : ""
            );

            formData.append(
                "registrationEnd",
                form.registrationEnd
                    ? new Date(form.registrationEnd).toISOString()
                    : ""
            );

            if (bannerFile) {
                formData.append("banner", bannerFile);
            }

            const response = await fetch("/api/events", {
                method: "POST",
                body: formData,
            });

            const data = await response.json();

            if (response.status === 401) {
                router.replace("/login");
                return;
            }

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to create event.");
            }

            router.push("/events");
            router.refresh();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }
    const inputClass =
        "mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

    const labelClass = "text-sm font-semibold text-gray-700";
    return (
        <main className="min-h-screen bg-gray-50 px-5 py-8 sm:px-8">
            <div className="mx-auto max-w-4xl">
                <Link
                    href="/events"
                    className="mb-6 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
                >
                    <ArrowLeft size={17} />
                    Back to Events
                </Link>
                <div className="mb-8">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                        <CalendarDays size={24} />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        Create New Event
                    </h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Enter your event details to get started.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-7 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
                >
                    {error && (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <section>
                        <h2 className="mb-5 text-lg font-bold text-gray-900">
                            Basic Information
                        </h2>

                        <div className="space-y-5">
                            <div>
                                <label className={labelClass}>Event Name *</label>
                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                    maxLength={150}
                                    placeholder="e.g. Technology Summit 2027"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Description *</label>
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    required
                                    rows={4}
                                    placeholder="Describe your event..."
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Event Category *</label>
                                <select
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                >
                                    <option value="">Select category</option>
                                    <option value="Technology">Technology</option>
                                    <option value="Education">Education</option>
                                    <option value="Business">Business</option>
                                    <option value="Music">Music</option>
                                    <option value="Sports">Sports</option>
                                    <option value="Workshop">Workshop</option>
                                    <option value="Conference">Conference</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className={labelClass}>Event Banner</label>

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleBannerChange}
                                    className={inputClass}
                                />

                                <p className="mt-2 text-xs text-gray-500">
                                    JPG, PNG, or WEBP. Maximum file size: 5 MB.
                                </p>

                                {bannerPreview && (
                                    <div className="mt-4">
                                        <p className="mb-2 text-sm font-semibold text-gray-700">
                                            Banner Preview
                                        </p>

                                        <img
                                            src={bannerPreview}
                                            alt="Event banner preview"
                                            className="h-48 w-full rounded-xl border border-gray-200 object-cover"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setBannerFile(null);
                                                setBannerPreview("");
                                            }}
                                            className="mt-2 text-sm font-medium text-red-600 hover:text-red-700"
                                        >
                                            Remove Banner
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    <section className="border-t border-gray-100 pt-7">
                        <h2 className="mb-5 text-lg font-bold text-gray-900">
                            Date and Location
                        </h2>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>Start Date & Time *</label>
                                <input
                                    type="datetime-local"
                                    name="startDate"
                                    value={form.startDate}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>End Date & Time *</label>
                                <input
                                    type="datetime-local"
                                    name="endDate"
                                    value={form.endDate}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Event Mode *</label>
                                <select
                                    name="mode"
                                    value={form.mode}
                                    onChange={handleChange}
                                    className={inputClass}
                                >
                                    <option value="OFFLINE">Offline</option>
                                    <option value="ONLINE">Online</option>
                                </select>
                            </div>

                            {form.mode === "OFFLINE" && (
                                <div>
                                    <label className={labelClass}>Venue *</label>
                                    <input
                                        name="venue"
                                        value={form.venue}
                                        onChange={handleChange}
                                        required
                                        placeholder="Event venue"
                                        className={inputClass}
                                    />
                                </div>
                            )}
                        </div>
                    </section>

                    <section className="border-t border-gray-100 pt-7">
                        <h2 className="mb-5 text-lg font-bold text-gray-900">
                            Organizer Details
                        </h2>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>Organizer Name *</label>
                                <input
                                    name="organizerName"
                                    value={form.organizerName}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Contact Email *</label>
                                <input
                                    type="email"
                                    name="contactEmail"
                                    value={form.contactEmail}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Contact Phone *</label>
                                <input
                                    type="tel"
                                    name="contactPhone"
                                    value={form.contactPhone}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Maximum Capacity</label>
                                <input
                                    type="number"
                                    name="capacity"
                                    value={form.capacity}
                                    onChange={handleChange}
                                    min="1"
                                    placeholder="e.g. 200"
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </section>

                    <section className="border-t border-gray-100 pt-7">
                        <h2 className="mb-2 text-lg font-bold text-gray-900">
                            Registration Period
                        </h2>
                        <p className="mb-5 text-sm text-gray-500">
                            Set when participants can register. These dates are optional.
                        </p>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>Registration Opens</label>
                                <input
                                    type="datetime-local"
                                    name="registrationStart"
                                    value={form.registrationStart}
                                    onChange={handleChange}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Registration Closes</label>
                                <input
                                    type="datetime-local"
                                    name="registrationEnd"
                                    value={form.registrationEnd}
                                    onChange={handleChange}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </section>

                    <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
                        <Link
                            href="/events"
                            className="rounded-xl border border-gray-200 px-6 py-3 text-center text-sm font-semibold text-gray-600 hover:bg-gray-50"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? (
                                <Loader2 size={18} className="animate-spin" />
                            ) : (
                                <Save size={18} />
                            )}
                            {loading ? "Creating Event..." : "Create Event"}
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}