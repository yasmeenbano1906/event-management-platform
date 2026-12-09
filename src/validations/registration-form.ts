import { z } from "zod";

export const registrationFieldSchema = z.object({
    id: z.string().min(1),
    label: z.string().trim().min(1).max(100),
    type: z.enum([
        "SHORT_TEXT",
        "LONG_TEXT",
        "EMAIL",
        "PHONE",
        "NUMBER",
        "DROPDOWN",
        "RADIO",
        "CHECKBOX",
        "DATE",
    ]),
    placeholder: z.string().max(200).optional(),
    required: z.boolean().default(false),
    options: z.array(z.string().trim().min(1).max(100)).max(50).optional(),
});

export const registrationFormSchema = z.object({
    fields: z.array(registrationFieldSchema).min(1).max(30),
});

export type RegistrationField = z.infer<typeof registrationFieldSchema>;

export type RegistrationFormInput = z.infer<typeof registrationFormSchema>;