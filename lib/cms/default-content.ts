import { FEATURED, UPDATES } from "@/app/productupdates/updates";
import type {
  CmsContentByKey,
  ProductArea,
} from "@/lib/cms/types";

export const CMS_DEFAULTS: CmsContentByKey = {
  "resource-hub": {
    title: "Resource Hub",
    description:
      "Discover the intricacies of payments with our comprehensive guides and insights. Delve into key terms and concepts prevalent in the financial technology sector to broaden your understanding and scale faster.",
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
        title: "The Anatomy of a Modern Fintech Platform: What You Need to Build and Scale",
        summary:
          "Explore the essential building blocks behind secure, scalable financial products.",
        category: "Fintech Infrastructure",
        imageUrl: "/cards/finance.png",
        imageAlt: "A modern financial technology platform",
        accentColor: "#0A58F8",
        body:
          "A modern fintech platform brings together secure infrastructure, flexible integrations, and a thoughtful customer experience.",
        externalUrl: "",
        featured: true,
        heroTitle: "The Anatomy of a\nModern Fintech Platform",
        subtitle: "What You Need to Build and Scale",
        readingTime: "8–10 minutes",
        author: "FintecConnect Editorial",
        audience: "Fintech Founders, Product Managers, Developers and Financial Institutions",
        introduction:
          "The fintech industry has evolved beyond simply providing digital access to financial services. Today's financial products are expected to deliver seamless transactions, support multiple currencies, integrate with different financial institutions and maintain strong security and compliance standards.\n\nBut behind every successful digital bank, payment application, lending platform or financial marketplace is a complex infrastructure working continuously in the background.\n\nBuilding a fintech product requires more than developing an attractive user interface or connecting a payment gateway. It requires a collection of interconnected systems that manage financial data, process transactions, maintain balances, support integrations and ensure operational reliability.\n\nUnderstanding these components is the first step towards building a financial product that can scale. In this guide, we'll explore the essential building blocks of a modern fintech platform and how they work together.",
        tableTitle: "Modern Fintech Infrastructure: Key Layers at a Glance",
        tableColumns: ["Layer", "Core Responsibility", "Scale Outcome"],
        tableRows: [
          {
            col1: "Core Banking",
            col2: "Accounts, deposits & interest",
            col3: "Reliable operational foundation",
          },
          {
            col1: "Double-Entry Ledger",
            col2: "Immutable debit & credit entries",
            col3: "Audit-ready source of truth",
            highlight: true,
          },
          {
            col1: "Multi-Currency & vIBANs",
            col2: "Cross-border balances & routing",
            col3: "Global market expansion",
          },
          {
            col1: "Treasury & Liquidity",
            col2: "Cash pooling & sweeps",
            col3: "Real-time capital visibility",
          },
          {
            col1: "Payments & Cards",
            col2: "Multi-rail routing & card issuing",
            col3: "Seamless money movement",
          },
          {
            col1: "Compliance & APIs",
            col2: "KYC/AML, webhooks & orchestration",
            col3: "Modular regulatory trust",
          },
        ],
        sections: [
          {
            id: "core-banking-infrastructure",
            title: "1. Core Banking Infrastructure",
            paragraphs: [
              "Core banking infrastructure forms the operational foundation of many financial products. It provides the systems responsible for managing customer accounts, deposits, withdrawals, financial records and other essential banking operations.",
              "Without a reliable banking foundation, financial applications may struggle to maintain accurate account information, process transactions efficiently or support growing customer demands.",
            ],
            bulletsTitle: "A modern core banking infrastructure should support:",
            bullets: [
              "Customer and account management.",
              "Account creation and configuration.",
              "Deposit and withdrawal operations.",
              "Interest and balance calculations.",
              "Multi-product financial services.",
              "Transaction processing and reconciliation.",
            ],
            closing:
              "For fintech companies, the objective is to establish a reliable foundation that can support financial services without requiring every component to be developed independently.",
          },
          {
            id: "double-entry-ledger",
            title: "2. A Reliable Double-Entry Ledger",
            paragraphs: [
              "Every financial transaction needs an accurate and traceable record. A double-entry ledger ensures that every transaction is represented through corresponding debit and credit entries, maintaining the accounting balance across the system.",
              "For example, when a customer transfers money to another account, the system must record the corresponding debit from the sender and credit to the recipient.",
            ],
            bulletsTitle: "A properly designed ledger should support:",
            bullets: [
              "Immutable transaction records.",
              "Balanced debit and credit entries.",
              "Real-time balance calculations.",
              "Transaction references and traceability.",
              "Reconciliation processes.",
              "Audit-ready financial records.",
            ],
            closing:
              "The ledger acts as the financial source of truth, helping organisations maintain consistency across their financial operations.",
          },
          {
            id: "multi-currency-accounts",
            title: "3. Multi-Currency Accounts and Virtual IBANs",
            paragraphs: [
              "As financial products expand across markets, supporting multiple currencies becomes increasingly important. A multi-currency account infrastructure allows users and businesses to hold and manage balances in different currencies within a unified financial experience.",
              "Virtual IBANs (International Bank Account Numbers) can also help businesses identify and route incoming payments through dedicated account identifiers, depending on the underlying banking provider and supported markets.",
            ],
            bulletsTitle: "Important capabilities include:",
            bullets: [
              "Multi-currency account creation.",
              "Currency-specific balances.",
              "Virtual IBAN provisioning.",
              "Multi-jurisdiction deposit account support.",
              "Currency conversion integrations.",
              "Cross-border payment support.",
            ],
            closing:
              "These capabilities can help fintech businesses serve customers operating across different markets. However, availability and functionality depend on banking partners, licensing arrangements and the supported financial infrastructure.",
          },
          {
            id: "treasury-and-liquidity",
            title: "4. Treasury and Liquidity Management",
            paragraphs: [
              "Managing money across multiple accounts, currencies and financial institutions introduces operational complexity. Treasury management helps organisations monitor and manage their available funds, liquidity positions and financial resources.",
            ],
            bulletsTitle: "A modern treasury infrastructure may include:",
            bullets: [
              "Cash position monitoring.",
              "Automated liquidity sweeps.",
              "Cash pooling.",
              "Multi-bank balance monitoring.",
              "Currency exposure management.",
              "Yield and liquidity analysis.",
            ],
            closing:
              "For fintech businesses, effective treasury management helps improve visibility into available funds and supports more informed financial decisions.",
          },
          {
            id: "payment-infrastructure",
            title: "5. Payment Infrastructure and Processing",
            paragraphs: [
              "Payments are central to most fintech products. Whether a platform supports domestic transfers, international payments, card transactions or merchant payments, it needs reliable systems to initiate, process, route and track transactions.",
              "Payment infrastructure connects financial applications with the networks and providers responsible for moving money.",
            ],
            bulletsTitle: "Key capabilities include:",
            bullets: [
              "Domestic and international payment processing.",
              "Multiple payment rail support.",
              "Payment routing and orchestration.",
              "Transaction status monitoring.",
              "Settlement management.",
              "Payment reconciliation.",
              "Failed transaction handling.",
            ],
            closing:
              "Rather than depending on a single payment connection, a flexible payment infrastructure can support multiple providers and routing options as business requirements evolve.",
            ctaLabel: "Explore FintecConnect Architecture",
            ctaUrl: "/HowItWorks",
          },
          {
            id: "cards-and-wallet",
            title: "6. Cards and Wallet Infrastructure",
            paragraphs: [
              "Digital wallets and payment cards have become essential components of many modern financial experiences. A fintech platform may need to support virtual cards, physical card issuance, wallet provisioning and transaction controls.",
            ],
            bulletsTitle: "This infrastructure can include:",
            bullets: [
              "Virtual and physical card management.",
              "Card issuance integrations.",
              "Spending limits and controls.",
              "Card lifecycle management.",
              "Tokenised wallet provisioning.",
              "Wallet-to-wallet transfers.",
              "Real-time transaction monitoring.",
            ],
            closing:
              "These capabilities allow businesses to introduce payment experiences that align with their products and customer needs.",
          },
          {
            id: "compliance-identity-fraud",
            title: "7. Compliance, Identity and Fraud Prevention",
            paragraphs: [
              "Trust is fundamental to financial services. Fintech platforms must establish processes for verifying customers, monitoring suspicious activities and meeting applicable regulatory requirements. Compliance and risk infrastructure helps organisations manage these responsibilities.",
            ],
            bulletsTitle: "Essential capabilities include:",
            bullets: [
              "Know Your Customer (KYC) verification.",
              "Anti-Money Laundering (AML) monitoring.",
              "Customer identity verification.",
              "Sanctions screening.",
              "Fraud detection and monitoring.",
              "Suspicious transaction alerts.",
              "Audit trails and compliance reporting.",
            ],
            closing:
              "Compliance requirements vary depending on the business model, operating jurisdictions and regulatory permissions. Integrating appropriate compliance tools early can help reduce operational risks as a financial product grows.",
          },
          {
            id: "apis-and-integrations",
            title: "8. APIs and Financial Integrations",
            paragraphs: [
              "Modern fintech platforms rarely operate in isolation. They depend on connections with banking providers, payment processors, identity verification services, financial data providers and other external systems. APIs provide the communication layer that allows these services to exchange information and perform operations.",
            ],
            bulletsTitle: "A scalable integration architecture should support:",
            bullets: [
              "Secure API authentication.",
              "Webhook event handling.",
              "Third-party service connections.",
              "API monitoring and logging.",
              "Error handling and retries.",
              "Sandbox and testing environments.",
              "Version management.",
            ],
            closing:
              "A well-structured integration layer makes it easier to introduce new providers and extend platform capabilities without rebuilding the entire system.",
          },
          {
            id: "modular-architecture",
            title: "9. Modular Architecture: Building for Growth",
            paragraphs: [
              "One of the biggest challenges in fintech development is creating systems that can evolve as business requirements change. A modular architecture allows different financial capabilities to operate as connected components rather than one tightly coupled system.",
            ],
            bulletsTitle: "For example, a fintech company launching a digital wallet may initially require:",
            bullets: [
              "Account infrastructure.",
              "Ledger management.",
              "Payment processing.",
              "KYC verification.",
            ],
            closing:
              "As the business grows, it may introduce cards, multi-currency accounts, lending or treasury management. With a modular approach, additional capabilities can be introduced without redesigning the entire financial platform. This provides flexibility, improves maintainability and allows product teams to focus on the capabilities most relevant to their business.",
          },
          {
            id: "bringing-everything-together",
            title: "10. Bringing Everything Together",
            paragraphs: [
              "A modern fintech platform is not defined by a single technology or financial service. It is the combination of multiple systems working together to deliver reliable financial experiences.",
            ],
            bulletsTitle: "Consider a digital banking product as an example:",
            bullets: [
              "A customer completes identity verification.",
              "The banking infrastructure provisions an account.",
              "The ledger maintains the customer's financial records.",
              "Payment infrastructure enables transfers.",
              "Treasury systems help monitor available liquidity.",
              "Risk and compliance systems monitor activity.",
              "APIs connect the application to external financial providers.",
            ],
            closing:
              "Each component performs a different responsibility, but they must work together seamlessly. This is why infrastructure architecture should be considered from the earliest stages of fintech product development.",
          },
        ],
        callout: {
          title: "How FintecConnect Helps",
          intro:
            "Building a fintech platform from the ground up can involve coordinating multiple financial systems, integrations, development resources and infrastructure providers. FintecConnect provides a modular approach to designing and assembling the financial capabilities behind modern fintech products.",
          listTitle: "Through its platform, teams can explore and configure capabilities such as:",
          items: [
            {
              label: "Multi-Currency Accounts & vIBANs",
              text: "Build products around multi-currency account structures and virtual account identifiers.",
            },
            {
              label: "Treasury & Liquidity Management",
              text: "Access capabilities for liquidity monitoring, cash management and treasury operations.",
            },
            {
              label: "Double-Entry Ledger Core",
              text: "Establish the accounting foundation for accurate and traceable financial transactions.",
            },
            {
              label: "Global Payments Infrastructure",
              text: "Explore payment orchestration and multi-rail payment capabilities.",
            },
            {
              label: "KYC, AML & Regulatory Compliance",
              text: "Integrate identity verification and compliance capabilities.",
            },
            {
              label: "White-label Studio",
              text: "Design branded financial application experiences.",
            },
            {
              label: "Connectors & Integrations",
              text: "Connect your financial product with external services and infrastructure providers.",
            },
          ],
          closing:
            "With a modular platform approach, teams can focus on selecting the capabilities they need, designing their products and bringing their financial experiences together.",
        },
        conclusion:
          "The future of fintech belongs to products built on reliable, flexible and scalable infrastructure. From banking engines and ledgers to payment networks, treasury systems and compliance tools, every component plays a role in delivering dependable financial services.\n\nThe most effective approach is to understand these building blocks early, choose an architecture that supports future growth and build with the flexibility to adapt as business needs evolve.",
        ctaBanner: {
          title: "Ready to build your next financial product?",
          description:
            "Explore how FintecConnect can help you bring your financial infrastructure and product experience together.",
          buttonLabel: "Explore FintecConnect",
          buttonUrl: "/signup",
        },
        faqHeading: "Frequently Asked Questions About Fintech Infrastructure",
        faqs: [
          {
            question: "1. Why is a double-entry ledger important for fintech platforms?",
            answer:
              "A double-entry ledger guarantees that every debit has a corresponding credit, providing immutable, audit-ready records and real-time balance accuracy as transaction volume grows.",
          },
          {
            question: "2. When should a fintech adopt multi-currency accounts and vIBANs?",
            answer:
              "Teams typically adopt multi-currency accounts and vIBANs when expanding across borders, accepting international collections, or serving businesses operating in multiple currencies.",
          },
          {
            question: "3. How does modular architecture speed up product launches?",
            answer:
              "Modular architecture lets teams launch with the exact financial capabilities they need today—such as accounts, ledger, and KYC—and add cards, treasury, or new payment rails later without rebuilding.",
          },
        ],
        sidebarCard: {
          title: "Modular Fintech Infrastructure for Scale",
          imageUrl: "/moduleimages/corebanking.png",
          caption: "FintecConnect Platform",
          buttonLabel: "Explore",
          buttonUrl: "/HowItWorks",
        },
      },
      {
        id: "core-banking-and-baas",
        slug: "core-banking-and-baas",
        title: "Core Banking vs. Banking-as-a-Service: Understanding the Difference",
        summary:
          "Understand the platform choices that shape a digital banking product.",
        category: "Guides",
        imageUrl: "/moduleimages/corebanking.png",
        imageAlt: "Core banking platform illustration",
        accentColor: "#0A58F8",
        body:
          "Compare common banking platform approaches, the capabilities they provide, and the questions to ask when evaluating a partner.",
        externalUrl: "",
        featured: true,
        heroTitle: "Core Banking vs.\nBanking-as-a-Service",
        subtitle: "Understanding the Difference",
        readingTime: "6–8 minutes",
        author: "FintecConnect Editorial",
        audience: "Fintech Founders, CTOs and Product Leads",
        introduction:
          "When launching a digital banking product, one of the first architectural decisions teams face is choosing between a core banking engine and a Banking-as-a-Service (BaaS) provider. Both play vital roles, but they solve different problems depending on your licensing strategy, control requirements, and speed to market.",
      },
      {
        id: "real-time-ledger",
        slug: "real-time-ledger",
        title: "Why Every Fintech Needs a Reliable Double-Entry Ledger",
        summary:
          "A practical introduction to accurate, transparent transaction records.",
        category: "E-books",
        imageUrl: "/moduleimages/realtimeledger.png",
        imageAlt: "Real-time ledger illustration",
        accentColor: "#FF7816",
        body:
          "Learn how a real-time ledger can help teams keep balances consistent, investigate activity, and build reliable financial workflows.",
        externalUrl: "",
        featured: true,
        heroTitle: "Why Every Fintech Needs a\nReliable Double-Entry Ledger",
        subtitle: "Building an Audit-Ready Source of Truth",
        readingTime: "5–7 minutes",
        author: "FintecConnect Editorial",
        audience: "Backend Engineers, Finance Teams and Founders",
        introduction:
          "Accurate balances are the backbone of trust in any financial product. A double-entry ledger ensures every movement of funds is balanced, traceable, and immutable—making reconciliation and audits dramatically simpler as your transaction volume grows.",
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
        accentColor: "#FF7816",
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
