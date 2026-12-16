import { Link, useRouterState } from "@tanstack/react-router";
import { useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/axiom-logo.png.asset.json";
import profile from "@/assets/axiom-development-profile.pdf.asset.json";

export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | Axiom Development Partners` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | Axiom Development Partners` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
export function ProfileLink() {
  return (
    <a className="text-link" href={profile.url} target="_blank" rel="noreferrer">
      Company profile <ArrowUpRight size={15} />
    </a>
  );
}
export function Site({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const links = [
    { to: "/", label: "Home" },
    { to: "/about", label: "About Axiom" },
    { to: "/approach", label: "Our approach" },
    { to: "/opportunities", label: "Opportunities" },
  ] as const;
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-4"
      >
        Skip to main content
      </a>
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
          <img className="logo" src={logo.url} alt="Axiom Development Partners" />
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
          {links.map((l) => (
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
          <Button asChild variant="outline" className="rounded-none h-10 px-5 text-xs">
            <Link to="/contact" onClick={() => setOpen(false)}>
              Let’s connect <ArrowUpRight />
            </Link>
          </Button>
        </nav>
      </header>
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <section className="contact-band" aria-labelledby="contact-heading">
        <div className="wrap">
          <div>
            <div className="eyebrow">Built on relationships. Focused on possibilities.</div>
            <h2 id="contact-heading">Great places start with a conversation.</h2>
          </div>
          <Button asChild variant="gold">
            <Link to="/contact">
              Explore a partnership <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </section>
      <footer className="footer wrap">
        <span>© {new Date().getFullYear()} Axiom Development Partners, LLC</span>
        <div className="footer-links items-center">
          <span>Atlanta, Georgia</span>
          <a
            className="inline-flex min-h-11 min-w-11 items-center"
            href={profile.url}
            target="_blank"
            rel="noreferrer"
          >
            Company profile ↗
          </a>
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
