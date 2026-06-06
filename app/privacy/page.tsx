import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "SpeedConnect.ai privacy policy — how we handle your data.",
};

const sections = [
  {
    title: "Information We Collect",
    content: `When you run a speed test, our servers temporarily process your IP address to facilitate the test and to retrieve geolocation data (ISP, city, country). This data is used solely to display results to you and is not retained after your session ends.

We do not require account creation, email addresses, or any personally identifying information to use SpeedConnect.ai.`,
  },
  {
    title: "How We Use Information",
    content: `IP addresses are used to:
- Route test traffic appropriately
- Retrieve ISP and approximate location via ip-api.com
- Display your connection details on-screen

We may aggregate anonymized, non-identifiable statistics (e.g., average speeds by region) for product improvement and public reporting. Individual test results are never tied to identifiable users.`,
  },
  {
    title: "Third-Party Services",
    content: `We use ip-api.com to resolve geolocation data from your IP address. This is a read-only lookup with no data submission on your behalf. Please review ip-api.com's privacy policy for their data practices.

We do not use advertising networks, tracking pixels, or behavioral analytics.`,
  },
  {
    title: "Cookies",
    content: `SpeedConnect.ai uses only essential, session-scoped cookies necessary for the application to function. We do not use tracking cookies or third-party advertising cookies.`,
  },
  {
    title: "Data Retention",
    content: `Speed test measurements are not stored in a database tied to your IP or identity. Server access logs (standard web server logs) may be retained for up to 30 days for security and debugging purposes before automatic deletion.`,
  },
  {
    title: "Your Rights",
    content: `As we do not store personally identifiable information linked to your identity, there is generally no personal data to access, correct, or delete. If you have concerns, contact us at privacy@speedconnect.ai.`,
  },
  {
    title: "Changes to This Policy",
    content: `We may update this policy periodically. Changes will be reflected by an updated "Last Updated" date at the top of this page. Continued use of SpeedConnect.ai constitutes acceptance of any updates.`,
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen grid-bg px-4 py-16">
      <div className="max-w-3xl mx-auto">
        <div className="mb-12">
          <h1 className="font-display font-800 text-4xl mb-3">Privacy Policy</h1>
          <p className="text-[var(--text-muted)] text-sm">Last Updated: January 1, 2025</p>
        </div>

        <div className="glass rounded-2xl p-8 mb-6">
          <p className="text-[var(--text-secondary)] leading-relaxed">
            SpeedConnect.ai is committed to protecting your privacy. This policy explains what
            information we collect, how we use it, and your rights regarding that information.
            We believe in plain language — no legalese.
          </p>
        </div>

        <div className="space-y-4">
          {sections.map((section, i) => (
            <div key={section.title} className="glass rounded-2xl p-7">
              <h2 className="font-display font-700 text-lg mb-3">
                <span className="text-brand-blue mr-2">{String(i + 1).padStart(2, "0")}.</span>
                {section.title}
              </h2>
              <div className="text-[var(--text-secondary)] text-sm leading-relaxed whitespace-pre-line">
                {section.content}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
