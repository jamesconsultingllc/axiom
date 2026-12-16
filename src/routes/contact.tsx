import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Mail } from "lucide-react";
import { Site, PageTop, ProfileLink, pageHead } from "@/components/axiom/site";
import { contactEmail, contactEmailHref } from "@/lib/contact";
export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead(
      "Connect with Axiom",
      "Discuss development opportunities and partnerships with Axiom Development Partners in Atlanta, Georgia. Download our development profile.",
    ),
  component: Contact,
});
function Contact() {
  return (
    <Site>
      <PageTop
        label="04 / Let’s connect"
        title="Let’s find what’s possible."
        description="A property with potential. A partnership with purpose. A conversation about the next chapter."
      />
      <section className="wrap section detail-grid">
        <div>
          <div className="eyebrow">Axiom Development Partners</div>
          <h2 className="detail-title">Daryl James</h2>
          <p className="prose">Founder & Principal</p>
          <p className="prose flex items-center gap-2 mt-5">
            <MapPin size={15} /> Atlanta, Georgia
          </p>
          <ProfileLink />
        </div>
        <div className="contact-panel">
          <h2>
            Bring an opportunity.
            <br />
            Build a relationship.
          </h2>
          <p className="prose">
            We welcome introductions from property owners, public agencies, capital partners, and
            fellow development professionals.
          </p>
          <ul className="detail-list">
            <li>Property location and current use</li>
            <li>Your role and proposed partnership</li>
            <li>Site control, timing, and available information</li>
          </ul>
          <p className="prose">
            Have a property or partnership in mind? Let’s start a conversation.
          </p>
          <a className="text-link max-w-full break-all" href={contactEmailHref}>
            <Mail size={16} className="shrink-0" />
            {contactEmail}
          </a>
        </div>
      </section>
    </Site>
  );
}
