import { useEffect, useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { ArrowUpRight, Check, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  contactFormSchema,
  initialContactFormValues,
  TURNSTILE_ACTION,
  TURNSTILE_SITE_KEY,
  type ContactFormValues,
} from '@/lib/contact-form';
import { submitContact } from '@/lib/contact-form.functions';

const TURNSTILE_SCRIPT_ID = 'axiom-turnstile-script';
const TURNSTILE_CALLBACK = '__axiomTurnstileReady';

type TurnstileOptions = {
  sitekey: string;
  action: string;
  theme: 'light';
  callback: (token: string) => void;
  'expired-callback': () => void;
  'error-callback': () => void;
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

type FieldErrors = Partial<Record<keyof ContactFormValues, string>>;

export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(initialContactFormValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [token, setToken] = useState('');
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');
  const [widgetError, setWidgetError] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const submitContactFn = useServerFn(submitContact);

  useEffect(() => {
    let cancelled = false;

    const renderWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile || widgetIdRef.current) return;
      try {
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          action: TURNSTILE_ACTION,
          theme: 'light',
          callback: (nextToken) => {
            setToken(nextToken);
            setWidgetError('');
            setFormError('');
          },
          'expired-callback': () => setToken(''),
          'error-callback': () => {
            setToken('');
            setWidgetError('Security verification could not load. Please refresh and try again.');
          },
        });
      } catch {
        setWidgetError('Security verification could not load. Please refresh and try again.');
      }
    };

    if (window.turnstile) {
      renderWidget();
    } else {
      window[TURNSTILE_CALLBACK] = renderWidget;
      let script = document.getElementById(TURNSTILE_SCRIPT_ID) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = TURNSTILE_SCRIPT_ID;
        script.src = `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=${TURNSTILE_CALLBACK}`;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', renderWidget);
    }

    return () => {
      cancelled = true;
      document.getElementById(TURNSTILE_SCRIPT_ID)?.removeEventListener('load', renderWidget);
      delete window[TURNSTILE_CALLBACK];
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, []);

  function updateField<K extends keyof ContactFormValues>(field: K, value: ContactFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError('');
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = contactFormSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === 'string' && field in initialContactFormValues && !nextErrors[field as keyof ContactFormValues]) {
          nextErrors[field as keyof ContactFormValues] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }
    if (!token) {
      setFormError('Please complete the security verification before sending.');
      return;
    }

    setPending(true);
    setFormError('');
    try {
      const result = await submitContactFn({ data: { ...parsed.data, turnstileToken: token } });
      if (result.ok) {
        setSubmitted(true);
        setValues(initialContactFormValues);
      } else {
        setFormError(result.error);
      }
    } catch {
      setFormError('Your inquiry could not be sent. Please try again or use the email link.');
    } finally {
      if (widgetIdRef.current && window.turnstile) window.turnstile.reset(widgetIdRef.current);
      setToken('');
      setPending(false);
    }
  }

  if (submitted) {
    return (
      <div className="form-success" role="status">
        <Check aria-hidden="true" size={26} />
        <h2>Thank you for reaching out.</h2>
        <p className="prose">Your inquiry has been received. We appreciate your interest in Axiom Development Partners.</p>
        <Button type="button" variant="outline" className="rounded-none mt-6" onClick={() => setSubmitted(false)}>
          Send another inquiry
        </Button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-field">
          <Label htmlFor="contact-name">Name *</Label>
          <Input id="contact-name" name="name" autoComplete="name" maxLength={100} value={values.name} onChange={(event) => updateField('name', event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'contact-name-error' : undefined} />
          {errors.name && <p className="field-error" id="contact-name-error">{errors.name}</p>}
        </div>
        <div className="form-field">
          <Label htmlFor="contact-email">Email *</Label>
          <Input id="contact-email" name="email" type="email" autoComplete="email" maxLength={255} value={values.email} onChange={(event) => updateField('email', event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'contact-email-error' : undefined} />
          {errors.email && <p className="field-error" id="contact-email-error">{errors.email}</p>}
        </div>
        <div className="form-field">
          <Label htmlFor="contact-phone">Phone</Label>
          <Input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} value={values.phone} onChange={(event) => updateField('phone', event.target.value)} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'contact-phone-error' : undefined} />
          {errors.phone && <p className="field-error" id="contact-phone-error">{errors.phone}</p>}
        </div>
        <div className="form-field">
          <Label htmlFor="contact-organization">Organization</Label>
          <Input id="contact-organization" name="organization" autoComplete="organization" maxLength={120} value={values.organization} onChange={(event) => updateField('organization', event.target.value)} aria-invalid={Boolean(errors.organization)} aria-describedby={errors.organization ? 'contact-organization-error' : undefined} />
          {errors.organization && <p className="field-error" id="contact-organization-error">{errors.organization}</p>}
        </div>
        <div className="form-field">
          <Label htmlFor="contact-interest">I’m interested in *</Label>
          <select id="contact-interest" name="interest" className="form-select" value={values.interest} onChange={(event) => updateField('interest', event.target.value as ContactFormValues['interest'])}>
            <option value="property">A property opportunity</option>
            <option value="partnership">A development partnership</option>
            <option value="capital">A capital partnership</option>
            <option value="general">A general inquiry</option>
          </select>
        </div>
        <div className="form-field form-field-full">
          <Label htmlFor="contact-message">How can we help? *</Label>
          <Textarea id="contact-message" name="message" rows={6} maxLength={2000} value={values.message} onChange={(event) => updateField('message', event.target.value)} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'contact-message-error' : 'contact-message-note'} />
          <div className="field-meta" id="contact-message-note"><span>Property location, timing, and your proposed role are helpful.</span><span>{values.message.length} / 2,000</span></div>
          {errors.message && <p className="field-error" id="contact-message-error">{errors.message}</p>}
        </div>
      </div>

      <div className="turnstile-wrap">
        <div ref={containerRef} aria-label="Cloudflare security verification" />
        {widgetError && <p className="field-error" role="alert">{widgetError}</p>}
      </div>

      {formError && <p className="form-error" role="alert">{formError}</p>}

      <div className="form-submit-row">
        <Button type="submit" variant="gold" disabled={pending || !token}>
          {pending ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <ArrowUpRight aria-hidden="true" />}
          {pending ? 'Sending inquiry' : 'Send inquiry'}
        </Button>
        <p>Your information is used only to respond to your inquiry.</p>
      </div>
    </form>
  );
}
