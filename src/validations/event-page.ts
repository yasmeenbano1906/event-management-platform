import { z } from "zod";

export const pageSectionSchema = z.object({
    id: z.string(),
    type: z.enum([
        "ABOUT",
        "SCHEDULE",
        "SPEAKERS",
        "SPONSORS",
        "VENUE",
        "FAQ",
        "CONTACT",
    ]),
    title: z.string().max(150),
    description: z.string().max(3000).optional(),
    enabled: z.boolean().default(true),
    content: z.record(z.string(), z.unknown()).default({}),
});

export const pageThemeSchema = z.object({
    primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    backgroundColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    textColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    fontFamily: z.enum(["Inter", "Roboto", "Poppins", "Arial"]),
});

export const eventPageSchema = z.object({
    template: z.string().min(1).max(50),
    sections: z.array(pageSectionSchema).max(20),
    theme: pageThemeSchema,
});

export type EventPageInput = z.infer<typeof eventPageSchema>;