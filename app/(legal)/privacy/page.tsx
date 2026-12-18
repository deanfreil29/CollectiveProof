import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/legal-page";
import { ProofBoardPrivacyExplain } from "@/components/proof-board-privacy-explain";
import { LEGAL_EMAIL, PRIVACY_EFFECTIVE, PRODUCT_NAME } from "@/lib/legal";
import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta(
  "Privacy policy",
  `How ${PRODUCT_NAME} collects, uses, and shares information.`,
  { path: "/privacy" },
);

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" effective={PRIVACY_EFFECTIVE}>
      <p>
        This policy describes how GatherWith LLC handles information when you use {PRODUCT_NAME}. It
        covers the website and the installed home-screen app.
      </p>

      <h2>Who can use {PRODUCT_NAME}</h2>
      <p>
        {PRODUCT_NAME} is for adults 18 and older. We ask for a date of birth at signup to check that.
        We do not knowingly collect information from anyone under 18. If you believe a minor has an
        account, email <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a> and we will close it.
      </p>

      <h2>Browsing without an account</h2>
      <p>
        You can look around without creating an account. That Preview path shows a sample Dashboard
        marked as sample numbers. Those figures are not your health data and are not another
        member&apos;s personal readings.
      </p>
      <p>
        Without an account we do not collect readings, challenge check-ins, a username, or a date of
        birth. Starting a challenge, logging numbers, rating, posting a note, and opening a Proof Board
        challenge detail need an account.
      </p>
      <p>
        Anyone can read live challenge pages, Learn guides, Proof Board summary scores, community
        outcome totals, and community notes. The named Proof Board leaderboard shows usernames and
        point scores unless that member opted out.
      </p>

      <h2>Information you give us</h2>
      <ul className="article-points">
        <li>Account details: username, email address, password, and date of birth.</li>
        <li>Profile choices: whether you are working on blood pressure, cholesterol, or both, your unit preference, a reminder time if you set one, and whether you opt out of the Proof Board leaderboard.</li>
        <li>Numbers you log, such as blood pressure, cholesterol results (LDL, HDL, triglycerides, total cholesterol, and ApoB), the date and time, and whether that entry is private or shared.</li>
        <li>Challenge activity: challenges you join, days you mark done or skip, race or walk dates, and a personal plan you write for yourself.</li>
        <li>When you finish or rate a challenge, whether blood pressure or cholesterol medicine changed during it. That is a yes or no. We do not store a prescription name unless you write one in a note.</li>
        <li>Season details: starting and finish numbers, the kinds of blood pressure or cholesterol treatment you select, a personal goal, and whether you keep that season entry off the public board.</li>
        <li>Notes, reviews, and experiment proposals you write, and email you send us.</li>
        <li>An email address you leave on a Learn article for newsletter updates, if you do not have an account.</li>
      </ul>

      <h2>Information collected while you use the product</h2>
      <p>
        A sign-in cookie keeps you signed in after you log in. After you dismiss the cookie banner, we
        store a small note in your browser so we do not keep showing it. If you add {PRODUCT_NAME} to
        your home screen, the browser may cache a few files so an offline page can load. Our host may
        keep ordinary technical logs, such as the time of a request, needed to run and protect the
        service. We do not use advertising cookies, we do not track you across other sites, and we do
        not sell browsing history.
      </p>

      <h2>Site analytics</h2>
      <p>
        When Web Analytics is turned on, Cloudflare receives a cookieless page-view beacon. That beacon
        can include the page address, the previous page on this site, browser and device type, country,
        and how long the page took to load. It does not use a cookie, and it does not receive your
        username, email, date of birth, logged readings, or notes.
      </p>
      <p>
        Some Learn pages put an LDL or blood-pressure number in the address, such as a shared LDL page.
        Before that beacon is sent, we replace those numbers in the address with a placeholder, so
        Cloudflare&apos;s report shows a generic LDL or blood-pressure page instead of your number. We do
        not send custom analytics events that contain health values. Typing a number on the LDL, blood
        pressure, triglycerides, ApoB, HDL, or lipoprotein(a) lookup pages does not put that number in
        the address, so those visits are recorded only as those pages.
      </p>

      <h2>How we use information</h2>
      <ul className="article-points">
        <li>To show you your own numbers, challenges, seasons, and reminders.</li>
        <li>To run community totals from readings you share, season boards when an entry is public, and the Proof Board leaderboard unless you opt out of that ranking.</li>
        <li>To hold a written review for a person to check when the text may tell someone to change a prescription.</li>
        <li>To send email you asked for or that the product sends, such as a reminder, a season notice, a Learn newsletter, or a note about an experiment proposal.</li>
        <li>To answer you, keep the service secure, and investigate misuse.</li>
        <li>To see which pages are used, when Web Analytics is on. That report does not include your logged numbers.</li>
      </ul>

      <h2>What other people can see</h2>
      <p>
        Your readings stay visible to you. When you log a reading you choose one of two options. Share
        means the reading can be used for community outcome totals and science challenges. Keep private
        means that reading is not used that way and is only for you.
      </p>
      <h3>Proof Board and community outcomes</h3>
      <ProofBoardPrivacyExplain
        optOut={
          <>
            You can opt out of that named ranking when you create an account, and you can opt in or out
            later in <Link href="/settings">Settings</Link>. If you opt out, your username does not appear
            on that ranking.
          </>
        }
      />
      <p>
        A season entry is public by default. Other entrants can see your username and how you are doing
        in that season. You can keep the entry off the public board. Your readings, personal goal, and
        medication answers stay private either way.
      </p>
      <p>
        Notes and reviews you post can be read by other people using the product, including people
        browsing without an account. A review that may tell someone to change a prescription can be
        held back from the public page until a reviewer looks at it.
      </p>

      <h2>Service providers</h2>
      <p>We use other companies to run {PRODUCT_NAME}. They process information for us:</p>
      <ul className="article-points">
        <li>Supabase stores accounts and the database.</li>
        <li>
          Cloudflare hosts the app, delivers it over HTTPS, and, when Web Analytics is on, processes the
          cookieless page-view beacon described above.
        </li>
        <li>Resend sends email.</li>
        <li>
          Anthropic screens the text of a written review for advice to change a prescription. That
          check receives the review text. It does not receive your blood pressure or cholesterol
          numbers.
        </li>
      </ul>
      <p>We do not sell your personal information or your health numbers.</p>

      <h2>Your choices</h2>
      <ul className="article-points">
        <li>Each reading can be shared or kept private. Settings can count or uncount your readings in unnamed community averages.</li>
        <li>You can opt out of the named Proof Board leaderboard at signup or later in Settings.</li>
        <li>You can keep a season entry off the public board.</li>
        <li>You can download a copy of your readings, challenges, and notes from Settings.</li>
        <li>You can delete your account in Settings, or email <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>. If you subscribed to Learn updates without an account, email the same address to stop those messages.</li>
      </ul>

      <h2>How long we keep information</h2>
      <p>
        We keep account and health information while your account is open, and for as long as we need
        it to operate the product, keep a record of a season, resolve a dispute, or meet a legal duty.
        You can delete your account in Settings, or email <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>

      <h2>Security</h2>
      <p>
        We limit access so you see your own readings, and the connection to the app is encrypted in
        transit. No storage or transmission method is perfect. {PRODUCT_NAME} is a tracking and
        community product. It is not a medical-records system, and GatherWith LLC does not offer it as
        a HIPAA-covered service.
      </p>

      <h2>Changes</h2>
      <p>
        If this policy changes, we will post the new version on this page with a new effective date.
        The <Link href="/terms">Terms and medical disclaimer</Link> explain the rules for using{" "}
        {PRODUCT_NAME}.
      </p>
    </LegalPage>
  );
}
