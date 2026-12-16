import { z } from "zod";
import { phoneHref } from "@/lib/phone";

export const TURNSTILE_SITE_KEY = "0x4AAAAAAGyDxi6A03C8pZpD";
export const TURNSTILE_ACTION = "contact";

/**
 * The areas of interest a visitor can choose.
 *
 * `stored` is the nearest category the `contact_submissions` table accepts. The exact choice is
 * kept at the top of the stored message.
 */
export const interests = {
  owner: { label: "Property owner", stored: "property", aboutProperty: true },
  broker: { label: "Broker", stored: "property", aboutProperty: true },
  capital: { label: "Capital partner", stored: "capital", aboutProperty: false },
  community: { label: "Public/community partner", stored: "partnership", aboutProperty: false },
  other: { label: "Other", stored: "general", aboutProperty: false },
} as const;

export type Interest = keyof typeof interests;
export const interestKeys = Object.keys(interests) as [Interest, ...Interest[]];

// The table limits a stored message to 2,000 characters, including the lines storedMessage adds.
export const MESSAGE_LIMIT = 1600;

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

/**
 * The message as stored, led by the details the table has no columns for.
 *
 * @param inquiry - The validated form values
 * @returns Text that fits the table's 2,000-character limit
 */
export function storedMessage(inquiry: ContactFormValues): string {
  return [
    `Area of interest: ${interests[inquiry.interest].label}`,
    ...(inquiry.property ? [`Property or market: ${inquiry.property}`] : []),
    ...(inquiry.currentUse ? [`Current use: ${inquiry.currentUse}`] : []),
    "",
    inquiry.message,
  ].join("\n");
}
