import type { Metadata } from "next";
import Navbar from "@/app/navbar";
import FooterSection from "@/app/Footersection";
import UpdatesHero from "@/app/productupdates/UpdatesHero";
import UpdatesTimeline from "@/app/productupdates/UpdatesTimeline";

export const metadata: Metadata = {
  title: "Product Updates · FintecConnect",
  description:
    "The latest FintecConnect feature releases, improvements and updates across the White Label Studio, Project Builder, AI Co-Creator, connectors and more.",
};

export default function ProductUpdatesPage() {
  return (
    <div className="bg-white">
      <Navbar />
      <UpdatesHero />
      <UpdatesTimeline />
      <FooterSection />
    </div>
  );
}
