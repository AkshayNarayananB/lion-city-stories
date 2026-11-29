import type { Metadata } from "next";
import SectionPage from "@/components/SectionPage";

export const metadata: Metadata = { title: "Side Hustles" };

export default function Page() {
  return <SectionPage kind="project" layout="grid" />;
}
