import type { Metadata } from "next";
import SectionPage from "@/components/SectionPage";

export const metadata: Metadata = { title: "Jobs" };

export default function Page() {
  return <SectionPage kind="work" layout="timeline" />;
}
