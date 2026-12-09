import type { Metadata } from "next";
import {
  ExternalLink,
  LegalHeading,
  LegalPage,
  List,
  MailLink,
  Para,
} from "../../components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Accessibility",
  description:
    "How PayReckon is built to be usable by everyone, how it is checked, what is known not to work, and how to report a problem.",
};

// WCAG 2.2: https://www.w3.org/TR/WCAG22/
export default function AccessibilityPage() {
  return (
    <LegalPage
      eyebrow="Accessibility"
      title="Accessibility statement"
      lede="PayReckon should be usable by everyone, whatever device you use and however you use it."
    >
      <LegalHeading>The standard we aim for</LegalHeading>
      <Para>
        PayReckon aims to meet level AA of the{" "}
        <ExternalLink href="https://www.w3.org/TR/WCAG22/">
          Web Content Accessibility Guidelines (WCAG) 2.2
        </ExternalLink>
        . In practice, that means you should be able to:
      </Para>
      <List>
        <li>use every calculator and form with a keyboard alone, with a visible focus outline showing where you are</li>
        <li>skip straight to the main content from the top of each page</li>
        <li>use the site with a screen reader, with every field labelled and errors announced</li>
        <li>zoom in, or use a screen as narrow as 320 pixels, without the page scrolling sideways</li>
        <li>read every result without relying on colour, because each chart has a legend that states the figures</li>
        <li>use the site with reduced motion, because animations are switched off when your device asks for that</li>
      </List>

      <LegalHeading>How it is checked</LegalHeading>
      <Para>
        Every page has been tested with automated accessibility checks against
        WCAG 2.2 AA, at screen widths from 320 pixels upwards. A colour check
        runs on every change to the site and fails if any text falls below the
        AA contrast ratio against the background it sits on. The feedback form
        has been checked by keyboard, including how it reports errors and
        success. Automated tools cannot find every problem, so if you meet
        one, please tell us.
      </Para>

      <LegalHeading>Known issues</LegalHeading>
      <Para>
        None that we know of. PayReckon has not been audited by a third party.
      </Para>

      <LegalHeading>Reporting a problem</LegalHeading>
      <Para>
        If something on PayReckon is hard to use, or you need what it says in
        another format, email <MailLink />. Say which page and what happened.
        We will reply as soon as we can.
      </Para>
      <Para>This statement was prepared on 9 December 2026.</Para>
    </LegalPage>
  );
}
