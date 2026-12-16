import { describe, expect, it } from "vitest";
import {
  contactFormSchema,
  interestKeys,
  interests,
  storedMessage,
  contactSubmissionSchema,
  TURNSTILE_ACTION,
} from "@/lib/contact-form";

const validInquiry = {
  name: "Jordan Lee",
  email: "jordan@example.com",
  phone: "(404) 555-0142",
  organization: "Example Properties",
  interest: "owner",
  property: "West End, Atlanta",
  currentUse: "",
  message: "I would like to discuss a Metro Atlanta property opportunity.",
} as const;

describe("Contact inquiry rules", () => {
  it("accepts a complete property inquiry", () => {
    expect(contactFormSchema.parse(validInquiry)).toEqual(validInquiry);
  });

  it("rejects an invalid email address", () => {
    expect(contactFormSchema.safeParse({ ...validInquiry, email: "not-an-email" }).success).toBe(
      false,
    );
  });

  it("rejects messages shorter than 20 characters", () => {
    expect(contactFormSchema.safeParse({ ...validInquiry, message: "Too short" }).success).toBe(
      false,
    );
  });

  it("rejects messages longer than 1,600 characters", () => {
    expect(
      contactFormSchema.safeParse({ ...validInquiry, message: "x".repeat(1601) }).success,
    ).toBe(false);
  });

  it("requires a bounded Turnstile token and uses the contact action", () => {
    expect(contactSubmissionSchema.safeParse({ ...validInquiry, turnstileToken: "" }).success).toBe(
      false,
    );
    expect(
      contactSubmissionSchema.safeParse({ ...validInquiry, turnstileToken: "x".repeat(2049) })
        .success,
    ).toBe(false);
    expect(TURNSTILE_ACTION).toBe("contact");
  });

  it('asks for an affiliation, accepts "Individual" and requires a listed interest', () => {
    expect(contactFormSchema.safeParse({ ...validInquiry, organization: " " }).success).toBe(false);
    expect(
      contactFormSchema.safeParse({ ...validInquiry, organization: "Individual" }).success,
    ).toBe(true);
    expect(contactFormSchema.safeParse({ ...validInquiry, interest: "" }).success).toBe(false);
  });

  it("always stores a category and message the table accepts", () => {
    const long = "x".repeat(120);
    for (const interest of interestKeys) {
      const inquiry = contactFormSchema.parse({
        ...validInquiry,
        interest,
        property: long,
        currentUse: long,
        message: "x".repeat(1600),
      });
      expect(storedMessage(inquiry).length).toBeLessThanOrEqual(2000);
      expect(["property", "partnership", "capital", "general"]).toContain(
        interests[interest].stored,
      );
    }
  });
});
