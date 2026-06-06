import type { Metadata } from "next";
import MyIPClient from "./MyIPClient";

export const metadata: Metadata = {
  title: "What's My IP Address",
  description: "Find your public IP address, ISP, location, and connection details instantly.",
};

export default function MyIPPage() {
  return <MyIPClient />;
}
