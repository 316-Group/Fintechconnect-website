import Link from "next/link";
import { ArrowRight, BookOpenText, Headset, MessagesSquare, Presentation, type LucideIcon } from "lucide-react";
import Navbar from "@/app/navbar";
import FooterSection from "@/app/Footersection";
import ContactForm from "@/app/contact/ContactForm";
import { getPath } from "@/utils/helper";

type Resource = {
  title: string;
  description: string;
  icon: LucideIcon;
  /** Leave out while the page doesn't exist yet; the card then shows without a link. */
  href?: string;
};

const RESOURCES: Resource[] = [
  {
    title: "FAQs",
    description: "Find quick answers to our most frequently asked questions.",
    icon: MessagesSquare,
    href: "/#faq",
  },
  {
    title: "Support Hub",
    description: "Get help with your account, products, or technical issues.",
    icon: Headset,
    href: "/supporthub",
  },
  {
    title: "Book a Demo",
    description: "See how Fintech Connect can power your financial products.",
    icon: Presentation,
    href: "/book-demo",
  },
  {
    title: "Glossary",
    description: "Discover the intricacies of payments with our comprehensive glossary.",
    icon: BookOpenText,
    href: "/Glossary",
  },
];

function ResourceCard({ resource }: { resource: Resource }) {
  const Icon = resource.icon;
  const body = (
    <>
      <Icon className="h-8 w-8 stroke-[1.5] text-[#7B8FE6]" aria-hidden="true" />
      <h3 className="mt-6 text-base font-semibold text-slate-900">{resource.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{resource.description}</p>
      {resource.href && (
        <ArrowRight
          className="mt-auto h-5 w-5 self-end text-slate-900 transition-transform group-hover:translate-x-1"
          aria-hidden="true"
        />
      )}
    </>
  );
  const className = "group flex min-h-[200px] flex-col rounded-2xl bg-[#F4F5FA] p-6";
  return resource.href ? (
    <Link href={resource.href} className={`${className} transition-colors hover:bg-[#ECEFF8]`}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

export default function ContactPage() {
  return (
    <div className="bg-black">
      <Navbar />

      {/* Hero: blue gradient with the dotted map, and the form card on top */}
      <section className="relative overflow-hidden bg-blue-800 px-4 pb-20 pt-20 text-white sm:px-6 md:pb-28 md:pt-24">
        <img
          src={getPath("/continents.png")}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none absolute bottom-0 left-1/2 w-[1440px] max-w-none -translate-x-1/2 select-none opacity-90 sm:w-full sm:min-w-[1100px]"
        />

        <div className="relative mx-auto max-w-5xl text-center">
          <h1 className="text-[34px] font-bold leading-[1.15] tracking-tight sm:text-[44px] lg:text-[48px]">
            Let&apos;s build the future of finance together.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-white/75 md:text-[15px]">
            Whether you&apos;re launching a fintech product, scaling your financial infrastructure, or exploring
            what&apos;s possible with Fintech Connect, our team is ready to help you move forward.
          </p>
        </div>

        <div className="relative mx-auto mt-12 max-w-[640px] rounded-2xl bg-white p-6 text-left shadow-[0_24px_60px_rgba(0,20,120,0.35)] sm:p-8 md:mt-14">
          <ContactForm />
        </div>
      </section>

      {/* Other ways to get help */}
      <section className="bg-white px-4 py-20 sm:px-6 md:py-24">
        <div className="mx-auto max-w-[1200px]">
          <div className="text-center">
            <h2 className="text-[28px] font-semibold tracking-tight text-slate-900 md:text-[32px]">
              Looking for something else?
            </h2>
            <p className="mt-3 text-sm text-slate-500">
              Explore resources and ways to connect with Fintech Connect.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {RESOURCES.map((resource) => (
              <ResourceCard key={resource.title} resource={resource} />
            ))}
          </div>
        </div>
      </section>

      <FooterSection />
    </div>
  );
}
