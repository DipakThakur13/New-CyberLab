import { Link } from "react-router";
import { Container, PageHero, Section } from "../components/ui/Layout.jsx";
import { SITE } from "../config/site.js";
import { Seo } from "../lib/head.jsx";

const UPDATED = "29 December 2026";

function LegalPage({ title, lead, children }) {
  return (
    <>
      <PageHero eyebrow="Legal" title={title} lead={lead} />
      <Section>
        <Container size="narrow">
          <div className="prose prose-lg max-w-none prose-slate dark:prose-invert prose-headings:font-display prose-headings:tracking-tight prose-a:text-brand-700 dark:prose-a:text-brand-300">
            <p className="text-sm text-ink-500 dark:text-ink-400">Last updated: {UPDATED}</p>
            {children}
          </div>
        </Container>
      </Section>
    </>
  );
}

const Email = () => <a href={`mailto:${SITE.email}`}>{SITE.email}</a>;

export function Privacy() {
  return (
    <LegalPage
      title="Privacy notice"
      lead="We ask you to protect other people’s data, so here is exactly how we treat yours. This notice is written to meet the notice requirements of India’s DPDP Act."
    >
      <Seo title="Privacy notice" description="What personal data CyberLab collects through this website, why, how long we keep it, and how to exercise your rights under India's DPDP Act." />

      <h2>Who we are</h2>
      <p>
        {SITE.name} is a {SITE.parent.name} initiative. For this website we are the Data Fiduciary. You can reach us about anything in this
        notice at <Email />.
      </p>

      <h2>What we collect, and why</h2>
      <table>
        <thead>
          <tr><th>When</th><th>What</th><th>Why</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>You send an enquiry, request a fix quote or audit, join a waitlist or apply as a partner</td>
            <td>
              The details you type: name and email, and optionally business name, website, team size and your message. A phone number is
              optional on most forms; the form that opens after a website check asks for one, so that we can call you about the quote.
            </td>
            <td>To reply to you and provide what you asked for. We rely on your consent, which you give by ticking the box on the form.</td>
          </tr>
          <tr>
            <td>You use the website security check, the DPDP website check or the combined check</td>
            <td>The domain name you enter</td>
            <td>
              To run the check and show you the result. Our server reads the domain’s public DNS records and opens its home page (and, for
              the DPDP check, its privacy notice) once, as any visitor could. The result is not saved unless you choose to send it with an
              enquiry form. It may be held in a short-lived cache for a few minutes so that a repeat check is fast.
            </td>
          </tr>
          <tr>
            <td>
              You use the DPDP readiness self-check, privacy notice builder, breach response planner, vendor contract checklist, link checker
              or password strength checker
            </td>
            <td>Nothing</td>
            <td>
              These tools run entirely in your browser. What you type, including any password or link you test, never leaves your device.
              If you choose to submit an enquiry from a tool result, the summary shown on screen (score or grade and top issue titles, not
              individual quiz answers) is included with your request.
            </td>
          </tr>
          <tr>
            <td>You browse the site</td>
            <td>Standard server logs kept by our hosting provider (IP address, time, page requested)</td>
            <td>Security and troubleshooting. We do not use them to build a profile of you.</td>
          </tr>
        </tbody>
      </table>

      <h2>What we do not do</h2>
      <ul>
        <li>No advertising or analytics trackers, and no tracking cookies.</li>
        <li>No selling, renting or trading of your details.</li>
        <li>No marketing emails unless you asked for them.</li>
      </ul>
      <p>
        Browser storage is used only for your light or dark theme choice, temporary progress while you complete the DPDP readiness self-check
        in the current tab, and — only if you click “Save baseline” — a local scan snapshot on your own device for before-and-after
        comparison. Fonts and scripts are served from our own domain, so visiting this site does not send your IP address to third-party
        font or script networks.
      </p>

      <h2>Who else handles the data</h2>
      <p>We use a small number of service providers (Data Processors) to run this site:</p>
      <ul>
        <li><strong>Vercel</strong> hosts the website and runs its server functions.</li>
        <li><strong>Sanity</strong> stores our articles and, in a private area that is not publicly readable, the enquiries you send.</li>
        <li><strong>Our email provider</strong>, when we reply to you.</li>
      </ul>
      <p>These providers may process data on servers outside India. The news page links to third-party publishers; their sites have their own privacy practices.</p>

      <h2>How long we keep it</h2>
      <p>
        Enquiries that do not become an engagement are deleted within 12 months of our last contact with you. If you become a customer, we keep
        records for as long as the engagement and applicable law require. You can ask us to delete your details sooner.
      </p>

      <h2>Your rights</h2>
      <p>You can ask us, at any time, to:</p>
      <ul>
        <li>tell you what personal data of yours we hold and what we have done with it;</li>
        <li>correct or update it;</li>
        <li>erase it;</li>
        <li>stop using it, by withdrawing your consent.</li>
      </ul>
      <p>
        Email <Email /> from the address you used with us. Withdrawing consent is as simple as that one email. We answer within 30 days.
      </p>

      <h2>Complaints</h2>
      <p>
        If you are unhappy with how we have handled your data, write to <Email /> with “Grievance” in the subject line and we will respond
        within 30 days. If you are still not satisfied, you may complain to the Data Protection Board of India.
      </p>

      <h2>Children</h2>
      <p>This website is for businesses. We do not knowingly collect personal data from anyone under 18.</p>

      <h2>Security</h2>
      <p>
        The site is served only over HTTPS with strict security headers, forms are protected against cross-site submission, and enquiries are
        stored in a private area with access limited to our team. If you find a weakness, please tell us through our{" "}
        <Link to="/responsible-disclosure">responsible disclosure</Link> page.
      </p>

      <h2>Changes</h2>
      <p>If we change this notice, we will update the date at the top. Significant changes will be announced on the home page.</p>
    </LegalPage>
  );
}

export function Terms() {
  return (
    <LegalPage title="Terms of use" lead="The short version: the information here is to help you, the tools are provided as they are, and paid work is governed by the scope letter you sign.">
      <Seo title="Terms of use" description="Terms for using the CyberLab website, its free tools and its news feed, and how paid engagements are governed." />

      <h2>Using this website</h2>
      <p>
        You are welcome to read, share and link to anything on this site. Please do not attempt to disrupt it, bypass its protections or use
        its tools against domains you have no right to check.
      </p>

      <h2>Information, not advice</h2>
      <p>
        Our articles and the DPDP guide are general information. They are not legal advice and they do not replace a professional assessment
        of your own systems. Laws and rules change; check the official sources before you rely on a date or a figure.
      </p>

      <h2>The free tools</h2>
      <p>
        The tools on this site are provided free and “as is”. The website checks look at a limited set of public signals and cannot find
        every problem; the link and password checkers give an estimate, not a verdict. A good result is not a guarantee of security or of
        compliance with any law.
      </p>
      <p>
        The privacy notice builder, the breach response planner and the vendor contract checklist produce starting drafts from your
        answers. They are not legal advice.
        Check every line against what your business actually does, and have a lawyer review a notice before you publish it or a report
        before you file it.
      </p>
      <p>
        You may run the website security check and the DPDP website check only on domains that belong to you or that you have permission
        to check. They read public DNS records and open the home page and privacy notice once, as any visitor could; they do not scan or
        attack anything.
      </p>

      <h2>Cyber news</h2>
      <p>
        The news page shows headlines and short excerpts from third-party publishers and links to their original articles. The content
        belongs to those publishers. We do not write, verify or endorse it, and we are not responsible for the sites it links to. Publishers
        who would like their feed removed can write to <Email />.
      </p>

      <h2>Prices and offers</h2>
      <p>
        Prices and offers shown on this site are invitations to enquire. The price, scope and terms that apply to you are the ones in the
        written quote and scope letter we both sign. Offers may be changed or withdrawn for new enquiries at any time; one offer applies per
        engagement.
      </p>

      <h2>Paid engagements</h2>
      <p>
        Every audit, assessment or remediation engagement is governed by a signed scope letter that sets out what will be tested, when, the
        price, confidentiality and how test data is handled. We carry out security testing only with the written authorisation of the system
        owner. No testing starts before that letter is signed.
      </p>

      <h2>Liability</h2>
      <p>
        To the extent the law allows, {SITE.name} is not liable for loss arising from use of this website or its free tools. Nothing here
        limits liability that cannot be limited by law, or the terms of a signed engagement.
      </p>

      <h2>Governing law</h2>
      <p>These terms are governed by the laws of India.</p>

      <h2>Contact</h2>
      <p>Questions about these terms: <Email />.</p>
    </LegalPage>
  );
}

export function Disclosure() {
  return (
    <LegalPage title="Responsible disclosure" lead="We test other people’s security for a living, so we want to hear about weaknesses in ours.">
      <Seo title="Responsible disclosure" description="How to report a security vulnerability in the CyberLab website, what to expect from us, and the rules for good-faith research." />

      <h2>How to report</h2>
      <p>
        Email <Email /> with “Security report” in the subject line. Please include the affected address, the steps to reproduce the issue and
        what you think the impact is. Our machine-readable contact details are in <a href="/.well-known/security.txt">security.txt</a>.
      </p>

      <h2>What to expect</h2>
      <ul>
        <li>We acknowledge your report within three working days.</li>
        <li>We tell you whether we can reproduce it and what we plan to do.</li>
        <li>We fix confirmed issues as quickly as we reasonably can and let you know when it is done.</li>
        <li>With your permission, we credit you publicly.</li>
      </ul>
      <p>We are a small company and do not run a paid bug bounty.</p>

      <h2>Good-faith research</h2>
      <p>We will not take legal action against you for research on this website that follows these rules:</p>
      <ul>
        <li>Test only <strong>{SITE.url.replace("https://", "")}</strong>. Our customers’ systems are never in scope.</li>
        <li>Do not access, change or delete data that is not yours. If you come across personal data, stop and tell us.</li>
        <li>No denial-of-service, spam, social engineering or physical attacks.</li>
        <li>Give us reasonable time to fix the issue before you publish it.</li>
      </ul>

      <h2>Not sure whether it counts?</h2>
      <p>Send it anyway. We would rather read ten reports that turn out to be nothing than miss one that matters.</p>
    </LegalPage>
  );
}
