import type { Metadata } from "next";
import IPLookupClient from "./IPLookupClient";
export const metadata: Metadata = { title: "IP Lookup Tool", description: "Get detailed information about any IP address including ISP, location, and network details." };
export default function IPLookupPage() { return <IPLookupClient />; }
