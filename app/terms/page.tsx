import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "SpeedConnect.ai terms of service.",
};

const sections = [
  {
    title: "Acceptance of Terms",
    content: `By accessing or using SpeedConnect.ai, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our service.`,
  },
  {
    title: "Use of the Service",
    content: `SpeedConnect.ai provides internet speed testing and network diagnostic tools free of charge. You may use these tools for personal or commercial purposes provided you do not:

- Attempt to reverse-engineer, overload, or abuse our testing infrastructure
- Use automated scripts to run excessive tests without prior permission
- Attempt to manipulate test results for deceptive purposes
- Violate any applicable laws or regulations`,
  },
  {
    title: "Accuracy of Results",
    content: `While we strive to provide accurate measurements, internet speed testing is inherently variable. Results depend on network conditions, server load, and your local hardware. SpeedConnect.ai makes no warranty that results represent the maximum capability of your connection or will match speeds advertised by your ISP.`,
  },
  {
    title: "Intellectual Property",
    content: `All content, design, trademarks, and code on SpeedConnect.ai are the property of SpeedConnect.ai or its licensors. You may not reproduce, distribute, or create derivative works without express written permission.`,
  },
  {
    title: "Disclaimer of Warranties",
    content: `The service is provided "as is" without warranties of any kind, express or implied. We do not warrant that the service will be uninterrupted, error-free, or that results will be accurate for any specific purpose.`,
  },
  {
    title: "Limitation of Liability",
    content: `To the maximum extent permitted by law, SpeedConnect.ai shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the service, including but not limited to loss of data or business interruption.`,
  },
  {
    title: "Changes to Terms",
    content: `We reserve the right to modify these terms at any time. Changes become effective upon posting to this page. Your continued use of the service constitutes acceptance of revised terms.`,
  },
  {
    title: "Contact",
    content: `For questions about these Terms, contact us at legal@speedconnect.ai.`,
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen grid-bg px-4 py-16">
      <div className="max-w-3xl mx-auto">
        <div className="mb-12">
          <h1 className="font-display font-800 text-4xl mb-3">Terms of Service</h1>
          <p className="text-[var(--text-muted)] text-sm">Last Updated: January 1, 2025</p>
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
