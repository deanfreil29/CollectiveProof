import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/legal-page";
import { LEGAL_EMAIL, PRODUCT_NAME } from "@/lib/legal";
import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta(
  "Terms and medical disclaimer",
  `The rules for using ${PRODUCT_NAME}, and the medical disclaimer.`,
  { path: "/terms" },
);

export default function TermsPage() {
  return (
    <LegalPage title="Terms and medical disclaimer">
      <p>
        These terms are an agreement between you and GatherWith LLC for {PRODUCT_NAME}. By creating an
        account, browsing Preview, or otherwise using the product, you agree to these terms and the{" "}
        <Link href="/privacy">Privacy policy</Link>.
      </p>

      <h2>Medical disclaimer</h2>
      <p>
        {PRODUCT_NAME} helps adults track lifestyle challenges and the blood pressure and cholesterol
        numbers they enter. It is not medical advice, not a diagnosis, and not a substitute for a
        clinician who knows you.
      </p>
      <p>
        Content, community notes, challenge instructions, season standings, and numbers on the site
        should not be used as personal medical advice. Consult your doctor before you make a lifestyle
        change or a medical decision. Keep taking prescribed medicine unless your own clinician changes
        it. Do not tell another member to start, stop, or change a medicine.
      </p>
      <p>
        Do not use {PRODUCT_NAME} for an emergency. If you think you are having a medical emergency,
        call 911. A high-reading notice in the app is a prompt to contact a clinician. It is not a
        diagnosis.
      </p>
      <p>
        {PRODUCT_NAME} is not a medical-records system, and GatherWith LLC does not offer it as a
        HIPAA-covered service.
      </p>

      <h2>Who may join</h2>
      <p>
        You must be at least 18. You agree that the date of birth, email, and username you provide are
        yours and are accurate.
      </p>

      <h2>Your account</h2>
      <p>
        You are responsible for the login on your account. Email{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a> if you think someone else is using it. We
        may suspend or close an account that breaks these terms, puts someone at risk, or that we
        cannot keep securely.
      </p>

      <h2>Numbers and notes you add</h2>
      <p>
        You are responsible for the readings, dates, and notes you enter. We show them back to you.
        When you choose to share a reading, or when a season entry is public, we use and display that
        information as the <Link href="/privacy">Privacy policy</Link> describes. You can ask us to
        delete your account in Settings, or by emailing{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>

      <h2>Community rules</h2>
      <ul className="article-points">
        <li>Do not advertise.</li>
        <li>Do not post harmful or misleading information.</li>
        <li>Do not tell someone to start, stop, or change a prescription.</li>
        <li>Do not post another person’s private health information.</li>
        <li>Do not harass, threaten, or impersonate anyone.</li>
        <li>Do not try to break into an account or disrupt the service.</li>
      </ul>
      <p>We may remove a note or a review that breaks these rules.</p>

      <h2>Challenges and seasons</h2>
      <p>
        Challenges and seasons are structured activities and comparisons. They are not treatment, and
        they are not a promise that your blood pressure or cholesterol will change. Season standings
        depend on the numbers you enter.
      </p>

      <h2>The service</h2>
      <p>
        We may change, pause, or stop a feature. {PRODUCT_NAME} is provided as available. We do not
        warrant that it will be uninterrupted or free of errors, or that a challenge will change a lab
        result.
      </p>

      <h2>Intellectual property</h2>
      <p>
        The {PRODUCT_NAME} name, design, and materials we supply belong to GatherWith LLC or its
        licensors. You keep the numbers and the text you submit. You give GatherWith LLC permission to
        store, display, and use them as these terms and the Privacy policy describe.
      </p>

      <h2>Limits on liability</h2>
      <p>
        To the extent the law allows, GatherWith LLC is not liable for indirect, incidental, or
        consequential damages, or for a health decision you make based on {PRODUCT_NAME}. Some places
        do not allow certain limits. In those places, the limits apply only as far as the law allows.
      </p>

      <h2>California law</h2>
      <p>
        These terms are governed by the laws of the State of California, without regard to conflict-of-law
        rules. GatherWith LLC is based in San Diego, California.
      </p>

      <h2>Changes</h2>
      <p>
        If these terms change, we will post the new version on this page with a new effective date.
        Continuing to use {PRODUCT_NAME} after that date means you accept the update.
      </p>
    </LegalPage>
  );
}
