import type { Metadata } from "next";
import {
  Code,
  InternalLink,
  LegalHeading,
  LegalPage,
  MailLink,
  Para,
} from "../../components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Cookie policy",
  description:
    "PayReckon sets no cookies of its own and runs no analytics scripts or tracking. The only cookie involved is a security cookie Cloudflare may set.",
};

// The Privacy and Electronic Communications Regulations 2003, reg 6 and
// Schedule A1 para 4: storage that is strictly necessary for a service the
// user asked for, including for security and to detect technical faults, needs
// no consent.
// https://www.legislation.gov.uk/uksi/2003/2426/regulation/6
// https://www.legislation.gov.uk/uksi/2003/2426/schedule/A1
export default function CookiesPage() {
  return (
    <LegalPage
      eyebrow="Cookies"
      title="Cookie policy"
      lede="Short, because there is very little to say: PayReckon sets no cookies of its own, and nothing on it tracks you."
    >
      <LegalHeading>What PayReckon stores on your device</LegalHeading>
      <Para>
        Nothing. PayReckon sets no cookies of its own and uses no local
        storage, session storage or tracking pixels. The calculators keep your
        inputs only while the page is open. The site runs no analytics,
        advertising or social media scripts, and embeds no videos, maps or
        other content from third parties. Its fonts and images are served from
        the site itself. Sending feedback stores nothing on your device.
      </Para>

      <LegalHeading>Cloudflare&rsquo;s security cookie</LegalHeading>
      <Para>
        Traffic to PayReckon passes through Cloudflare, which protects the
        site from attacks and automated abuse. To do that, Cloudflare may set
        a cookie such as <Code>__cf_bm</Code> or <Code>cf_clearance</Code>,
        which helps it tell people from bots. These cookies are strictly
        necessary to keep the site secure. They are not used to track you or
        to advertise to you, and they are short-lived.
      </Para>
      <Para>
        Cloudflare also asks your browser to report failed connections to it,
        so that network faults can be found and fixed. This is called Network
        Error Logging. The report contains technical details of the failed
        request, not anything you typed.
      </Para>
      <Para>
        Cloudflare also shows us overall traffic figures for the site, such as
        how many requests each page receives. These are worked out from its own
        request logs, so they need nothing stored on your device. The{" "}
        <InternalLink href="/privacy">privacy notice</InternalLink> explains
        them.
      </Para>
      <Para>
        UK law does not require consent for storage that is strictly
        necessary for security or for detecting technical faults, which is why
        PayReckon does not show a cookie banner.
      </Para>

      <LegalHeading>Controlling cookies</LegalHeading>
      <Para>
        You can block or delete cookies in your browser&rsquo;s settings.
        PayReckon works without them, although Cloudflare may then ask you to
        confirm you are not a bot.
      </Para>

      <LegalHeading>If this changes</LegalHeading>
      <Para>
        If we ever add anything that stores information on your device and is
        not strictly necessary, such as analytics, we will update this page
        first and ask for your consent wherever the law requires it.
      </Para>

      <LegalHeading>Questions</LegalHeading>
      <Para>
        Email <MailLink />. The{" "}
        <InternalLink href="/privacy">privacy notice</InternalLink> covers
        everything else about your data.
      </Para>
    </LegalPage>
  );
}
