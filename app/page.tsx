import type { Metadata } from "next";
import SpeedTestClient from "./SpeedTestClient";

export const metadata: Metadata = {
  title: "Free Internet Speed Test — SpeedConnect.ai",
  description: "Test your internet speed instantly. Measure download speed, upload speed, ping, and jitter. The most accurate free speed test tool available.",
};

export default function HomePage() {
  return <SpeedTestClient />;
}
