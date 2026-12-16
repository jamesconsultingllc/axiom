import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Check, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  contactFormSchema,
  initialContactFormValues,
  TURNSTILE_ACTION,
  interestKeys,
  interests,
  MESSAGE_LIMIT,
  type ContactFormFields,
} from "@/lib/contact-form";
import { submitContact } from "@/lib/contact-form.functions";

const TURNSTILE_SCRIPT_ID = "axiom-turnstile-script";
const TURNSTILE_CALLBACK = "__axiomTurnstileReady";

type TurnstileOptions = {
  sitekey: string;
  action: string;
  theme: "light";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
};

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: TurnstileOptions) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
    [TURNSTILE_CALLBACK]?: () => void;
  }
}

const CHECK_FAILED =
  "The security check could not load. Please refresh the page, or use the email link instead.";
const CHECK_UNFINISHED =
  "The security check is not finished. Please complete it and send again, or use the email link instead.";

type FieldErrors = Partial<Record<keyof ContactFormFields, string>>;

/**
 * The contact form.
 *
 * @param siteKey - Turnstile's public site key; when empty, the form points to the email link
 */
export function ContactForm({ siteKey }: { siteKey: string }) {
  const [values, setValues] = useState<ContactFormFields>(initialContactFormValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [token, setToken] = useState("");
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");
  const [widgetError, setWidgetError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLHeadingElement>(null);
  const wasSubmitted = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const submitContactFn = useServerFn(submitContact);
  const aboutProperty = values.interest !== "" && interests[values.interest].aboutProperty;

  // The form and the thank-you message replace each other, which would drop keyboard focus.
  useEffect(() => {
    if (submitted) thanksRef.current?.focus();
    else if (wasSubmitted.current) {
      formRef.current?.querySelector<HTMLElement>('[name="name"]')?.focus();
    }
    wasSubmitted.current = submitted;
  }, [submitted]);

  useEffect(() => {
    // The thank-you message replaces the form, so each new form needs its own widget.
    if (submitted) return;
    if (!siteKey) {
      setWidgetError(
        "The secure form is temporarily unavailable. Please use the email link instead.",
      );
      return;
    }
    let cancelled = false;

    const renderWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile || widgetIdRef.current) return;
      try {
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          action: TURNSTILE_ACTION,
          theme: "light",
          callback: (nextToken) => {
            setToken(nextToken);
            setWidgetError("");
            // A failed send also restarts the check, so leave any other message on screen.
            setFormError((current) => (current === CHECK_UNFINISHED ? "" : current));
          },
          "expired-callback": () => setToken(""),
          "error-callback": () => {
            setToken("");
            setWidgetError(CHECK_FAILED);
          },
        });
      } catch {
        setWidgetError(CHECK_FAILED);
      }
    };

    const reportBlocked = () => {
      // Remove the failed script so that the next form loads it again.
      document.getElementById(TURNSTILE_SCRIPT_ID)?.remove();
      setWidgetError(CHECK_FAILED);
    };

    if (window.turnstile) {
      renderWidget();
    } else {
      window[TURNSTILE_CALLBACK] = renderWidget;
      let script = document.getElementById(TURNSTILE_SCRIPT_ID) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement("script");
        script.id = TURNSTILE_SCRIPT_ID;
        script.src = `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=${TURNSTILE_CALLBACK}`;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", renderWidget);
      script.addEventListener("error", reportBlocked);
    }

    return () => {
      cancelled = true;
      const script = document.getElementById(TURNSTILE_SCRIPT_ID);
      script?.removeEventListener("load", renderWidget);
      script?.removeEventListener("error", reportBlocked);
      delete window[TURNSTILE_CALLBACK];
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, submitted]);

  function updateField<K extends keyof ContactFormFields>(field: K, value: ContactFormFields[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const parsed = contactFormSchema.safeParse({
      ...values,
      currentUse: aboutProperty ? values.currentUse : "",
    });
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (
          typeof field === "string" &&
          field in initialContactFormValues &&
          !nextErrors[field as keyof ContactFormFields]
        ) {
          nextErrors[field as keyof ContactFormFields] = issue.message;
        }
      }
      setErrors(nextErrors);
      const first = (Object.keys(values) as (keyof ContactFormFields)[]).find(
        (field) => nextErrors[field],
      );
      if (first) event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (!token) {
      setFormError(CHECK_UNFINISHED);
      return;
    }

    setPending(true);
    setFormError("");
    try {
      const result = await submitContactFn({ data: { ...parsed.data, turnstileToken: token } });
      if (result.ok) {
        setSubmitted(true);
        setValues(initialContactFormValues);
      } else {
        setFormError(result.error);
      }
    } catch {
      setFormError("Your inquiry could not be sent. Please try again or use the email link.");
    } finally {
      if (widgetIdRef.current && window.turnstile) window.turnstile.reset(widgetIdRef.current);
      setToken("");
      setPending(false);
    }
  }

  if (submitted) {
    return (
      <div className="form-success" role="status">
        <Check aria-hidden="true" size={26} />
        <h2 ref={thanksRef} tabIndex={-1}>
          Thank you for reaching out.
        </h2>
        <p className="prose">
          Your inquiry has been received. We appreciate your interest in Axiom Development Partners.
        </p>
        <Button
          type="button"
          variant="outline"
          className="rounded-none mt-6"
          onClick={() => setSubmitted(false)}
        >
          Send another inquiry
        </Button>
      </div>
    );
  }

  return (
    <form ref={formRef} className="contact-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-field">
          <Label htmlFor="contact-name">Name *</Label>
          <Input
            id="contact-name"
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
          />

          {errors.name && (
            <p className="field-error" id="contact-name-error">
              {errors.name}
            </p>
          )}
        </div>
        <div className="form-field">
          <Label htmlFor="contact-email">Email *</Label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={255}
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
          />

          {errors.email && (
            <p className="field-error" id="contact-email-error">
              {errors.email}
            </p>
          )}
        </div>
        <div className="form-field">
          <Label htmlFor="contact-organization">Organization / affiliation *</Label>
          <Input
            id="contact-organization"
            name="organization"
            autoComplete="organization"
            required
            maxLength={120}
            value={values.organization}
            onChange={(event) => updateField("organization", event.target.value)}
            aria-invalid={Boolean(errors.organization)}
            aria-describedby={
              errors.organization ? "contact-organization-error" : "contact-organization-note"
            }
          />
          <p className="field-meta" id="contact-organization-note">
            Not with an organization? Enter “Individual”.
          </p>
          {errors.organization && (
            <p className="field-error" id="contact-organization-error">
              {errors.organization}
            </p>
          )}
        </div>
        <div className="form-field">
          <Label htmlFor="contact-interest">Area of interest *</Label>
          <select
            id="contact-interest"
            name="interest"
            className="form-select"
            required
            value={values.interest}
            onChange={(event) =>
              updateField("interest", event.target.value as ContactFormFields["interest"])
            }
            aria-invalid={Boolean(errors.interest)}
            aria-describedby={errors.interest ? "contact-interest-error" : undefined}
          >
            <option value="" disabled>
              Choose one
            </option>
            {interestKeys.map((key) => (
              <option key={key} value={key}>
                {interests[key].label}
              </option>
            ))}
          </select>
          {errors.interest && (
            <p className="field-error" id="contact-interest-error">
              {errors.interest}
            </p>
          )}
        </div>
        <div className="form-field">
          <Label htmlFor="contact-phone">Phone (optional)</Label>
          <Input
            id="contact-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={40}
            value={values.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "contact-phone-error" : undefined}
          />

          {errors.phone && (
            <p className="field-error" id="contact-phone-error">
              {errors.phone}
            </p>
          )}
        </div>
        <div className="form-field">
          <Label htmlFor="contact-property">Property or market (optional)</Label>
          <Input
            id="contact-property"
            name="property"
            maxLength={120}
            value={values.property}
            onChange={(event) => updateField("property", event.target.value)}
            aria-invalid={Boolean(errors.property)}
            aria-describedby={errors.property ? "contact-property-error" : "contact-property-note"}
          />
          <p className="field-meta" id="contact-property-note">
            A city or neighborhood is enough.
          </p>
          {errors.property && (
            <p className="field-error" id="contact-property-error">
              {errors.property}
            </p>
          )}
        </div>
        {aboutProperty && (
          <div className="form-field">
            <Label htmlFor="contact-current-use">Current use (optional)</Label>
            <Input
              id="contact-current-use"
              name="currentUse"
              maxLength={120}
              value={values.currentUse}
              onChange={(event) => updateField("currentUse", event.target.value)}
              aria-invalid={Boolean(errors.currentUse)}
              aria-describedby={errors.currentUse ? "contact-current-use-error" : undefined}
            />

            {errors.currentUse && (
              <p className="field-error" id="contact-current-use-error">
                {errors.currentUse}
              </p>
            )}
          </div>
        )}
        <div className="form-field form-field-full">
          <Label htmlFor="contact-message">Message *</Label>
          <Textarea
            id="contact-message"
            name="message"
            rows={6}
            required
            maxLength={MESSAGE_LIMIT}
            value={values.message}
            onChange={(event) => updateField("message", event.target.value)}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "contact-message-error" : "contact-message-note"}
          />
          <p className="field-meta" id="contact-message-note">
            <span>Please leave out confidential deal details.</span>
            <span>
              {values.message.length.toLocaleString("en-US")} /{" "}
              {MESSAGE_LIMIT.toLocaleString("en-US")}
            </span>
          </p>
          {errors.message && (
            <p className="field-error" id="contact-message-error">
              {errors.message}
            </p>
          )}
        </div>
      </div>

      <div className="turnstile-wrap">
        <div ref={containerRef} role="group" aria-label="Cloudflare security verification" />
        {widgetError && (
          <p className="field-error" role="alert">
            {widgetError}
          </p>
        )}
      </div>

      {formError && (
        <p className="form-error" role="alert">
          {formError}
        </p>
      )}

      <div className="form-submit-row">
        <Button type="submit" variant="gold" aria-disabled={pending}>
          {pending ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <ArrowUpRight aria-hidden="true" />
          )}
          {pending ? "Sending inquiry" : "Send inquiry"}
        </Button>
        <p>
          We use your information only to respond to your inquiry. Read our{" "}
          <Link to="/privacy">Privacy Policy</Link>.
        </p>
      </div>
    </form>
  );
}
