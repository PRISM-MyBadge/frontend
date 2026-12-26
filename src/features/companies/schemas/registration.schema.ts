import { z } from "zod";

export const companyRegistrationSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters").max(150),
  email: z.string().trim().email("Enter a valid company email"),
  contact: z.string().trim().min(7, "Enter a valid contact number"),
  website: z.union([
    z.literal(""),
    z.string().url("Enter a complete website URL, including https://"),
  ]),
  slug: z
    .string()
    .trim()
    .min(3, "Use at least 3 characters")
    .max(30, "Use 30 characters or fewer")
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only"),
  ownerName: z.string().trim().min(2, "Enter at least 2 characters"),
  ownerEmail: z.string().trim().email("Enter a valid owner email"),
  ownerPassword: z.string().min(8, "Use at least 8 characters").max(128),
});

export type CompanyRegistrationInput = z.infer<
  typeof companyRegistrationSchema
>;
