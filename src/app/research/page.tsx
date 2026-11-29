import type { Metadata } from "next";
import SectionPage from "@/components/SectionPage";

export const metadata: Metadata = { title: "Story Missions" };

export default function Page() {
  return <SectionPage kind="research" layout="grid" />;
}
