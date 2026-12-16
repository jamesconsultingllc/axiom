import { z } from "zod";
import { phoneHref } from "@/lib/phone";

export const TURNSTILE_SITE_KEY = "0x4AAAAAAGyDxi6A03C8pZpD";
export const TURNSTILE_ACTION = "contact";

/** The areas of interest a visitor can choose. */
export const interests = {
  owner: { label: "Property owner", aboutProperty: true },
  broker: { label: "Broker", aboutProperty: true },
  capital: { label: "Capital partner", aboutProperty: false },
  community: { label: "Public/community partner", aboutProperty: false },
  other: { label: "Other", aboutProperty: false },
} as const;

export type Interest = keyof typeof interests;
export const interestKeys = Object.keys(interests) as [Interest, ...Interest[]];

export const MESSAGE_LIMIT = 2000;

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(100, "Name must be 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(255, "Email must be 255 characters or fewer."),
  phone: z
    .string()
    .trim()
    .max(40, "Phone number must be 40 characters or fewer.")
    .refine(
      (phone) => !phone || phoneHref(phone),
      "Please enter a valid phone number with its area code, or leave this blank.",
    ),
  organization: z
    .string()
    .trim()
    .min(1, "Please enter your organization, or “Individual”.")
    .max(120, "Organization must be 120 characters or fewer."),
  interest: z.enum(interestKeys, { error: "Please choose an area of interest." }),
  property: z.string().trim().max(120, "Property or market must be 120 characters or fewer."),
  currentUse: z.string().trim().max(120, "Current use must be 120 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(20, "Please share at least 20 characters so we can understand your inquiry.")
    .max(
      MESSAGE_LIMIT,
      `Message must be ${MESSAGE_LIMIT.toLocaleString("en-US")} characters or fewer.`,
    ),
});

export const contactSubmissionSchema = contactFormSchema.extend({
  turnstileToken: z.string().min(1).max(2048),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

/** The form as typed, before an area of interest is chosen. */
export type ContactFormFields = Omit<ContactFormValues, "interest"> & { interest: Interest | "" };

export const initialContactFormValues: ContactFormFields = {
  name: "",
  email: "",
  phone: "",
  organization: "",
  interest: "",
  property: "",
  currentUse: "",
  message: "",
};
