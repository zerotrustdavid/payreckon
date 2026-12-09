import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AccessibilityPage from "../../app/accessibility/page";
import CookiesPage, { metadata as cookiesMetadata } from "../../app/cookies/page";
import PrivacyPage from "../../app/privacy/page";
import sitemap from "../../app/sitemap";
import TermsPage from "../../app/terms/page";
import { COMPANY, CONTACT_ADDRESS, REGISTERED_OFFICE_LINE } from "../../lib/company";
import { FeedbackForm } from "../feedback/FeedbackForm";
import { Footer } from "../layout/Footer";
import { TextareaField } from "../ui/TextareaField";

const LEGAL_PATHS = ["/privacy", "/cookies", "/terms", "/accessibility"];

/**
 * The visible text of rendered markup, for wording checks. Parsed by the DOM
 * rather than stripped with a pattern, with curly quotes made straight.
 */
function text(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent ?? "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ");
}

describe("company details", () => {
  // The values David supplied on 9 December 2026, which match the
  // registered office the Invision Solutions site already publishes.
  it("holds the statutory details exactly", () => {
    expect(COMPANY.legalName).toBe("Invision Solutions Ltd");
    expect(COMPANY.number).toBe("16056944");
    expect(COMPANY.registeredIn).toBe("England and Wales");
    expect(REGISTERED_OFFICE_LINE).toBe(
      "The Filaments, Gore Street, Salford, M3 5FP, England",
    );
  });
});

describe("footer", () => {
  const html = renderToStaticMarkup(<Footer />);
  const body = text(html);

  it("shows the statutory company details and a contact email on every page", () => {
    expect(body).toContain(
      `PayReckon is run by Invision Solutions Ltd, registered in England and Wales, company number 16056944. Registered office: The Filaments, Gore Street, Salford, M3 5FP, England.`,
    );
    expect(html).toContain(`href="mailto:${CONTACT_ADDRESS}"`);
  });

  it("links to every legal page", () => {
    for (const path of LEGAL_PATHS) expect(html).toContain(`href="${path}"`);
  });

  it("keeps the disclaimer intact", () => {
    expect(body).toContain(
      "PayReckon provides estimates for planning purposes only and is not financial, tax or legal advice.",
    );
  });
});

describe("legal pages", () => {
  const privacy = text(renderToStaticMarkup(<PrivacyPage />));
  const cookies = text(renderToStaticMarkup(<CookiesPage />));
  const terms = text(renderToStaticMarkup(<TermsPage />));
  const accessibility = text(renderToStaticMarkup(<AccessibilityPage />));

  it("names the controller and how to reach it", () => {
    for (const page of [privacy, terms]) {
      expect(page).toContain("Invision Solutions Ltd");
      expect(page).toContain("company number 16056944");
      expect(page).toContain(REGISTERED_OFFICE_LINE);
      expect(page).toContain(CONTACT_ADDRESS);
    }
  });

  it("names every processor the build uses", () => {
    for (const processor of ["Vercel", "Cloudflare", "Resend", "Proton"]) {
      expect(privacy).toContain(processor);
    }
  });

  it("states the lawful basis, retention, rights and the ICO", () => {
    expect(privacy).toContain("legitimate interest");
    expect(privacy).toContain("How long we keep it");
    expect(privacy).toContain("in any case within 12 months of receiving it");
    expect(privacy).toContain("Information Commissioner's Office");
    expect(privacy).toContain("acknowledge your complaint within 30 days");
  });

  it("names the Cloudflare cookies and explains why there is no banner", () => {
    expect(cookies).toContain("__cf_bm");
    expect(cookies).toContain("cf_clearance");
    expect(cookies).toContain("Network Error Logging");
    expect(cookies).toContain("does not show a cookie banner");
  });

  it("says Cloudflare's traffic figures come from its request logs", () => {
    // Cloudflare's dashboard shows traffic totals, countries, browsers and the
    // busiest network addresses, worked out from its own request logs. The
    // pages must not claim there is no analytics of any kind.
    expect(String(cookiesMetadata.description)).toContain(
      "runs no analytics scripts or tracking",
    );
    expect(String(cookiesMetadata.description)).not.toContain(
      "runs no analytics or tracking",
    );
    expect(cookies).toContain(
      "worked out from its own request logs, so they need nothing stored on your device",
    );
    expect(privacy).toContain("Cloudflare also uses its logs to show us overall traffic figures");
    expect(privacy).toContain("understanding how much it is used");
  });

  it("says the site is free, takes no payments and has no refund policy", () => {
    expect(terms).toContain("PayReckon is free to use. It takes no payments");
    expect(terms).toContain("no refund policy");
    expect(terms).toContain("not financial, tax or legal advice");
  });

  it("states the accessibility target and how to report a problem", () => {
    expect(accessibility).toContain("WCAG) 2.2");
    expect(accessibility).toContain(CONTACT_ADDRESS);
  });

  it("are listed in the sitemap", () => {
    const urls = sitemap().map((entry) => entry.url);
    for (const path of LEGAL_PATHS) {
      expect(urls).toContain(`https://www.payreckon.co.uk${path}`);
    }
  });
});

describe("feedback form", () => {
  const html = renderToStaticMarkup(<FeedbackForm />);

  it("gives privacy information at the point of collection", () => {
    expect(text(html)).toContain("Please leave out your name and anything else that identifies you.");
    expect(html).toContain('href="/privacy"');
  });

  it("has no consent tick box, because the lawful basis is not consent", () => {
    expect(html).not.toContain('type="checkbox"');
  });

  it("collects no name, email or phone number", () => {
    expect(html).not.toMatch(/type="(email|tel)"/);
    expect(html).not.toMatch(/autoComplete="(name|email|tel)"/i);
  });

  it("ties the message hint to the field for screen readers", () => {
    expect(html).toMatch(/<p id="feedback-message-hint"[^>]*>If a figure looks wrong/);
    expect(html).toMatch(/<textarea[^>]*aria-describedby="feedback-message-hint"/);
  });
});

describe("field descriptions", () => {
  it("lists both the hint and the error when a field is invalid", () => {
    const html = renderToStaticMarkup(
      <TextareaField
        id="t"
        label="Label"
        hint="Hint"
        value=""
        onChange={() => {}}
        invalid
        errorId="t-error"
      />,
    );
    expect(html).toContain('aria-describedby="t-hint t-error"');
  });

  it("sets no aria-describedby when there is nothing to describe", () => {
    const html = renderToStaticMarkup(
      <TextareaField id="t" label="Label" value="" onChange={() => {}} />,
    );
    expect(html).not.toContain("aria-describedby");
  });
});
