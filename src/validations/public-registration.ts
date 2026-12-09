import { z } from "zod";

export const publicRegistrationSchema = z.object({
    ticketCategoryId: z.string().min(1, "Select a ticket category."),
    name: z.string().trim().min(2, "Enter your full name.").max(100),
    email: z.string().trim().email("Enter a valid email.")
        .transform((value) => value.toLowerCase()),
    phone: z.string().trim().max(20).optional(),
    answers: z.record(z.string(), z.unknown()).default({}),
});

export type PublicRegistrationInput = z.infer<
    typeof publicRegistrationSchema
>;