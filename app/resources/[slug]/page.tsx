import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/app/navbar";
import FooterSection from "@/app/Footersection";
import { CMS_DEFAULTS } from "@/lib/cms/default-content";
import { getPublishedCmsContent } from "@/lib/cms/server";
import ResourceArticleClient from "./ResourceArticleClient";

export function generateStaticParams() {
  return CMS_DEFAULTS["resource-hub"].resources.map((resource) => ({
    slug: resource.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const content = await getPublishedCmsContent("resource-hub");
  const resource = content.resources.find((item) => item.slug === slug);
  if (!resource) {
    return { title: "Resource not found | FintecConnect" };
  }
  return {
    title: `${resource.title} | FintecConnect`,
    description: resource.summary,
  };
}

export default async function ResourceArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const content = await getPublishedCmsContent("resource-hub");
  const resource = content.resources.find((item) => item.slug === slug);

  if (!resource) notFound();

  const related = content.resources
    .filter((item) => item.slug !== slug)
    .slice(0, 2);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <ResourceArticleClient resource={resource} related={related} />
      <FooterSection />
    </div>
  );
}
