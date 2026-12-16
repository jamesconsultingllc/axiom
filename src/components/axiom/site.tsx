import { Link, useRouterState } from "@tanstack/react-router";
import { useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { approved, contactEmail, contactEmailHref, siteOrigin } from "@/lib/contact";
import { phoneHref } from "@/lib/phone";

const sharePreview = `${siteOrigin}/brand/social-preview.png`;
const pages = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Axiom" },
  { to: "/approach", label: "Our approach" },
  { to: "/opportunities", label: "Opportunities" },
] as const;

/** Title, description and share preview for one page. */
export function pageHead(path: string, title: string, description: string) {
  return {
    meta: [
      { title: `${title} | Axiom Development Partners` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | Axiom Development Partners` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${siteOrigin}${path}` },
      { property: "og:image", content: sharePreview },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Axiom Development Partners" },
      { name: "twitter:image", content: sharePreview },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
/** An approved outside link, or nothing until it is approved. */
function ApprovedLink({ href, children }: { href: string | undefined; children: ReactNode }) {
  if (!href) return null;
  return (
    <a className="text-link" href={href} target="_blank" rel="noreferrer">
      {children} <ArrowUpRight size={15} />
    </a>
  );
}
export function ProfileLink() {
  return <ApprovedLink href={approved.profile}>Company profile</ApprovedLink>;
}
export function LinkedInLink() {
  return <ApprovedLink href={approved.linkedin}>LinkedIn</ApprovedLink>;
}
/** EME Construction's name, linked once its website address is approved. */
export function EmeName() {
  if (!approved.emeWebsite) return <>EME Construction</>;
  return (
    <a className="underline" href={approved.emeWebsite} target="_blank" rel="noreferrer">
      EME Construction
    </a>
  );
}
/**
 * The header, footer and page body shared by every page.
 *
 * @param invitation - Set to false where the closing banner would repeat the page's own action
 */
export function Site({
  children,
  invitation = true,
}: {
  children: ReactNode;
  invitation?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-4"
      >
        Skip to main content
      </a>
      {/* Escape closes the menu from any control inside; the header itself is not a control. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <header
        className="site-header wrap"
        onKeyDown={(event) => {
          if (open && event.key === "Escape") {
            setOpen(false);
            toggle.current?.focus();
          }
        }}
      >
        <Link to="/" aria-label="Axiom Development Partners home">
          <img className="logo" src="/brand/axiom-logo.png" alt="Axiom Development Partners" />
        </Link>
        <Button
          ref={toggle}
          className="mobile-toggle"
          variant="ghost"
          size="icon"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-controls="main-nav"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </Button>
        <nav id="main-nav" aria-label="Main navigation" className={`nav ${open ? "open" : ""}`}>
          {pages.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: true }}
              onClick={() => setOpen(false)}
              className={`nav-link ${path === l.to ? "active" : ""}`}
            >
              {l.label}
            </Link>
          ))}
          <Button asChild variant="outline" className="rounded-none h-11 px-5 text-xs">
            <Link to="/contact" onClick={() => setOpen(false)}>
              Discuss an Opportunity <ArrowUpRight />
            </Link>
          </Button>
        </nav>
      </header>
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      {invitation && (
        <section className="contact-band" aria-labelledby="contact-heading">
          <div className="wrap">
            <div>
              <div className="eyebrow">Built on relationships. Focused on possibilities.</div>
              <h2 id="contact-heading">Great places start with a conversation.</h2>
            </div>
            <Button asChild variant="gold">
              <Link to="/contact">
                Discuss an Opportunity <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </section>
      )}
      <footer className="footer wrap">
        <div>
          <p>Axiom Development Partners, LLC</p>
          <p>Atlanta, Georgia</p>
          <p>© {new Date().getFullYear()}</p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          {pages.map((page) => (
            <Link key={page.to} to={page.to}>
              {page.label}
            </Link>
          ))}
          <Link to="/contact">Let’s connect</Link>
          <Link to="/privacy">Privacy Policy</Link>
        </nav>
        <div className="footer-links">
          <a href={contactEmailHref}>{contactEmail}</a>
          {approved.phone && <a href={phoneHref(approved.phone) ?? undefined}>{approved.phone}</a>}
          {approved.linkedin && (
            <a href={approved.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          )}
          {approved.profile && (
            <a href={approved.profile} target="_blank" rel="noreferrer">
              Company profile
            </a>
          )}
        </div>
      </footer>
    </>
  );
}
export function PageTop({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  return (
    <section className="page-top">
      <div className="wrap fade-in">
        <div className="eyebrow">{label}</div>
        <h1 className="page-title">{title}</h1>
        <p className="prose">{description}</p>
      </div>
    </section>
  );
}
