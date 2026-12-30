import type { Metadata } from "next";
import WhitepaperClient from "./WhitepaperClient";
import { getPublishedCmsContent } from "@/lib/cms/server";

export const metadata: Metadata = {
  title: "Whitepaper | FintecConnect",
  description:
    "Security architecture, compliance practices, and technical whitepapers from FintecConnect.",
};

export default async function WhitepaperPage() {
  const content = await getPublishedCmsContent("whitepaper");
  return <WhitepaperClient content={content} />;
}
