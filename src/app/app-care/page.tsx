import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon } from "@/components/shell/ArrowIcon";
import { ContactFooter } from "@/components/shell/ContactFooter";
import { SiteShell } from "@/components/shell/SiteShell";
import { getAbout } from "@/lib/data";

export const metadata: Metadata = {
  title: "App Care: your mobile app, kept live.",
  description:
    "App Care is XERV's monthly retainer for mobile apps: OS and SDK updates, store compliance, crash monitoring and regular releases, for Android and iOS.",
};

const RISKS = [
  {
    title: "Google Play's yearly deadline",
    body: "Every year Google Play raises the target API level that apps must meet. Miss it and your app stops reaching new users on newer Android devices, and updates get blocked until you catch up.",
  },
  {
    title: "Apple's moving minimums",
    body: "App Store submissions must be built with recent Xcode and iOS SDK versions. An app nobody has touched in a year often cannot ship even a one-line fix without upgrade work first.",
  },
  {
    title: "Libraries that quietly expire",
    body: "Payment, login, analytics and push SDKs deprecate old versions on their own schedule. The first sign is usually a crash spike or a failed review, not an email.",
  },
  {
    title: "The team that built it has moved on",
    body: "The original agency or developer is gone, the build pipeline lives on one laptop, and nobody knows which keys sign the release. Most of our takeover work starts here.",
  },
];

const INCLUDED = [
  { name: "OS & SDK updates", copy: "Target API, Xcode and iOS SDK upgrades done before the deadline, not after the rejection." },
  { name: "Store compliance", copy: "Policy changes, privacy declarations and review issues handled on Google Play and the App Store." },
  { name: "Crash monitoring", copy: "Crash and ANR rates watched every week, with fixes shipped in the next release." },
  { name: "Dependency hygiene", copy: "Third-party SDKs and libraries kept on supported versions, security patches applied." },
  { name: "Regular releases", copy: "A predictable release rhythm, so small fixes and improvements actually reach users." },
  { name: "Monthly report", copy: "One page each month: what changed, what we fixed, what is coming up on the platform calendar." },
];

const STEPS = [
  {
    title: "01 · App Health Audit",
    body: "One week. We review the codebase, build setup, store listings, SDK versions and crash data, and you get a written report with every risk ranked. You keep the report whether or not you continue.",
  },
  {
    title: "02 · Stabilise",
    body: "We fix whatever blocks a safe release first: build pipeline, signing keys, overdue upgrades. Then the app is on a clean baseline we can maintain.",
  },
  {
    title: "03 · Monthly care",
    body: "The retainer starts. Updates, compliance, monitoring and releases run every month, per app, with a three-month minimum.",
  },
];

const PRICING = [
  { label: "App Health Audit, one-off", stat: "$750" },
  { label: "Starter, per app / month", stat: "$750" },
  { label: "Growth, per app / month", stat: "$1,500" },
  { label: "Premium, per app / month", stat: "$3,000" },
];

const PROOF = [
  {
    name: "Our own products",
    copy: "We build and run our own products in production, Bear Budget and RallyRank, so we deal with the same platform changes our clients do.",
  },
  {
    name: "Flagship Short",
    copy: "An Android SDK for short video, built to drop into other teams' apps. San Antonio, US.",
    href: "/works/flagship",
  },
  {
    name: "School Ryde",
    copy: "A complete product shipped end to end: back-end, back-office, Android and iOS. San Ramon, US.",
    href: "/works/schoolryde",
  },
  {
    name: "Ten years of Android",
    copy: "Our founder has spent over a decade shipping Android apps in Kotlin and Java, alongside Swift and Flutter.",
  },
];

export default function AppCarePage() {
  const { contact } = getAbout();
  const auditMail = `mailto:${contact.email}?subject=${encodeURIComponent("App Health Audit")}`;

  return (
    <SiteShell>
      <section
        className="section section-intro"
        data-tone-start="#0A0718"
        data-tone-end="#241A5E"
        data-tone-via="#2A1F6E@0.55,#3A2F7A@0.88"
      >
        <p className="eyebrow">App Care — mobile retainer</p>
        <h1 className="display">
          <span className="mask">
            <span className="mask-in">Your app, kept live.</span>
          </span>
          <span className="mask">
            <span className="mask-in dim">Compliant and shipping.</span>
          </span>
        </h1>
        <div className="intro-body">
          <p className="lead">
            Apps do not break all at once. They fall behind: a missed store deadline, an expired SDK,
            a build nobody can reproduce. App Care is a monthly retainer that keeps your Android and
            iOS apps updated, compliant with Google Play and the App Store, and releasing on a
            regular rhythm.
          </p>
          <p className="lead">
            It starts with a one-week App Health Audit, so you know exactly where your app stands
            before you commit to anything.
          </p>
        </div>
        <a className="appcare-cta" href={auditMail}>
          Book an App Health Audit
          <ArrowIcon />
        </a>
      </section>

      <section
        className="section section-direction"
        id="risks"
        data-tone-start="#2A1F6E"
        data-tone-end="#241A5E"
        data-tone-via="#241A5E@0.45,#1E1638@0.88"
      >
        <header className="section-head">
          <p className="eyebrow">Why apps fall behind</p>
          <h2 className="title">The platforms move every year, whether you ship or not.</h2>
        </header>
        <div className="note-grid">
          {RISKS.map((item) => (
            <div className="note-block" key={item.title}>
              <p className="note-key">{item.title}</p>
              <p className="note-copy">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        className="section"
        id="included"
        data-tone-start="#1E1638"
        data-tone-end="#1A1238"
      >
        <header className="section-head">
          <p className="eyebrow">What is included</p>
          <h2 className="title">Everything that keeps an app healthy after launch.</h2>
        </header>
        <ul className="values">
          {INCLUDED.map((item) => (
            <li key={item.name}>
              <span>{item.name}</span>
              <em>{item.copy}</em>
            </li>
          ))}
        </ul>
      </section>

      <section
        className="section"
        id="how"
        data-tone-start="#1A1238"
        data-tone-end="#1A1238"
      >
        <header className="section-head">
          <p className="eyebrow">How it starts</p>
          <h2 className="title">Audit first. Then a clean baseline. Then care.</h2>
        </header>
        <div className="note-grid">
          {STEPS.map((item) => (
            <div className="note-block" key={item.title}>
              <p className="note-key">{item.title}</p>
              <p className="note-copy">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        className="section"
        id="pricing"
        data-tone-start="#1A1238"
        data-tone-end="#160F30"
      >
        <header className="section-head">
          <p className="eyebrow">Pricing</p>
          <h2 className="title">Priced per app, in US dollars.</h2>
        </header>
        <ul className="cs-stats">
          {PRICING.map((item) => (
            <li className="cs-stat" key={item.label}>
              <p className="cs-stat-label">{item.label}</p>
              <p className="cs-stat-value">{item.stat}</p>
            </li>
          ))}
        </ul>
        <div className="note-grid">
          <div className="note-block">
            <p className="note-key">Terms</p>
            <p className="note-copy">
              Retainers run month to month after a three-month minimum. The tier depends on the
              size of the app and how often you want to release; the audit tells us which one fits.
            </p>
          </div>
        </div>
        <a className="appcare-cta" href={auditMail}>
          Book an App Health Audit
          <ArrowIcon />
        </a>
      </section>

      <section
        className="section"
        id="proof"
        data-tone-start="#160F30"
        data-tone-end="#140E28"
      >
        <header className="section-head">
          <p className="eyebrow">Why XERV</p>
          <h2 className="title">Mobile is where we started.</h2>
        </header>
        <ul className="values">
          {PROOF.map((item) => (
            <li key={item.name}>
              <span>
                {item.href ? <Link href={item.href}>{item.name}</Link> : item.name}
              </span>
              <em>{item.copy}</em>
            </li>
          ))}
        </ul>
      </section>

      <ContactFooter toneStart="#140E28" toneEnd="#0A0718" withBox />
    </SiteShell>
  );
}
