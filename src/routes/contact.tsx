import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Mail, Phone } from "lucide-react";
import { ContactForm } from "@/components/axiom/contact-form";
import { LinkedInLink, PageTop, ProfileLink, Site, pageHead } from "@/components/axiom/site";
import { approved, contactEmail, contactEmailHref } from "@/lib/contact";
import { phoneHref } from "@/lib/phone";
export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead(
      "/contact",
      "Connect with Axiom",
      "Discuss development opportunities and partnerships with Axiom Development Partners in Atlanta, Georgia.",
    ),
  component: Contact,
});
function Contact() {
  return (
    <Site invitation={false}>
      <PageTop
        label="Let’s connect"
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
          <a className="text-link max-w-full break-all" href={contactEmailHref}>
            <Mail size={16} className="shrink-0" />
            {contactEmail}
          </a>
          {approved.phone && (
            <a className="text-link" href={phoneHref(approved.phone) ?? undefined}>
              <Phone size={16} /> {approved.phone}
            </a>
          )}
          <LinkedInLink />
          <ProfileLink />
        </div>
        <div className="contact-panel">
          <h2>
            Bring an opportunity.
            <br />
            Build a relationship.
          </h2>
          <p className="prose">
            If you own a property, see a redevelopment opportunity, or would like to explore a
            strategic partnership with Axiom, we welcome a thoughtful introduction. Share a little
            about your interest, and we can determine whether a conversation makes sense.
          </p>
          <ContactForm />
        </div>
      </section>
    </Site>
  );
}
