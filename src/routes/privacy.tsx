import { createFileRoute } from "@tanstack/react-router";
import { PageTop, Site, pageHead } from "@/components/axiom/site";
import { contactEmail, contactEmailHref } from "@/lib/contact";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageHead(
      "/privacy",
      "Privacy Policy",
      "What Axiom Development Partners collects through this website, why, and who handles it.",
    ),
  component: Privacy,
});

function Privacy() {
  return (
    <Site invitation={false}>
      <PageTop
        label="Privacy"
        title="Privacy Policy"
        description="What Axiom Development Partners, LLC collects through this website, why, and who handles it. Last updated December 16, 2026."
      />
      <section className="wrap section privacy">
        <h2>What you send us</h2>
        <p className="prose">
          The contact form asks for your name, email address, organization or affiliation, area of
          interest and message. Phone number, property or market, and current use are optional.
          Please do not include confidential deal documents, financial account details or government
          identification numbers.
        </p>
        <h2>How we use it</h2>
        <p className="prose">
          We use your inquiry to read it, reply to you and consider whether a conversation makes
          sense. We do not sell it or use it for third-party advertising.
        </p>
        <h2>Who handles it</h2>
        <p className="prose">
          Inquiries are stored in a database and may be sent to our email inbox by the service
          providers that run this website. Cloudflare hosts the site, and its Turnstile service
          checks that the form is not being used by automated programs. To do that, Turnstile
          processes technical information such as your IP address and browser details. Fonts are
          loaded from Google, which receives your IP address when your browser requests them.
        </p>
        <h2>Cookies</h2>
        <p className="prose">
          We do not use advertising or analytics cookies. Cloudflare may use cookies that are needed
          for security.
        </p>
        <h2>Your choices</h2>
        <p className="prose">
          To ask what we hold about you, or to have it corrected or deleted, email{" "}
          <a href={contactEmailHref}>{contactEmail}</a>.
        </p>
      </section>
    </Site>
  );
}
