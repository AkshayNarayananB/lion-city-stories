import type { Metadata } from "next";
import SectionPage from "@/components/SectionPage";

export const metadata: Metadata = { title: "Community Service" };

export default function Page() {
  return <SectionPage kind="volunteering" layout="timeline" />;
}
