import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import {
  contactSubmissionSchema,
  interests,
  storedMessage,
  TURNSTILE_ACTION,
} from "@/lib/contact-form";

const siteverifyResultSchema = z.object({
  success: z.boolean(),
  action: z.string().optional(),
  hostname: z.string().optional(),
});

type SubmitContactResult = { ok: true } | { ok: false; error: string };

function expectedHostnames(): Set<string> {
  return new Set(
    (process.env["TURNSTILE_HOSTNAMES"] ?? "")
      .split(",")
      .map((hostname) => hostname.trim())
      .filter(Boolean),
  );
}

async function verifyTurnstile(
  token: string,
  clientIp: string | undefined,
): Promise<"verified" | "rejected" | "unconfigured"> {
  const secret = process.env["TURNSTILE_SECRET"];
  const hostnames = expectedHostnames();
  if (!secret || hostnames.size === 0) return "unconfigured";

  const body = new URLSearchParams({ secret, response: token });
  if (clientIp) body.set("remoteip", clientIp);

  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(10_000),
      body,
    });
    if (!response.ok) return "rejected";

    const result = siteverifyResultSchema.parse(await response.json());
    return result.success &&
      result.action === TURNSTILE_ACTION &&
      result.hostname &&
      hostnames.has(result.hostname)
      ? "verified"
      : "rejected";
  } catch {
    return "rejected";
  }
}

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((data) => contactSubmissionSchema.parse(data))
  .handler(async ({ data }): Promise<SubmitContactResult> => {
    const forwardedFor = getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim();
    const clientIp = getRequestHeader("cf-connecting-ip") ?? forwardedFor;
    const verification = await verifyTurnstile(data.turnstileToken, clientIp);

    if (verification === "unconfigured") {
      console.error("Contact form Turnstile environment is not configured.");
      return {
        ok: false,
        error: "The secure form is temporarily unavailable. Please use the email link instead.",
      };
    }
    if (verification !== "verified") {
      return {
        ok: false,
        error: "Security verification failed. Please complete the verification and try again.",
      };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_submissions").insert({
      name: data.name,
      email: data.email,
      ...(data.phone ? { phone: data.phone } : {}),
      organization: data.organization,
      interest: interests[data.interest].stored,
      message: storedMessage(data),
    });

    if (error) {
      console.error("Contact submission could not be stored:", error.message);
      return {
        ok: false,
        error: "Your inquiry could not be sent. Please try again or use the email link.",
      };
    }

    const { notifyOwner } = await import("@/lib/email/notify-owner.server");
    await notifyOwner(data);

    return { ok: true };
  });
