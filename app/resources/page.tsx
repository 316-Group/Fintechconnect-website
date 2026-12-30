import type { Metadata } from "next";
import Navbar from "@/app/navbar";
import FooterSection from "@/app/Footersection";
import ResourcesClient from "./ResourcesClient";
import { getPublishedCmsContent } from "@/lib/cms/server";

export const metadata: Metadata = {
  title: "Resource Hub | FintecConnect",
  description: "Guides, insights, and resources for building financial products.",
};

export default async function ResourcesPage() {
  const content = await getPublishedCmsContent("resource-hub");

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <ResourcesClient content={content} />
      <FooterSection />
    </div>
  );
}
