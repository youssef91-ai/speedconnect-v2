import type { Metadata } from "next";
import PingTestClient from "./PingTestClient";

export const metadata: Metadata = {
  title: "Ping Test Tool",
  description: "Test your network latency and ping to various servers worldwide.",
};

export default function PingTestPage() {
  return <PingTestClient />;
}
