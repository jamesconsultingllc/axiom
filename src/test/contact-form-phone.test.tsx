import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/contact-form.functions", () => ({ submitContact: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}));
import { ContactForm } from "@/components/axiom/contact-form";
import { contactFormSchema, initialContactFormValues } from "@/lib/contact-form";

describe("Contact form phone number", () => {
  it("is a labelled, optional telephone field", () => {
    render(<ContactForm siteKey="site-key" />);
    const phone = screen.getByLabelText("Phone (optional)");
    expect(phone).toHaveAttribute("type", "tel");
    expect(phone).toHaveAttribute("autocomplete", "tel");
    expect(contactFormSchema.shape.phone.safeParse(initialContactFormValues.phone).success).toBe(
      true,
    );
  });

  it("explains a number that cannot be dialed", () => {
    const { container } = render(<ContactForm siteKey="site-key" />);
    const phone = screen.getByLabelText("Phone (optional)");
    fireEvent.change(phone, { target: { value: "12345" } });
    fireEvent.submit(container.querySelector("form")!);
    expect(phone).toHaveAccessibleDescription(/valid phone number/);
    expect(phone).toHaveAttribute("aria-invalid", "true");
  });
});
