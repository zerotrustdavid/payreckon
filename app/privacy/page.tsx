import type { Metadata } from "next";
import { COMPANY, REGISTERED_OFFICE_LINE } from "../../lib/company";
import {
  ExternalLink,
  InternalLink,
  LegalHeading,
  LegalPage,
  List,
  MailLink,
  Para,
  Strong,
} from "../../components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy notice",
  description:
    "What PayReckon collects, why, who else handles it, how long it is kept, your rights and how to complain. The calculators send nothing anywhere.",
};

// UK GDPR Articles 13 and 14 set out what this notice has to say:
// https://www.legislation.gov.uk/eur/2016/679/article/13
// Retention: Article 5(1)(e) keeps data no longer than necessary, and Article
// 13(2)(a) asks for the period itself where one can be given:
// https://www.legislation.gov.uk/eur/2016/679/article/5
// The ICO's guide to the right to be informed:
// https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/
export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Privacy"
      title="Privacy notice"
      lede="PayReckon collects very little. The calculators run entirely in your browser, and the only thing you can send us is a feedback message."
    >
      <LegalHeading>Who we are</LegalHeading>
      <Para>
        PayReckon is run by {COMPANY.legalName}, a company registered in{" "}
        {COMPANY.registeredIn} with company number {COMPANY.number}. Its
        registered office is {REGISTERED_OFFICE_LINE}. In this notice,
        &ldquo;we&rdquo; means that company, which is the controller of the
        personal data described here. For anything about your data, email{" "}
        <MailLink />.
      </Para>

      <LegalHeading>The calculators</LegalHeading>
      <Para>
        Everything you type into a calculator stays on your device. The
        figures are worked out in your browser, and your salary, day rate,
        pension, student loan plan and other inputs are not sent to us or to
        anyone else, and are not stored. They are gone when you leave or
        reload the page.
      </Para>

      <LegalHeading>Feedback messages</LegalHeading>
      <Para>
        The <InternalLink href="/feedback">feedback form</InternalLink> asks
        what your message is about and for the message itself. It does not ask
        for your name, email address or any other contact details, so we
        cannot reply to you. If you write something in the message that
        identifies you, we receive that too, so please leave it out: the
        inputs you used and the figure you expected are enough.
      </Para>
      <Para>
        We use feedback only to find and fix mistakes and to improve PayReckon.
        Our lawful basis is our legitimate interest in keeping the calculators
        accurate and working. We do not use it for marketing, we do not sell
        it, and no decision about you is made by automated means.
      </Para>

      <LegalHeading>Technical data</LegalHeading>
      <Para>
        Like any website, PayReckon receives the technical details of each
        request your browser makes, such as the page requested, the time, your
        browser type and your network (IP) address. Our hosting and network
        providers, listed below, keep these in their logs for a short period
        to run the site, keep it secure and investigate faults.
      </Para>
      <Para>
        Cloudflare also uses its logs to show us overall traffic figures, such
        as how many requests each page receives, which countries and browsers
        they come from, and which network addresses send the most requests. We
        use these figures only to understand how much the site is used and to
        spot abuse. They involve no script on the page and nothing stored on
        your device.
      </Para>
      <Para>
        To stop the feedback form being abused, the site counts how many
        messages each network address sends in a 10 minute window. That count
        is held only in the server&rsquo;s working memory. It is not written to
        storage, and the address is not sent to us.
      </Para>
      <Para>
        Our lawful basis for this technical data is our legitimate interest in
        running a secure and reliable website and understanding how much it is
        used.
      </Para>

      <LegalHeading>Who else handles it</LegalHeading>
      <Para>These services process data for us, on our instructions:</Para>
      <List>
        <li>
          <Strong>Vercel</Strong>, which hosts PayReckon and runs the service
          that sends feedback, and keeps request logs.
        </li>
        <li>
          <Strong>Cloudflare</Strong>, which carries traffic to the site and
          protects it from attacks and automated abuse, and so sees the same
          technical details of each request. The{" "}
          <InternalLink href="/cookies">cookie policy</InternalLink> explains
          the security cookie it may set.
        </li>
        <li>
          <Strong>Resend</Strong>, an email delivery service, which sends each
          feedback message to our mailbox. Resend keeps a record of the emails
          it sends, and that record includes the message.
        </li>
        <li>
          <Strong>Proton</Strong>, which hosts our mailbox, and so holds the
          feedback messages we receive.
        </li>
      </List>
      <Para>
        Some of these providers are based in, or use servers in, countries
        outside the UK. Where personal data leaves the UK, we rely on the
        safeguards UK data protection law recognises, such as the UK&rsquo;s
        adequacy regulations or the international data transfer agreement and
        addendum. We share personal data with anyone else only if the law
        requires it.
      </Para>

      <LegalHeading>How long we keep it</LegalHeading>
      <Para>
        We delete a feedback message once the problem or suggestion it raises
        has been dealt with, and in any case within 12 months of receiving it.
        The copy in Resend&rsquo;s records is deleted automatically after the
        period Resend sets for our account. Request logs are kept by Vercel and
        Cloudflare for the short periods they set, and then deleted.
      </Para>

      <LegalHeading>Your rights</LegalHeading>
      <Para>
        You can ask us for a copy of the personal data we hold about you, and
        ask us to correct it, delete it or restrict how we use it. You can also
        object to how we use it, and ask for a copy in a portable form. To use
        any of these rights, email <MailLink />. Because feedback is
        anonymous, tell us roughly when you sent it and what it said, so we can
        find it. We will reply within one month, and we will not charge you.
      </Para>

      <LegalHeading>Complaints</LegalHeading>
      <Para>
        If you are unhappy with how we have handled your data, please tell us
        first so we can put it right. Email <MailLink />. We will acknowledge
        your complaint within 30 days, look into it, and tell you the outcome.
      </Para>
      <Para>
        You also have the right to complain to the Information
        Commissioner&rsquo;s Office, the UK regulator for data protection, at{" "}
        <ExternalLink href="https://ico.org.uk/make-a-complaint/">
          ico.org.uk
        </ExternalLink>
        .
      </Para>

      <LegalHeading>Changes to this notice</LegalHeading>
      <Para>
        If we change what PayReckon collects or who handles it, we will update
        this notice and the date below before the change goes live.
      </Para>
    </LegalPage>
  );
}
