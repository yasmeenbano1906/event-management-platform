import { z } from "zod";

export const signupSchema = z.object({
    name: z.string().trim().min(2, "Organization name is required").max(100),
    email: z.string().trim().email("Enter a valid email").transform((value) => value.toLowerCase()),
    phone: z.string().trim().min(10, "Enter a valid phone number").max(15),
    password: z.string().min(8, "Password must contain at least 8 characters"),
    description: z.string().trim().max(500).optional(),
});
export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .email("Enter a valid email")
        .transform((value) => value.toLowerCase()),
    password: z
        .string()
        .min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;