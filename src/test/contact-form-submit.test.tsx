import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { submit } = vi.hoisted(() => ({ submit: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));
vi.mock("@/lib/contact-form.functions", () => ({ submitContact: submit }));
import { ContactForm } from "@/components/axiom/contact-form";

const type = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const send = () => fireEvent.submit(document.querySelector("form")!);
function fill() {
  type(/^Name/, "Jordan Lee");
  type(/^Email/, "jordan@example.com");
  type(/^Organization/, "Individual");
  type(/^Area of interest/, "owner");
  type(/^Current use/, "Vacant retail");
  type(/^Message/, "I would like to discuss a property.");
}

beforeEach(() => {
  window.turnstile = {
    render: (_container, options) => {
      options.callback("token");
      return "widget";
    },
    reset: vi.fn(),
    remove: vi.fn(),
  };
});
afterEach(() => {
  delete window.turnstile;
  submit.mockReset();
});

describe("Sending an inquiry", () => {
  it("shows the security check with the configured site key", () => {
    const widget = vi.spyOn(window.turnstile!, "render");
    render(<ContactForm siteKey="site-key" />);
    expect(widget.mock.calls[0]![1].sitekey).toBe("site-key");
  });

  it("points to the email link when no site key is configured", () => {
    const widget = vi.spyOn(window.turnstile!, "render");
    render(<ContactForm siteKey="" />);
    expect(widget).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("email link");
  });

  it("moves to the first field that needs attention", () => {
    render(<ContactForm siteKey="site-key" />);
    send();
    expect(screen.getByLabelText(/^Name/)).toHaveFocus();
    expect(screen.getByLabelText(/^Area of interest/)).toHaveAccessibleDescription(/choose/i);
    expect(submit).not.toHaveBeenCalled();
  });

  it("offers Potential Capital Partner as an area of interest", () => {
    render(<ContactForm siteKey="site-key" />);
    expect(screen.getByRole("option", { name: "Potential Capital Partner" })).toBeInTheDocument();
  });

  it("asks for current use only when the inquiry is about a property", async () => {
    submit.mockResolvedValue({ ok: true });
    render(<ContactForm siteKey="site-key" />);
    expect(screen.queryByLabelText(/^Current use/)).toBeNull();
    fill();
    type(/^Area of interest/, "capital");
    expect(screen.queryByLabelText(/^Current use/)).toBeNull();
    await act(async () => void send());
    expect(submit.mock.calls[0]![0].data).toMatchObject({ interest: "capital", currentUse: "" });
  });

  it("confirms an inquiry that was received", async () => {
    submit.mockResolvedValue({ ok: true });
    render(<ContactForm siteKey="site-key" />);
    fill();
    await act(async () => void send());
    expect(submit.mock.calls[0]![0].data).toMatchObject({
      organization: "Individual",
      currentUse: "Vacant retail",
      turnstileToken: "token",
    });
    expect(screen.getByRole("status")).toHaveTextContent("Your inquiry has been received");
  });

  it("shows a new security check for another inquiry", async () => {
    submit.mockResolvedValue({ ok: true });
    const widget = vi.spyOn(window.turnstile!, "render");
    render(<ContactForm siteKey="site-key" />);
    fill();
    await act(async () => void send());
    expect(window.turnstile!.remove).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: /another inquiry/i }));
    expect(widget).toHaveBeenCalledTimes(2);
    expect(widget.mock.calls[1]![0]).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /send inquiry/i })).toBeEnabled();
  });

  it("keeps what was typed when sending fails", async () => {
    submit.mockResolvedValue({ ok: false, error: "Please use the email link instead." });
    render(<ContactForm siteKey="site-key" />);
    fill();
    await act(async () => void send());
    expect(screen.getByRole("alert")).toHaveTextContent("email link");
    expect(screen.getByLabelText(/^Name/)).toHaveValue("Jordan Lee");
  });

  it("moves focus to the confirmation, then back to a new form", async () => {
    submit.mockResolvedValue({ ok: true });
    render(<ContactForm siteKey="site-key" />);
    expect(screen.getByLabelText(/^Name/)).not.toHaveFocus();
    fill();
    await act(async () => void send());
    expect(screen.getByRole("heading", { name: /thank you/i })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: /another inquiry/i }));
    expect(screen.getByLabelText(/^Name/)).toHaveFocus();
  });

  it("keeps focus on the button and sends once while an inquiry is on its way", async () => {
    let finish!: (result: { ok: false; error: string }) => void;
    submit.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    render(<ContactForm siteKey="site-key" />);
    fill();
    const button = screen.getByRole("button", { name: /send inquiry/i });
    button.focus();
    await act(async () => void send());
    expect(button).toHaveAttribute("aria-disabled", "true");
    await act(async () => void send());
    expect(submit).toHaveBeenCalledOnce();
    await act(async () => finish({ ok: false, error: "Please try again." }));
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute("aria-disabled", "false");
  });
});

describe("When sending fails and the security check runs again", () => {
  it("keeps the reason on screen after the new check passes", async () => {
    let pass = () => {};
    window.turnstile!.render = (_container, options) => {
      pass = () => options.callback("token");
      pass();
      return "widget";
    };
    window.turnstile!.reset = () => pass();
    submit.mockResolvedValue({ ok: false, error: "Your inquiry could not be sent." });
    render(<ContactForm siteKey="site-key" />);
    fill();
    await act(async () => void send());
    expect(screen.getByRole("alert")).toHaveTextContent("could not be sent");
  });

  it("clears the reminder to finish the check once it is finished", () => {
    let pass = () => {};
    window.turnstile!.render = (_container, options) => {
      pass = () => options.callback("token");
      return "widget";
    };
    render(<ContactForm siteKey="site-key" />);
    fill();
    send();
    expect(screen.getByRole("alert")).toHaveTextContent("not finished");
    act(() => pass());
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("When the security check is blocked", () => {
  beforeEach(() => delete window.turnstile);
  afterEach(() => document.getElementById("axiom-turnstile-script")?.remove());

  it("says so, points to the email link and tries again next time", () => {
    const { unmount } = render(<ContactForm siteKey="site-key" />);
    const script = document.getElementById("axiom-turnstile-script")!;
    fireEvent.error(script);
    expect(screen.getByRole("alert")).toHaveTextContent(/could not load.*email link/);
    unmount();
    render(<ContactForm siteKey="site-key" />);
    expect(document.getElementById("axiom-turnstile-script")).not.toBe(script);
  });

  it("explains why a complete inquiry was not sent", () => {
    render(<ContactForm siteKey="site-key" />);
    fill();
    const button = screen.getByRole("button", { name: /send inquiry/i });
    expect(button).toBeEnabled();
    fireEvent.click(button);
    expect(screen.getByRole("alert")).toHaveTextContent(/security check.*email link/);
    expect(submit).not.toHaveBeenCalled();
  });
});
