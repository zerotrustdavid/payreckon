import type { Metadata } from "next";
import {
  COMPANY,
  REGISTERED_OFFICE_LINE,
  SECURITY_ADDRESS,
} from "../../lib/company";
import {
  ExternalLink,
  InternalLink,
  LegalHeading,
  LegalPage,
  MailLink,
  Para,
} from "../../components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms of use",
  description:
    "The terms for using PayReckon: who runs it, what its figures are and are not, the fact that it is free, liability, and the law that applies.",
};

// Liability that cannot be excluded or restricted in a consumer notice:
// Consumer Rights Act 2015, s65 and s62.
// https://www.legislation.gov.uk/ukpga/2015/15/section/65
// https://www.legislation.gov.uk/ukpga/2015/15/section/62
export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Terms"
      title="Terms of use"
      lede="The terms that apply when you use PayReckon. They are short because PayReckon is free, sells nothing and has no accounts."
    >
      <LegalHeading>Who runs PayReckon</LegalHeading>
      <Para>
        PayReckon is run by {COMPANY.legalName}, a private limited company
        registered in {COMPANY.registeredIn} with company number{" "}
        {COMPANY.number}. Its registered office is {REGISTERED_OFFICE_LINE}.
        In these terms, &ldquo;we&rdquo; means that company. You can reach us
        at <MailLink />.
      </Para>

      <LegalHeading>Using the site</LegalHeading>
      <Para>
        By using PayReckon you accept these terms. Please do not use it in a
        way that breaks the law, harms the site or anyone else, or tries to
        reach parts of it you are not meant to reach. If you find a security
        problem, please report it privately to{" "}
        <MailLink address={SECURITY_ADDRESS} />, as the site&rsquo;s{" "}
        <ExternalLink href="/.well-known/security.txt">security.txt</ExternalLink>{" "}
        also says.
      </Para>

      <LegalHeading>What the figures are, and are not</LegalHeading>
      <Para>
        PayReckon&rsquo;s calculators and guides give estimates and general
        information for planning. They are not financial, tax or legal advice,
        and they are not a substitute for advice on your own circumstances.
        Each calculation applies the published UK rates and thresholds for the
        tax year you choose to the inputs you give it, on the assumptions
        listed with each result. Your real position can differ, for example because
        of other income, your tax code, your employer&rsquo;s or
        umbrella&rsquo;s practices, or rules the calculator does not model.
      </Para>
      <Para>
        Always confirm your position with a qualified accountant before you
        act on it, for example before accepting a contract, choosing how to be
        paid, or filing a tax return. PayReckon is not connected to, or
        approved by, HM Revenue and Customs.
      </Para>
      <Para>
        We work to keep the figures correct and the site available, but we do
        not promise that it is always complete, up to date or free of errors,
        or that it will always be online. If a figure looks wrong, please{" "}
        <InternalLink href="/feedback">tell us</InternalLink>.
      </Para>

      <LegalHeading>Price, payments and refunds</LegalHeading>
      <Para>
        PayReckon is free to use. It takes no payments, sells nothing and has
        no subscriptions or accounts, so there is nothing to cancel and no
        refund policy. If that ever changes, the terms of sale will be set out
        before you pay anything.
      </Para>

      <LegalHeading>Liability</LegalHeading>
      <Para>
        As far as the law allows, we are not liable for any loss that comes
        from using PayReckon or relying on its figures or guides. Nothing in
        these terms limits or excludes any liability that cannot lawfully be
        limited or excluded, such as liability for death or personal injury
        caused by negligence, or for fraud. If you are a consumer, these terms
        do not affect your legal rights.
      </Para>

      <LegalHeading>Copyright</LegalHeading>
      <Para>
        PayReckon&rsquo;s text, design, logo and code are protected by
        copyright, and all rights are reserved. You may use the site, and read
        and share links to it, but you may not copy, adapt or reuse its
        content, including to build another calculator or website, without
        written permission. Ask at <MailLink />. The source code is published
        on{" "}
        <ExternalLink href="https://github.com/zerotrustdavid/payreckon">
          GitHub
        </ExternalLink>{" "}
        so that it can be read and checked. Its licence, published with it,
        says what you may and may not do with it. The fonts are used under
        their own open licences.
      </Para>

      <LegalHeading>Other websites</LegalHeading>
      <Para>
        PayReckon links to a few other sites, such as GitHub and the
        Information Commissioner&rsquo;s Office. We do not control those sites
        and are not responsible for what they contain or how they handle your
        data.
      </Para>

      <LegalHeading>Your data</LegalHeading>
      <Para>
        The <InternalLink href="/privacy">privacy notice</InternalLink>{" "}
        explains what we collect and why, and the{" "}
        <InternalLink href="/cookies">cookie policy</InternalLink> explains
        what is stored on your device.
      </Para>

      <LegalHeading>Changes, and the law that applies</LegalHeading>
      <Para>
        We may update these terms. The version on this page, with the date
        below, is the one that applies. These terms are governed by the law of
        England and Wales, and the courts of England and Wales have
        jurisdiction over any dispute about them. If you live in Scotland or
        Northern Ireland, you can also bring proceedings in the courts where
        you live.
      </Para>
    </LegalPage>
  );
}
