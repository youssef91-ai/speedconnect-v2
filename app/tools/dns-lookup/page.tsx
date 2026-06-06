import type { Metadata } from "next";
import DNSLookupClient from "./DNSLookupClient";

export const metadata: Metadata = {
  title: "DNS Lookup Tool",
  description: "Look up DNS records for any domain. Support for A, AAAA, MX, TXT, NS, CNAME, and SOA records.",
};

export default function DNSLookupPage() { return <DNSLookupClient />; }
