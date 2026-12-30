import { FEATURED, UPDATES } from "@/app/productupdates/updates";
import type {
  CmsContentByKey,
  ProductArea,
} from "@/lib/cms/types";

export const CMS_DEFAULTS: CmsContentByKey = {
  "resource-hub": {
    title: "Resources",
    description:
      "Insights, guides, and practical ideas to help you build and grow your fintech business.",
    categories: [
      "Blog",
      "E-books",
      "White papers",
      "Case studies",
      "Guides",
      "Integrations",
    ],
    spotlightHeading: "New and Spotlight",
    resources: [
      {
        id: "modern-fintech-platform",
        slug: "modern-fintech-platform",
        title: "The Anatomy of a Modern Fintech Platform",
        summary:
          "Explore the building blocks behind secure, scalable financial products.",
        category: "Blog",
        imageUrl: "/cards/finance.png",
        imageAlt: "A modern financial technology platform",
        accentColor: "#0A63F8",
        body:
          "A modern fintech platform brings together secure infrastructure, flexible integrations, and a thoughtful customer experience. This guide explores the foundational decisions teams make as they bring a financial product to market.",
        externalUrl: "",
        featured: true,
      },
      {
        id: "core-banking-and-baas",
        slug: "core-banking-and-baas",
        title: "Core Banking and Banking-as-a-Service",
        summary:
          "Understand the platform choices that shape a digital banking product.",
        category: "Guides",
        imageUrl: "/moduleimages/corebanking.png",
        imageAlt: "Core banking platform illustration",
        accentColor: "#123A9C",
        body:
          "Compare common banking platform approaches, the capabilities they provide, and the questions to ask when evaluating a partner.",
        externalUrl: "",
        featured: true,
      },
      {
        id: "real-time-ledger",
        slug: "real-time-ledger",
        title: "Building with a Real-Time Ledger",
        summary:
          "A practical introduction to accurate, transparent transaction records.",
        category: "E-books",
        imageUrl: "/moduleimages/realtimeledger.png",
        imageAlt: "Real-time ledger illustration",
        accentColor: "#F36B36",
        body:
          "Learn how a real-time ledger can help teams keep balances consistent, investigate activity, and build reliable financial workflows.",
        externalUrl: "",
        featured: true,
      },
      {
        id: "fintech-compliance-checklist",
        slug: "fintech-compliance-checklist",
        title: "A Fintech Compliance Readiness Checklist",
        summary:
          "Organize the policies, controls, and evidence your team needs to review.",
        category: "White papers",
        imageUrl: "/forbanks.png",
        imageAlt: "Financial compliance resources",
        accentColor: "#1452CF",
        body:
          "Use this checklist to structure conversations about governance, identity verification, monitoring, and operational readiness with your team and partners.",
        externalUrl: "",
        featured: false,
      },
      {
        id: "payments-integration-guide",
        slug: "payments-integration-guide",
        title: "Choosing a Payments Integration Strategy",
        summary:
          "Key considerations for connecting payment providers to your product.",
        category: "Integrations",
        imageUrl: "/cards/payments.png",
        imageAlt: "Payments integration illustration",
        accentColor: "#0A63F8",
        body:
          "A clear integration strategy helps teams balance speed, coverage, and operational complexity. Review the questions that can guide your provider selection.",
        externalUrl: "",
        featured: false,
      },
      {
        id: "digital-wallet-experience",
        slug: "digital-wallet-experience",
        title: "Designing a Digital Wallet Experience",
        summary:
          "Consider the product details that make a wallet useful and trustworthy.",
        category: "Case studies",
        imageUrl: "/moduleimages/mobileapp.png",
        imageAlt: "Digital wallet product illustration",
        accentColor: "#3445A5",
        body:
          "Explore the customer journeys, security choices, and integrations involved in delivering a digital wallet experience.",
        externalUrl: "",
        featured: false,
      },
    ],
  },
  whitepaper: {
    eyebrow: "Security Documentation",
    title: "Security Architecture & Compliance Whitepaper",
    description:
      "A detailed overview of the security controls, compliance practices, and infrastructure that help protect your financial data.",
    badges: ["SOC 2 Type II", "ISO 27001", "GDPR Compliant"],
    bullets: [
      "Our security architecture and data protection approach",
      "Compliance controls and operational practices",
      "Infrastructure, monitoring, and incident response",
    ],
    previewImageUrl: "/whitepaper.png",
    downloadUrl: "",
    formHeading: "Get the whitepaper",
    formDescription:
      "Share your details to access the security and compliance overview.",
    buttonLabel: "Download Whitepaper",
    relatedWhitepapers: [
      {
        id: "security-architecture",
        date: "October 2024",
        title: "Security Architecture & Compliance Whitepaper",
        subtitle: "A guide to our security and compliance practices.",
        pages: "24 pages",
        updated: "Updated October 2024",
        bullets: [
          "Security architecture and data protection",
          "Compliance controls and practices",
          "Infrastructure and incident response",
        ],
        backgroundColor: "#071426",
        imageUrl: "",
        downloadUrl: "",
      },
      {
        id: "security-controls",
        date: "October 2024",
        title: "Security Controls Overview",
        subtitle: "A concise overview of platform safeguards.",
        pages: "24 pages",
        updated: "Updated October 2024",
        bullets: [
          "Security architecture and data protection",
          "Compliance controls and practices",
          "Infrastructure and incident response",
        ],
        backgroundColor: "#10223A",
        imageUrl: "",
        downloadUrl: "",
      },
    ],
  },
  "product-updates": {
    eyebrow: "Product Updates",
    title: "What's new",
    description:
      "Discover the latest improvements, new features, and platform updates.",
    featuredHeading: "Featured",
    featured: FEATURED.map((item, index) => ({
      id: `featured-${index + 1}`,
      title: item.title,
      description: item.description,
      imageUrl: item.art === "image" ? item.image : "",
      updateId: item.updateId ?? "",
    })),
    updates: UPDATES.map((item) => ({
      id: item.id,
      date: item.date,
      title: item.title,
      description: item.description,
      tag: item.tag,
      product: item.product as ProductArea,
      imageTitle: item.imageTitle,
      imageUrl: item.image ?? "",
    })),
  },
};
