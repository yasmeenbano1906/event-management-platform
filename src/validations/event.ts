import { z } from "zod";

export const eventSchema = z
    .object({
        name: z.string().trim().min(3).max(150),
        description: z.string().trim().min(10).max(5000),
        category: z.string().trim().min(2).max(100),

        startDate: z.coerce.date(),
        endDate: z.coerce.date(),

        venue: z.string().trim().max(300).optional(),

        mode: z.enum(["ONLINE", "OFFLINE"]),

        organizerName: z.string().trim().min(2).max(100),
        contactEmail: z.string().trim().email(),
        contactPhone: z.string().trim().min(10).max(15),

        registrationStart: z.coerce.date().optional(),
        registrationEnd: z.coerce.date().optional(),

        capacity: z.number().int().positive().nullable().optional(),
    })
    .refine((data) => data.endDate > data.startDate, {
        message: "End date must be after start date.",
        path: ["endDate"],
    })
    .refine(
        (data) =>
            !data.registrationStart ||
            !data.registrationEnd ||
            data.registrationEnd > data.registrationStart,
        {
            message: "Registration end must be after registration start.",
            path: ["registrationEnd"],
        }
    )
    .refine(
        (data) =>
            data.mode !== "OFFLINE" || Boolean(data.venue?.trim()),
        {
            message: "Venue is required for offline events.",
            path: ["venue"],
        }
    );