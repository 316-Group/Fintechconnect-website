// Glossary content. Add a term by appending an entry: it's sorted and grouped by
// first character automatically, and the A–Z bar enables its letter.

export type GlossaryCategory =
  | "Payment Industry Term"
  | "Banking"
  | "Cards"
  | "Compliance"
  | "Crypto"
  | "Developer"
  | "Platform"
  | "Security & Privacy"
  | "Fintech";

export type GlossaryTerm = {
  term: string;
  category: GlossaryCategory;
  definition: string;
};

export const TERMS: GlossaryTerm[] = [
  {
    term: "3DS (3-D Secure)",
    category: "Payment Industry Term",
    definition:
      "An authentication protocol for online card payments that adds a verification step between the cardholder and their issuing bank, such as a one-time passcode or a banking-app approval. It reduces fraud and usually shifts liability for fraudulent chargebacks from the merchant to the issuer.",
  },
  {
    term: "ACH (Automated Clearing House)",
    category: "Payment Industry Term",
    definition:
      "A network for processing electronic bank transfers, usually in batches rather than as individually settled real-time transactions. In the United States, the ACH Network carries payroll, bill payments and direct debits under rules administered by NACHA; transfers are cheaper than card or wire payments but often take one to two business days to settle. Other countries run their own automated clearing houses, which share the name but have different rules, timings and participants.",
  },
  {
    term: "AML (Anti-Money Laundering)",
    category: "Compliance",
    definition:
      "The laws, controls and processes institutions use to detect and prevent criminals from disguising illegally obtained funds as legitimate income. AML programmes combine customer due diligence, transaction monitoring, sanctions screening and suspicious activity reporting.",
  },
  {
    term: "API (Application Programming Interface)",
    category: "Developer",
    definition:
      "A defined set of endpoints and rules that lets one piece of software request data or actions from another. FintecConnect modules such as accounts, payments and cards are exposed through APIs so they can be connected to your own technology stack.",
  },
  {
    term: "Authorisation",
    category: "Cards",
    definition:
      "The real-time check that happens when a card is used: the issuer confirms the card is valid, the account has enough funds and the transaction passes its controls, then approves or declines it. Approved funds are held until the transaction is settled.",
  },
  {
    term: "BaaS (Banking-as-a-Service)",
    category: "Banking",
    definition:
      "A model in which licensed banking infrastructure, such as accounts, payments and cards, is offered through APIs so that non-bank businesses can embed financial products in their own customer experience.",
  },
  {
    term: "BIN (Bank Identification Number)",
    category: "Cards",
    definition:
      "The first six to eight digits of a payment card number. The BIN identifies the issuing institution, card network and card type, and is used to route transactions and apply risk rules.",
  },
  {
    term: "Chargeback",
    category: "Payment Industry Term",
    definition:
      "A reversal of a card payment initiated by the cardholder's issuer, usually after a dispute over fraud, non-delivery or an incorrect charge. The funds are pulled back from the merchant, who can submit evidence to contest it.",
  },
  {
    term: "Core Banking",
    category: "Banking",
    definition:
      "The central system that runs a bank's essential operations: opening and managing accounts, posting transactions, calculating interest and fees, and maintaining balances in real time across products and currencies.",
  },
  {
    term: "Custody",
    category: "Crypto",
    definition:
      "The safekeeping of digital assets and the private keys that control them. Custody can be held by a regulated third party (custodial) or by the asset owner themselves (non-custodial or self-custody).",
  },
  {
    term: "Double-Entry Accounting",
    category: "Banking",
    definition:
      "A bookkeeping method in which every transaction is recorded as at least one debit and one equal credit, so the books always balance. It is the foundation of a reliable ledger and makes errors and discrepancies easier to trace.",
  },
  {
    term: "EMI (Electronic Money Institution)",
    category: "Compliance",
    definition:
      "A firm authorised to issue electronic money and provide payment services, such as e-wallets and prepaid cards. EMIs must safeguard customer funds but cannot lend them out the way a bank can.",
  },
  {
    term: "Faster Payments (FPS)",
    category: "Payment Industry Term",
    definition:
      "The UK's real-time payment scheme, which moves money between participating bank accounts within seconds, 24 hours a day, seven days a week.",
  },
  {
    term: "FX (Foreign Exchange)",
    category: "Payment Industry Term",
    definition:
      "The conversion of one currency into another. In payments and treasury, FX covers the exchange rate applied, any markup or fee, and the timing of the conversion, which together affect the final amount received.",
  },
  {
    term: "IBAN (International Bank Account Number)",
    category: "Banking",
    definition:
      "A standardised account identifier, made up of a country code, check digits and a domestic account number, used to route cross-border payments accurately and reduce errors.",
  },
  {
    term: "Idempotency",
    category: "Developer",
    definition:
      "The property that repeating the same request produces the same result. Payment APIs use idempotency keys so that a retried request, for example after a timeout, doesn't create a duplicate payment.",
  },
  {
    term: "Interchange Fee",
    category: "Cards",
    definition:
      "A fee paid by the merchant's acquiring bank to the cardholder's issuing bank on each card transaction. Rates are set by the card networks and vary by card type, region and transaction channel.",
  },
  {
    term: "KYB (Know Your Business)",
    category: "Compliance",
    definition:
      "The due-diligence process for verifying a business customer: confirming its registration and legal status, identifying its directors and ultimate beneficial owners, and assessing its risk profile.",
  },
  {
    term: "KYC (Know Your Customer)",
    category: "Compliance",
    definition:
      "The process of verifying an individual customer's identity and assessing their risk before and during the relationship, typically using identity documents, biometric checks, address verification and screening against watchlists.",
  },
  {
    term: "Ledger",
    category: "Banking",
    definition:
      "The authoritative record of every financial transaction and resulting balance. A real-time ledger updates balances the moment a transaction happens and keeps an immutable audit trail of every change.",
  },
  {
    term: "Liquidity",
    category: "Banking",
    definition:
      "How readily an institution can meet its payment obligations with the cash and easily convertible assets it holds. Treasury teams monitor and forecast liquidity across currencies and accounts.",
  },
  {
    term: "MCC (Merchant Category Code)",
    category: "Cards",
    definition:
      "A four-digit code that card networks assign to a merchant based on the type of goods or services it sells. Issuers use MCCs to apply spending controls, rewards and risk rules.",
  },
  {
    term: "Neobank",
    category: "Banking",
    definition:
      "A digital-only bank or financial services provider with no physical branches, offering accounts, cards and payments primarily through a mobile app.",
  },
  {
    term: "Open Banking",
    category: "Payment Industry Term",
    definition:
      "A framework that lets customers securely share their bank data with, and initiate payments through, authorised third-party providers using APIs, with the customer's explicit consent.",
  },
  {
    term: "PCI DSS",
    category: "Compliance",
    definition:
      "The Payment Card Industry Data Security Standard: a set of security requirements for any organisation that stores, processes or transmits cardholder data.",
  },
  {
    term: "PSP (Payment Service Provider)",
    category: "Payment Industry Term",
    definition:
      "A company that enables businesses to accept and make payments across methods such as cards, bank transfers and wallets, handling the connections to banks, card networks and other payment rails.",
  },
  {
    term: "Reconciliation",
    category: "Banking",
    definition:
      "The process of matching internal transaction records against external statements, such as bank, card network or processor reports, to confirm that balances agree and to investigate any differences.",
  },
  {
    term: "Sandbox",
    category: "Developer",
    definition:
      "An isolated test environment that mirrors production APIs with simulated money and data, so teams can build and test integrations without moving real funds.",
  },
  {
    term: "Sanctions Screening",
    category: "Compliance",
    definition:
      "Checking customers, counterparties and transactions against government and international sanctions lists to make sure an institution doesn't deal with restricted individuals, entities or countries.",
  },
  {
    term: "SEPA (Single Euro Payments Area)",
    category: "Payment Industry Term",
    definition:
      "A payment-integration initiative that lets euro transfers and direct debits across participating European countries be made under the same rules, speed and cost as domestic payments.",
  },
  {
    term: "Settlement",
    category: "Payment Industry Term",
    definition:
      "The final transfer of funds between the institutions involved in a transaction, which completes the payment. Settlement can happen in real time or in batches after authorisation and clearing.",
  },
  {
    term: "Stablecoin",
    category: "Crypto",
    definition:
      "A cryptocurrency designed to keep a stable value by being pegged to a reference asset, most often a fiat currency such as the US dollar, and backed by reserves or managed by an algorithm.",
  },
  {
    term: "SWIFT",
    category: "Payment Industry Term",
    definition:
      "The global messaging network that banks use to send secure, standardised instructions for international transfers. SWIFT carries payment messages; the funds themselves move through correspondent bank accounts.",
  },
  {
    term: "Tokenisation",
    category: "Cards",
    definition:
      "Replacing sensitive data, such as a card number, with a unique substitute value (a token) that is useless if stolen. Tokens are used for mobile wallets, stored cards and recurring payments.",
  },
  {
    term: "Transaction Monitoring",
    category: "Compliance",
    definition:
      "Continuous analysis of customer transactions against rules and risk models to detect unusual or suspicious activity, such as possible fraud or money laundering, and flag it for review.",
  },
  {
    term: "Treasury Management",
    category: "Banking",
    definition:
      "Managing an organisation's cash, liquidity, FX exposure and funding across accounts and currencies, including cash positioning, forecasting and executing transfers.",
  },
  {
    term: "Virtual Account",
    category: "Banking",
    definition:
      "A sub-account number linked to a single physical account, used to receive and identify payments from specific customers or purposes, which makes reconciliation automatic.",
  },
  {
    term: "Wallet-as-a-Service",
    category: "Banking",
    definition:
      "Infrastructure that lets businesses offer digital wallets to their customers, for storing value, sending and receiving funds and paying, without building the underlying ledger and payment connections themselves.",
  },
  {
    term: "Webhook",
    category: "Developer",
    definition:
      "An automatic HTTP notification sent from one system to another when an event occurs, such as a payment settling or a card being authorised, so the receiving system can react in real time without polling.",
  },
  {
    term: "White-Label",
    category: "Banking",
    definition:
      "A product built by one company and rebranded by another as its own. White-label banking apps and portals let institutions launch quickly under their own brand.",
  },
  {
    term: "Composable Platform",
    category: "Platform",
    definition:
      "A platform made from interoperable capabilities that an institution can select, configure and combine instead of adopting one fixed product stack. FintecConnect uses this model across banking, ledger, payments, cards, wallets, treasury, compliance, fraud, channels and connectors.",
  },
  {
    term: "Modular Architecture",
    category: "Platform",
    definition:
      "An architecture in which distinct business capabilities are separated into modules with defined responsibilities, interfaces, dependencies and operational controls. A module can be activated, configured, extended or replaced without redesigning the entire platform.",
  },
  {
    term: "Control Plane",
    category: "Platform",
    definition:
      "The protected part of the platform used to configure and govern tenants, programs, environments, modules, roles, rules, workflows, provider routing and feature access. It controls how the product is assembled; it is separate from the financial services that execute customer and operational activity.",
  },
  {
    term: "Institution Platform",
    category: "Platform",
    definition:
      "The protected FintecConnect workspace where an institution configures programs, modules, customers, financial workflows, compliance operations, fraud controls, connectors, reports and access. It is distinct from the public marketing website and from the end-customer white-label channels.",
  },
  {
    term: "Organization",
    category: "Platform",
    definition:
      "The contracted client or institutional group represented in the platform. An organization may manage more than one tenant, program or environment.",
  },
  {
    term: "Tenant",
    category: "Platform",
    definition:
      "The primary data and configuration isolation boundary for an institution within a multi-tenant platform. Tenant-scoped data, credentials, limits, workflows and operations must not be accessible to another tenant.",
  },
  {
    term: "Program",
    category: "Platform",
    definition:
      "A defined financial proposition operated under a tenant. A program can have its own brand, products, customers, providers, responsibility model, policies, limits and ledger boundary.",
  },
  {
    term: "Environment",
    category: "Platform",
    definition:
      "A separated runtime context such as development, sandbox, staging or production. Environments use separate credentials, endpoints, data-handling rules and operational controls.",
  },
  {
    term: "Module Entitlement",
    category: "Platform",
    definition:
      "The permission or commercial configuration that determines which module a tenant or program may use, in which environment and under which conditions. Entitlement does not by itself prove that the underlying capability is live or production-ready.",
  },
  {
    term: "Reference Proposition",
    category: "Platform",
    definition:
      "A deliberately scoped example of an institution, product, activity, customer group, jurisdiction, funds flow, module set, provider model, ledger boundary and control model used to design and test a first implementation.",
  },
  {
    term: "Configuration-Led Product Assembly",
    category: "Platform",
    definition:
      "Building a financial product primarily by selecting and configuring modules, rules, workflows, branding, limits, roles and provider connections before writing bespoke code.",
  },
  {
    term: "Code-First Build",
    category: "Platform",
    definition:
      "A FintecConnect delivery approach that uses APIs, events, SDKs and developer tooling to integrate modules into an institution's own technology stack and customer experience. This is a platform build method, not a regulatory classification.",
  },
  {
    term: "Low-Code Build",
    category: "Platform",
    definition:
      "A FintecConnect delivery approach that uses guided configuration, reusable workflows, platform controls and visual or structured setup to assemble a product with less bespoke code where the use case permits.",
  },
  {
    term: "White-Label Channel",
    category: "Platform",
    definition:
      "A customer-facing web or mobile experience supplied by one platform and branded, configured and presented by another institution. The institution owns the customer relationship and approved brand experience; the underlying platform supplies configurable capabilities.",
  },
  {
    term: "Theme Builder",
    category: "Platform",
    definition:
      "A configuration capability for defining an institution's visual identity across supported customer or institution-facing interfaces, including colours, typography, spacing, components and other approved design tokens.",
  },
  {
    term: "UI Library",
    category: "Platform",
    definition:
      "A reusable set of interface components, patterns and interaction rules used to create consistent web and mobile experiences. A UI library is not the same as a complete customer portal or application.",
  },
  {
    term: "Feature Flag",
    category: "Platform",
    definition:
      "A controlled configuration switch that enables, disables or limits a feature for a tenant, program, environment, user group or release. Feature flags should have an owner, scope, status and change history.",
  },
  {
    term: "Provider Abstraction",
    category: "Platform",
    definition:
      "A design approach in which FintecConnect exposes a stable domain contract while provider-specific endpoints, payloads, status codes and failure behavior remain inside a connector adapter.",
  },
  {
    term: "Connector Adapter",
    category: "Platform",
    definition:
      "The integration component that translates between a FintecConnect module contract and a specific external provider's API, file format, webhook model, authentication method or operational process.",
  },
  {
    term: "Connector Hub",
    category: "Platform",
    definition:
      "The platform capability for discovering, configuring, routing, observing, versioning and operating external provider connections. It can include provider metadata, credentials, webhooks, health, certification and partner workflows.",
  },
  {
    term: "Partner Ecosystem",
    category: "Platform",
    definition:
      "The network and operating model around external providers that supply banking rails, payment services, card processing, identity, compliance data, custody, blockchain analytics, messaging or other specialist capabilities. A listed or planned partner is not necessarily contracted, integrated or available in every jurisdiction.",
  },
  {
    term: "Developer Ecosystem",
    category: "Platform",
    definition:
      "The tools and resources that allow technical teams to build with FintecConnect, including API documentation, sandbox access, credentials, events, webhooks, logs, samples, SDKs where available and change information.",
  },
  {
    term: "SDK (Software Development Kit)",
    category: "Developer",
    definition:
      "A software development kit containing libraries, helpers, examples and documentation that make it easier to integrate with a platform or API.",
  },
  {
    term: "Event",
    category: "Developer",
    definition:
      "A record that something happened in a system, such as a payment being authorised, a ledger posting being created or a case changing state. Events allow other components to react without directly coupling every workflow to the originating service.",
  },
  {
    term: "Event-Driven Architecture",
    category: "Developer",
    definition:
      "An architecture in which services communicate through events as well as direct requests. It supports asynchronous workflows, but requires explicit rules for ordering, duplication, retries, failure and eventual consistency.",
  },
  {
    term: "Idempotency Key",
    category: "Developer",
    definition:
      "A client-supplied reference that lets a platform recognise a retry of the same intended operation and return the original result instead of creating another side effect. It is especially important for payments, postings, transfers and provider calls.",
  },
  {
    term: "Rate Limit",
    category: "Developer",
    definition:
      "A rule that restricts how many requests a user, client, tenant, provider or network address may make within a period. Rate limits protect availability, manage fair use and reduce abuse.",
  },
  {
    term: "OAuth 2.0",
    category: "Developer",
    definition:
      "An authorization framework that allows an application to obtain limited access to a protected resource without receiving the user's password. The exact grant, scopes and token handling must match the platform's security model.",
  },
  {
    term: "OpenID Connect",
    category: "Developer",
    definition:
      "An identity layer built on OAuth 2.0 that allows an application to verify a user's identity and obtain basic profile claims through an identity provider.",
  },
  {
    term: "API Key",
    category: "Developer",
    definition:
      "A credential used to identify an application or integration when calling an API. API keys should be scoped, rotated, protected and separated by environment; they should not be treated as a complete replacement for user authentication.",
  },
  {
    term: "Service Account",
    category: "Developer",
    definition:
      "A non-human identity used by software or an operational process to access defined platform resources. Service accounts require ownership, least-privilege permissions, rotation and auditability.",
  },
  {
    term: "Production Environment",
    category: "Developer",
    definition:
      "The authorised runtime environment used for real customer, financial or regulated activity. It requires approved identity, tenancy, data protection, monitoring, recovery, support and release controls.",
  },
  {
    term: "Observability",
    category: "Developer",
    definition:
      "The ability to understand system behavior through logs, metrics, traces, events, alerts and operational context. In financial workflows, observability should connect a customer action to provider calls, ledger effects, decisions and evidence.",
  },
  {
    term: "Service-Level Objective",
    category: "Developer",
    definition:
      "A target for a measurable service outcome, such as availability, latency, recovery time or processing timeliness. An objective needs a defined measurement method, scope and period.",
  },
  {
    term: "Runbook",
    category: "Developer",
    definition:
      "A documented set of instructions for operating, investigating, recovering or escalating a known service or control scenario.",
  },
  {
    term: "Account",
    category: "Banking",
    definition:
      "A financial record associated with a customer, business, institution or program that can hold value, receive entries or initiate financial activity under defined rules.",
  },
  {
    term: "Available Balance",
    category: "Banking",
    definition:
      "The amount that can currently be used for a permitted action after considering booked funds, holds, pending activity, limits and other restrictions. It may differ from the ledger or current balance.",
  },
  {
    term: "Current Balance",
    category: "Banking",
    definition:
      "The balance calculated from the account's recognised financial entries under the relevant product rules. The meaning of “current” must be defined because some systems distinguish pending and booked activity.",
  },
  {
    term: "Available Funds",
    category: "Banking",
    definition:
      "The portion of value that can be used for a specific transaction after applying holds, pending debits, limits, restrictions and settlement conditions.",
  },
  {
    term: "Hold",
    category: "Banking",
    definition:
      "A temporary reservation or restriction on funds that reduces what can be spent or transferred without yet becoming a final booked debit. Card authorisations commonly create holds.",
  },
  {
    term: "Pending Transaction",
    category: "Banking",
    definition:
      "A transaction that has been received or initiated but has not reached its final booked, settled, failed, returned or reversed state.",
  },
  {
    term: "Booked Transaction",
    category: "Banking",
    definition:
      "A transaction whose financial effect has been recorded in the authoritative accounting or ledger boundary.",
  },
  {
    term: "Reversal",
    category: "Banking",
    definition:
      "A new financial action that cancels or offsets an earlier transaction or posting after the original action has been recorded. A reversal should preserve the original entry and its relationship to the correcting entry.",
  },
  {
    term: "Return",
    category: "Payment Industry Term",
    definition:
      "A payment or transfer sent back because it could not complete, was rejected, or was returned under the applicable rail or product rules. A return is not always the same as a refund or a reversal.",
  },
  {
    term: "Refund",
    category: "Payment Industry Term",
    definition:
      "A payment made back to a customer or payer to return all or part of a completed purchase or transaction.",
  },
  {
    term: "Dispute",
    category: "Payment Industry Term",
    definition:
      "A formal challenge to a transaction, often raised by a customer, merchant, issuer, acquirer or payment provider. A dispute may lead to evidence review, a chargeback, a refund or another outcome.",
  },
  {
    term: "Chart of Accounts",
    category: "Banking",
    definition:
      "The structured list of accounting accounts used to classify postings, balances, fees, liabilities, assets, revenue and other financial effects.",
  },
  {
    term: "Sub-Ledger",
    category: "Banking",
    definition:
      "A detailed ledger for a product, customer group, wallet, card program, currency, asset or operational domain whose totals reconcile to a controlling general ledger or accounting boundary.",
  },
  {
    term: "Reconciliation Break",
    category: "Banking",
    definition:
      "A difference between two records that should agree, such as an internal ledger and a bank, processor, card scheme or provider statement. A break requires investigation, classification, ownership and resolution evidence.",
  },
  {
    term: "Settlement Account",
    category: "Payment Industry Term",
    definition:
      "An account used to settle obligations between participants in a payment or financial system. It may be held with a bank, central bank or other approved settlement agent depending on the system.",
  },
  {
    term: "Clearing",
    category: "Payment Industry Term",
    definition:
      "The process of transmitting, validating, matching and calculating obligations arising from payment instructions before final settlement. Clearing and settlement are separate stages.",
  },
  {
    term: "Finality",
    category: "Payment Industry Term",
    definition:
      "The point at which a transfer or settlement is considered complete and irrevocable under the rules of the relevant payment or settlement system. The definition depends on the rail and governing rules.",
  },
  {
    term: "Payment Rail",
    category: "Payment Industry Term",
    definition:
      "The network, scheme, system or infrastructure through which a payment instruction is transmitted, processed, cleared and settled, such as a card network, bank-transfer system or mobile-money rail.",
  },
  {
    term: "Payment Orchestration",
    category: "Payment Industry Term",
    definition:
      "The coordinated routing, sequencing, retry, fallback, status normalization and reconciliation of payment requests across multiple providers or payment rails.",
  },
  {
    term: "Acquirer",
    category: "Cards",
    definition:
      "A financial institution or payment provider that acquires transactions for a merchant and connects the merchant to a card scheme or payment network. The exact responsibilities vary by market and arrangement.",
  },
  {
    term: "Issuer",
    category: "Cards",
    definition:
      "The institution that issues a payment card, account, wallet or other financial instrument and manages the associated customer or program relationship under the applicable arrangement.",
  },
  {
    term: "Card Scheme",
    category: "Cards",
    definition:
      "The network and operating rules that enable card transactions between issuers, acquirers, merchants and other participants.",
  },
  {
    term: "Merchant of Record",
    category: "Payment Industry Term",
    definition:
      "The entity recognised as the seller or contracting merchant for a transaction. This role may carry responsibility for customer terms, refunds, disputes, tax, settlement and regulatory obligations.",
  },
  {
    term: "Safeguarding",
    category: "Compliance",
    definition:
      "The arrangements used to protect customer funds held by a payment or e-money institution, normally by separating or otherwise protecting those funds under applicable law and regulatory rules. The exact requirement is jurisdiction- and licence-specific.",
  },
  {
    term: "E-Money",
    category: "Banking",
    definition:
      "Electronically stored monetary value representing a claim on the issuer, accepted by persons other than the issuer and issued against received funds, subject to the applicable legal definition.",
  },
  {
    term: "ISO 20022",
    category: "Payment Industry Term",
    definition:
      "An international standard for structured financial messages. It defines message models and data components; it is not itself a payment rail or a guarantee that two systems are operationally interoperable.",
  },
  {
    term: "Cardholder Data",
    category: "Cards",
    definition:
      "For PCI DSS purposes, cardholder data includes at least the full primary account number and may include the cardholder name, expiration date or service code.",
  },
  {
    term: "PAN (Primary Account Number)",
    category: "Cards",
    definition:
      "The unique payment-card number that identifies the issuer and cardholder account. It is commonly abbreviated as PAN.",
  },
  {
    term: "Sensitive Authentication Data",
    category: "Cards",
    definition:
      "Security-related payment-card data such as full track data, card-verification codes or PIN data. PCI DSS places special restrictions on how this data is handled and stored.",
  },
  {
    term: "Cardholder Data Environment",
    category: "Cards",
    definition:
      "The people, processes and system components that store, process or transmit cardholder data or sensitive authentication data, plus connected components with unrestricted access to those systems.",
  },
  {
    term: "Card Verification Code (CVV / CVC / CID)",
    category: "Cards",
    definition:
      "The three- or four-digit value printed on a payment card, known by names such as CVV, CVC, CID or CVN depending on the payment brand. It is used as one signal in payment authentication and fraud controls, and it is not the same as the card PIN.",
  },
  {
    term: "POS (Point of Sale)",
    category: "Cards",
    definition:
      "The physical or digital place where a merchant accepts payment from a customer, including related hardware, software and payment-entry components.",
  },
  {
    term: "CP (Card-Present Transaction)",
    category: "Cards",
    definition:
      "A card transaction where the payment instrument is presented to a merchant or payment terminal, normally using chip, contactless or magnetic-stripe technology.",
  },
  {
    term: "CNP (Card-Not-Present Transaction)",
    category: "Cards",
    definition:
      "A transaction where the card is not physically presented, such as an online, in-app, mail-order or telephone transaction. These transactions require additional authentication and fraud controls.",
  },
  {
    term: "Tokenized Card Data",
    category: "Cards",
    definition:
      "A substitute value used in place of a sensitive card number. Tokenization reduces the exposure of the original data, but its security and PCI scope depend on the token service and implementation.",
  },
  {
    term: "Payment Authentication",
    category: "Cards",
    definition:
      "The process of verifying that a payment request or cardholder is genuine before approving a transaction. It is distinct from authorization, which determines whether the transaction may proceed.",
  },
  {
    term: "SCA (Strong Customer Authentication)",
    category: "Security & Privacy",
    definition:
      "A customer-authentication approach that uses two or more independent factors from knowledge, possession or inherence. The exact legal definition and exemptions depend on the applicable jurisdiction.",
  },
  {
    term: "CDD (Customer Due Diligence)",
    category: "Compliance",
    definition:
      "The process of identifying and verifying a customer, identifying beneficial owners where relevant, understanding the purpose and intended nature of the relationship, and carrying out ongoing monitoring based on risk. FATF treats CDD as a core preventive measure.",
  },
  {
    term: "EDD (Enhanced Due Diligence)",
    category: "Compliance",
    definition:
      "Additional customer or business checks applied where the risk is higher. It can include deeper ownership analysis, source-of-funds or source-of-wealth evidence, senior approval and more frequent review.",
  },
  {
    term: "Simplified Due Diligence",
    category: "Compliance",
    definition:
      "Reduced measures permitted in some circumstances where a lower-risk relationship has been established and local rules allow it. It is not a general exemption from understanding the customer or monitoring risk.",
  },
  {
    term: "UBO (Ultimate Beneficial Owner)",
    category: "Compliance",
    definition:
      "The natural person who ultimately owns or controls a customer or legal person, or on whose behalf a transaction is conducted. A legal person cannot itself be the ultimate beneficial owner.",
  },
  {
    term: "PEP (Politically Exposed Person)",
    category: "Compliance",
    definition:
      "A person who is or has been entrusted with a prominent public function, together with the related family and close-associate treatment required by applicable rules. PEP status is a risk factor, not proof of criminal conduct.",
  },
  {
    term: "Adverse Media",
    category: "Compliance",
    definition:
      "Publicly available information that may indicate financial-crime, corruption, fraud, sanctions, regulatory or reputational risk. A result is an investigative lead and requires identity resolution, source assessment and human review.",
  },
  {
    term: "Source of Funds",
    category: "Compliance",
    definition:
      "The origin of the particular money used in a transaction or relationship, such as salary, sale proceeds, business revenue or an investment redemption.",
  },
  {
    term: "Source of Wealth",
    category: "Compliance",
    definition:
      "The origin of a person's or business's overall wealth, such as ownership of a company, accumulated earnings, inheritance or investments.",
  },
  {
    term: "Risk-Based Approach",
    category: "Compliance",
    definition:
      "A method that applies controls in proportion to the assessed risk rather than using one identical control level for every customer, product, transaction or jurisdiction.",
  },
  {
    term: "Financial Crime",
    category: "Compliance",
    definition:
      "A broad category that can include money laundering, terrorist financing, proliferation financing, fraud, bribery, corruption, sanctions evasion and related unlawful activity. The exact scope depends on the institution and jurisdiction.",
  },
  {
    term: "CFT (Counter-Terrorist Financing)",
    category: "Compliance",
    definition:
      "Measures to prevent, detect and respond to the financing of terrorist acts, terrorists or terrorist organisations.",
  },
  {
    term: "CPF (Counter-Proliferation Financing)",
    category: "Compliance",
    definition:
      "Measures to prevent financing connected to the proliferation of weapons of mass destruction and related activities, as defined by applicable law and international standards.",
  },
  {
    term: "SAR (Suspicious Activity Report)",
    category: "Compliance",
    definition:
      "A report or notification concerning suspected criminal or prohibited activity submitted to the appropriate authority through the applicable process.",
  },
  {
    term: "STR (Suspicious Transaction Report)",
    category: "Compliance",
    definition:
      "A report concerning a suspicious transaction or activity submitted to a financial-intelligence or other designated authority. Local terminology varies.",
  },
  {
    term: "FIU (Financial Intelligence Unit)",
    category: "Compliance",
    definition:
      "The national body that receives, analyses and disseminates financial intelligence relating to suspected money laundering, terrorist financing or related offences. The role and reporting route are jurisdiction-specific.",
  },
  {
    term: "MLRO / AMLRO (Money Laundering Reporting Officer)",
    category: "Compliance",
    definition:
      "The accountable officer, sometimes called the nominated officer or AMLRO, responsible for defined anti-money-laundering governance, escalation and reporting decisions within an institution. The title and legal responsibilities vary by jurisdiction.",
  },
  {
    term: "Alert",
    category: "Compliance",
    definition:
      "A generated signal that a rule, scenario, screening match, threshold or model output requires review. An alert is not a finding of misconduct or a final compliance decision.",
  },
  {
    term: "Case Management",
    category: "Compliance",
    definition:
      "The controlled process for assigning, investigating, reviewing, deciding, escalating and closing alerts, complaints, sanctions matches, incidents or regulatory work while preserving evidence and access controls.",
  },
  {
    term: "False Positive",
    category: "Compliance",
    definition:
      "An alert or screening result that appears to match a risk condition but is cleared after investigation. False-positive rates are useful for control testing but do not alone demonstrate effectiveness.",
  },
  {
    term: "Typology",
    category: "Compliance",
    definition:
      "A recognised pattern or method associated with a type of money laundering, fraud, terrorist financing, sanctions evasion or other financial crime.",
  },
  {
    term: "Sanctions Match",
    category: "Compliance",
    definition:
      "A possible or confirmed relationship between a customer, counterparty, transaction or asset and a sanctions designation. A candidate match requires investigation; it is not automatically a confirmed match.",
  },
  {
    term: "Targeted Financial Sanctions",
    category: "Compliance",
    definition:
      "Financial restrictions directed at designated persons, entities, groups, countries, goods or activities under a specific legal regime. The applicable list, ownership rules, reporting requirements and licensing authority depend on the jurisdiction.",
  },
  {
    term: "Regulatory Perimeter",
    category: "Compliance",
    definition:
      "The boundary created by the activities, legal entities, customers, funds, assets, data, locations and delivery model that determines which laws, licences, regulators, supervisors and reporting duties may apply. FintecConnect should treat this as a fact-and-legal-review process, not a country selector.",
  },
  {
    term: "Permission Hypothesis",
    category: "Compliance",
    definition:
      "A source-linked, qualified view of which authorisation, registration, exemption or regulatory path may apply to a defined activity and entity. It is a decision-support output pending accountable legal or regulatory confirmation.",
  },
  {
    term: "Obligation",
    category: "Compliance",
    definition:
      "A defined requirement attached to an entity, activity, product, jurisdiction, trigger, deadline, recipient, owner and evidence set. An obligation may be periodic, event-driven, incident-driven or continuous.",
  },
  {
    term: "Regulatory Evidence",
    category: "Compliance",
    definition:
      "Documents, data, calculations, approvals, attestations, reports, receipts, logs or other records used to support a control, application, return, decision or oversight statement.",
  },
  {
    term: "Maker-Checker Control",
    category: "Compliance",
    definition:
      "A control in which one person prepares or initiates an action and another authorised person reviews and approves it. It is also called four-eyes or dual control.",
  },
  {
    term: "Regulatory Change Management",
    category: "Compliance",
    definition:
      "The process of identifying, assessing, approving and implementing changes to laws, rules, guidance, licences, products, providers, policies and controls while preserving version history and accountability.",
  },
  {
    term: "Jurisdiction Pack",
    category: "Compliance",
    definition:
      "A maintained collection of jurisdiction-specific authorities, source materials, obligations, terminology, reporting routes, workflows, templates, review owners and effective dates for a defined product or activity.",
  },
  {
    term: "Authentication",
    category: "Security & Privacy",
    definition:
      "The process of verifying the identity of a person, device, service or process.",
  },
  {
    term: "Authorization (Access Control)",
    category: "Security & Privacy",
    definition:
      "The decision about what an authenticated person, service or process is allowed to access or do. It is different from authentication and from payment authorization.",
  },
  {
    term: "MFA (Multi-Factor Authentication)",
    category: "Security & Privacy",
    definition:
      "Authentication that uses two or more independent factors, such as something the user knows, has or is.",
  },
  {
    term: "Single Sign-On",
    category: "Security & Privacy",
    definition:
      "An identity arrangement that lets a user access multiple trusted applications through one authentication session, subject to the configured policies and trust relationships.",
  },
  {
    term: "RBAC (Role-Based Access Control)",
    category: "Security & Privacy",
    definition:
      "An access-control model in which permissions are assigned to roles and users receive access through their assigned roles.",
  },
  {
    term: "Attribute-Based Access Control",
    category: "Security & Privacy",
    definition:
      "An access-control model that evaluates attributes such as tenant, program, environment, location, data classification, action and time before granting access.",
  },
  {
    term: "Least Privilege",
    category: "Security & Privacy",
    definition:
      "Giving a user, service or process only the access needed for its approved tasks and no broader authority.",
  },
  {
    term: "Segregation of Duties",
    category: "Security & Privacy",
    definition:
      "Separating responsibilities so one person or service cannot initiate, approve, execute and conceal a sensitive action without independent review.",
  },
  {
    term: "Step-Up Authentication",
    category: "Security & Privacy",
    definition:
      "Requiring stronger or additional authentication when an action has higher risk, such as changing a beneficiary, exporting sensitive data, approving a payment or changing security settings.",
  },
  {
    term: "Encryption in Transit",
    category: "Security & Privacy",
    definition:
      "Protecting data while it moves between systems, networks, devices or services.",
  },
  {
    term: "Encryption at Rest",
    category: "Security & Privacy",
    definition:
      "Protecting stored data on databases, files, backups, devices or other persistent media.",
  },
  {
    term: "Secret",
    category: "Security & Privacy",
    definition:
      "Sensitive authentication or cryptographic material such as passwords, API keys, signing keys, certificates or tokens. Secrets require controlled storage, access, rotation and revocation.",
  },
  {
    term: "Audit Log",
    category: "Security & Privacy",
    definition:
      "A protected chronological record of relevant actions, actors, objects, timestamps, decisions, changes, outcomes and references. An audit log is stronger when it is tamper-evident and linked to the underlying evidence.",
  },
  {
    term: "Traceability",
    category: "Security & Privacy",
    definition:
      "The ability to connect a customer, platform, provider, event, policy, model, ledger entry, approval and evidence record across a workflow.",
  },
  {
    term: "Tenant Isolation",
    category: "Security & Privacy",
    definition:
      "Technical and operational controls that prevent one tenant's data, credentials, configuration, users or actions from being exposed to or affecting another tenant.",
  },
  {
    term: "Zero Trust",
    category: "Security & Privacy",
    definition:
      "A security approach that does not grant implicit trust based only on network location. Access is continuously evaluated using identity, device, context, policy and least-privilege controls.",
  },
  {
    term: "Web Application Firewall",
    category: "Security & Privacy",
    definition:
      "A security control that inspects and filters web requests to help protect applications from common attacks and abusive traffic.",
  },
  {
    term: "Distributed Denial-of-Service Attack",
    category: "Security & Privacy",
    definition:
      "An attempt to overwhelm a service with traffic or requests from many sources so legitimate users cannot access it.",
  },
  {
    term: "Incident Response",
    category: "Security & Privacy",
    definition:
      "The coordinated process for detecting, containing, investigating, recovering from and learning from a security, privacy, operational or financial incident.",
  },
  {
    term: "Business Continuity",
    category: "Security & Privacy",
    definition:
      "The capability and plan for continuing critical operations during disruption.",
  },
  {
    term: "Disaster Recovery",
    category: "Security & Privacy",
    definition:
      "The technical and operational capability to restore services, data and essential controls after a serious disruption.",
  },
  {
    term: "Recovery Time Objective",
    category: "Security & Privacy",
    definition:
      "The target time within which a service or process should be restored after disruption.",
  },
  {
    term: "Recovery Point Objective",
    category: "Security & Privacy",
    definition:
      "The maximum targeted period of data that may be lost after a disruption, measured from the most recent recoverable point.",
  },
  {
    term: "Data Controller",
    category: "Security & Privacy",
    definition:
      "The person or organisation that determines why and how personal data is processed under the applicable privacy law.",
  },
  {
    term: "Data Processor",
    category: "Security & Privacy",
    definition:
      "A person or organisation that processes personal data on behalf of a controller under the controller's instructions and applicable legal requirements.",
  },
  {
    term: "Data Protection Impact Assessment",
    category: "Security & Privacy",
    definition:
      "A structured assessment of how a proposed processing activity may affect privacy and what safeguards are needed, especially where processing is high risk or involves sensitive data.",
  },
  {
    term: "Privacy by Design",
    category: "Security & Privacy",
    definition:
      "Building privacy requirements, minimisation, access controls, retention, transparency and user rights into a product from the design stage rather than adding them after implementation.",
  },
  {
    term: "Automated Decision-Making",
    category: "Security & Privacy",
    definition:
      "A decision made by automated processing with little or no human involvement. High-impact decisions may require transparency, human review, contestability or other safeguards under applicable law.",
  },
  {
    term: "Model Drift",
    category: "Security & Privacy",
    definition:
      "A change over time in data patterns or relationships that reduces the reliability of a machine-learning model in its operating context.",
  },
  {
    term: "Virtual Asset",
    category: "Crypto",
    definition:
      "A digital representation of value that can be digitally traded, transferred or used for payment or investment, as defined by the applicable legal and regulatory framework.",
  },
  {
    term: "VASP (Virtual Asset Service Provider)",
    category: "Crypto",
    definition:
      "A business that conducts one or more covered virtual-asset services such as exchange, transfer, custody or related financial services. The exact definition and registration or licensing requirements vary by jurisdiction.",
  },
  {
    term: "Crypto-Asset Service Provider",
    category: "Crypto",
    definition:
      "A jurisdiction-specific term for a provider of defined crypto-asset services. It may overlap with VASP but should be defined according to the law that applies to the product and entity.",
  },
  {
    term: "Blockchain",
    category: "Crypto",
    definition:
      "A distributed record system in which transactions or state changes are recorded through a consensus and data-structure process shared across participating nodes.",
  },
  {
    term: "Wallet Address",
    category: "Crypto",
    definition:
      "An identifier used to receive or send digital assets on a blockchain network. An address is not the same as a legal customer identity or a private key.",
  },
  {
    term: "Public Key",
    category: "Crypto",
    definition:
      "A cryptographic value that may be shared and is used in functions such as address generation, verification or encryption.",
  },
  {
    term: "Private Key",
    category: "Crypto",
    definition:
      "A secret cryptographic value that can authorise control or signing for a digital-asset address. Loss or compromise of a private key can result in loss of control.",
  },
  {
    term: "Custodial Wallet",
    category: "Crypto",
    definition:
      "A wallet arrangement in which a provider or custodian controls the private keys or signing process on behalf of the customer.",
  },
  {
    term: "Self-Custody",
    category: "Crypto",
    definition:
      "A wallet arrangement in which the customer or institution controls its own private keys and is responsible for their protection and recovery.",
  },
  {
    term: "Hot Wallet",
    category: "Crypto",
    definition:
      "A digital-asset wallet connected to an online system and therefore available for operational transactions, subject to its security controls.",
  },
  {
    term: "Cold Wallet",
    category: "Crypto",
    definition:
      "A digital-asset wallet kept offline or otherwise isolated from routine online access to reduce exposure to online attacks.",
  },
  {
    term: "On-Ramp",
    category: "Crypto",
    definition:
      "A service or workflow that lets a customer move from fiat money into a digital asset.",
  },
  {
    term: "Off-Ramp",
    category: "Crypto",
    definition:
      "A service or workflow that lets a customer convert or move a digital asset into fiat money or another supported value form.",
  },
  {
    term: "Travel Rule",
    category: "Crypto",
    definition:
      "Requirements in applicable jurisdictions for certain virtual-asset transfers to carry originator and beneficiary information between relevant service providers. The exact threshold, data and implementation depend on the applicable rules.",
  },
  {
    term: "Blockchain Analytics",
    category: "Crypto",
    definition:
      "Tools and methods used to examine blockchain transactions, addresses, entities, flows and risk indicators.",
  },
  {
    term: "Smart Contract",
    category: "Crypto",
    definition:
      "Software deployed on a blockchain that executes defined logic when its conditions are met. A smart contract may automate a process but does not remove legal, operational or security responsibility.",
  },
  {
    term: "A2A (Account-to-Account Payment)",
    category: "Payment Industry Term",
    definition:
      "A payment made directly between two bank or payment accounts without using a card as the primary payment instrument.",
  },
  {
    term: "BNPL (Buy Now, Pay Later)",
    category: "Fintech",
    definition:
      "A credit or deferred-payment arrangement that lets a customer receive goods or services immediately and pay over time. The legal and regulatory treatment depends on the product and jurisdiction.",
  },
  {
    term: "Embedded Finance",
    category: "Fintech",
    definition:
      "Financial services integrated into a non-financial company's customer journey, product or platform.",
  },
  {
    term: "Embedded Banking",
    category: "Fintech",
    definition:
      "The provision of banking-like capabilities, such as accounts, payments or cards, inside another company's product or customer experience.",
  },
  {
    term: "Fintech",
    category: "Fintech",
    definition:
      "Technology-enabled financial services or technology businesses that support the delivery, operation or transformation of financial products.",
  },
  {
    term: "RegTech (Regulatory Technology)",
    category: "Fintech",
    definition:
      "Technology used to support compliance, risk, reporting, control testing, regulatory change and evidence management.",
  },
  {
    term: "SupTech (Supervisory Technology)",
    category: "Fintech",
    definition:
      "Technology used by regulators or supervisors to collect, analyse and monitor information from regulated firms and markets.",
  },
  {
    term: "SaaS (Software as a Service)",
    category: "Fintech",
    definition:
      "Software delivered as a managed service over a network rather than installed and operated entirely by the customer.",
  },
  {
    term: "PaaS (Platform as a Service)",
    category: "Fintech",
    definition:
      "A managed technology environment that provides application runtime, infrastructure or development capabilities without requiring the customer to operate the underlying hardware directly.",
  },
  {
    term: "B2B (Business to Business)",
    category: "Fintech",
    definition:
      "A product, service or transaction between businesses.",
  },
  {
    term: "B2C (Business to Consumer)",
    category: "Fintech",
    definition:
      "A product, service or transaction between a business and an individual consumer.",
  },
  {
    term: "C2C (Consumer to Consumer)",
    category: "Fintech",
    definition:
      "A transaction or transfer between individual consumers.",
  },
  {
    term: "API Banking",
    category: "Fintech",
    definition:
      "The use of APIs to provide controlled access to banking or financial capabilities, data or payment initiation.",
  },
  {
    term: "Financial Inclusion",
    category: "Fintech",
    definition:
      "The availability and responsible use of useful, affordable and appropriate financial services by individuals and businesses that may be underserved by traditional providers.",
  },
  {
    term: "Interoperability",
    category: "Fintech",
    definition:
      "The ability of systems, providers, payment schemes or platforms to exchange information and work together using agreed interfaces, rules and data formats.",
  },
  {
    term: "Embedded Lending",
    category: "Fintech",
    definition:
      "Credit or lending functionality presented inside a non-lending product or customer journey.",
  },
  {
    term: "Embedded Payments",
    category: "Fintech",
    definition:
      "Payment acceptance or payment initiation built into another product, platform or customer workflow.",
  },
  {
    term: "ATM (Automated Teller Machine)",
    category: "Banking",
    definition:
      "An electronic terminal that allows authorised users to withdraw cash and may support deposits, balance enquiries, transfers or other account services.",
  },
  {
    term: "BACS (Bankers' Automated Clearing Services)",
    category: "Payment Industry Term",
    definition:
      "A United Kingdom payment system used for services such as direct debit and direct credit, including salary payments.",
  },
  {
    term: "BIC (Bank Identifier Code)",
    category: "Payment Industry Term",
    definition:
      "An identifier used to identify a bank or financial institution in international financial messages. It is commonly associated with SWIFT messaging.",
  },
  {
    term: "EFT (Electronic Funds Transfer)",
    category: "Payment Industry Term",
    definition:
      "The electronic movement of money between accounts, cards, payment providers or financial institutions.",
  },
  {
    term: "EMV",
    category: "Cards",
    definition:
      "A global technical standard for payment cards and acceptance devices using integrated circuits, named after its original Europay, Mastercard and Visa members.",
  },
  {
    term: "FBO Account (For-Benefit-of Account)",
    category: "Banking",
    definition:
      "An account held by one entity for the benefit of identified customers or beneficiaries. Its legal, safeguarding and reconciliation treatment depends on the arrangement and jurisdiction.",
  },
  {
    term: "MOTO (Mail Order / Telephone Order)",
    category: "Cards",
    definition:
      "A card-not-present transaction initiated by mail or telephone rather than through a customer-present payment terminal.",
  },
  {
    term: "NACHA",
    category: "Payment Industry Term",
    definition:
      "The organisation that develops and administers rules for the United States ACH Network. NACHA is not the same thing as ACH, which is the payment network and processing system.",
  },
  {
    term: "NFC (Near-Field Communication)",
    category: "Cards",
    definition:
      "Short-range wireless technology used for contactless payments, device pairing and other proximity interactions.",
  },
  {
    term: "OCT (Original Credit Transaction)",
    category: "Cards",
    definition:
      "A card-network transaction used to send funds to a cardholder, subject to the relevant scheme rules and program model.",
  },
  {
    term: "ODFI (Originating Depository Financial Institution)",
    category: "Payment Industry Term",
    definition:
      "In the United States ACH system, the financial institution that receives an originator's ACH instruction and submits it into the network.",
  },
  {
    term: "RDFI (Receiving Depository Financial Institution)",
    category: "Payment Industry Term",
    definition:
      "In the United States ACH system, the financial institution that receives an ACH entry for an account held by one of its customers.",
  },
  {
    term: "RTGS (Real-Time Gross Settlement)",
    category: "Payment Industry Term",
    definition:
      "A settlement method in which payment obligations are settled individually and in real time rather than being netted for later settlement.",
  },
  {
    term: "RTP (Real-Time Payment)",
    category: "Payment Industry Term",
    definition:
      "A payment that is processed and made available to the recipient within a short period, often continuously or close to continuously. The exact service, finality and availability depend on the rail.",
  },
  {
    term: "SEPA Credit Transfer",
    category: "Payment Industry Term",
    definition:
      "A euro credit-transfer scheme that allows participants in the Single Euro Payments Area to send euro payments under common scheme rules.",
  },
  {
    term: "SEPA Instant Credit Transfer",
    category: "Payment Industry Term",
    definition:
      "A SEPA credit transfer designed to make funds available to the recipient within seconds, subject to scheme and participant availability.",
  },
  {
    term: "STP (Straight-Through Processing)",
    category: "Payment Industry Term",
    definition:
      "Processing a transaction from initiation to completion without manual intervention because the data, controls and routing requirements are satisfied.",
  },
  {
    term: "UETR (Unique End-to-End Transaction Reference)",
    category: "Payment Industry Term",
    definition:
      "A globally unique reference used in SWIFT gpi payment tracking to identify and trace a payment instruction across the correspondent chain.",
  },
  {
    term: "UPI (Unified Payments Interface)",
    category: "Payment Industry Term",
    definition:
      "An Indian instant-payment interface that enables participating institutions to support account-to-account payments through a common system and user experience.",
  },
  {
    term: "VPA (Virtual Payment Address)",
    category: "Payment Industry Term",
    definition:
      "An address used in some instant-payment systems to identify a payment account without requiring the payer to enter the full underlying account details.",
  },
  {
    term: "Acquiring Processor",
    category: "Payment Industry Term",
    definition:
      "A service provider that processes payment transactions for an acquirer or merchant, including message handling, routing, settlement support or reconciliation.",
  },
  {
    term: "Card Network",
    category: "Cards",
    definition:
      "The network and operating rules that connect issuers, acquirers, merchants, processors and other card participants.",
  },
  {
    term: "Issuer Processor",
    category: "Cards",
    definition:
      "A processor that supports a card issuer with functions such as authorisation, card lifecycle, transaction processing, clearing, settlement or cardholder servicing.",
  },
  {
    term: "Payment Facilitator",
    category: "Payment Industry Term",
    definition:
      "A business that enables sub-merchants to accept payments under an acquiring relationship, subject to the applicable scheme, contractual and regulatory requirements.",
  },
  {
    term: "Payment Gateway",
    category: "Payment Industry Term",
    definition:
      "A technical service that securely transmits payment information between a merchant, customer interface, payment processor, acquirer or other payment participant. A gateway may be one component of a broader PSP arrangement.",
  },
  {
    term: "Payment Institution",
    category: "Payment Industry Term",
    definition:
      "A regulated entity authorised to provide defined payment services under the law of a particular jurisdiction. The permissions and activities covered by the term vary by country.",
  },
  {
    term: "Money Service Business",
    category: "Payment Industry Term",
    definition:
      "A business that provides defined services such as money transmission, currency exchange, cheque cashing or related activities under applicable law. The exact scope is jurisdiction-specific.",
  },
  {
    term: "Correspondent Banking",
    category: "Banking",
    definition:
      "An arrangement in which one bank provides payment, settlement or related services to another bank, often across borders.",
  },
  {
    term: "Nostro Account",
    category: "Banking",
    definition:
      "An account that a bank holds in another bank or currency for settlement and payment activity.",
  },
  {
    term: "Vostro Account",
    category: "Banking",
    definition:
      "An account that a bank holds on behalf of another bank, commonly in the account-holding bank's own currency.",
  },
  {
    term: "Net Settlement",
    category: "Payment Industry Term",
    definition:
      "Settlement in which obligations are offset against one another and only the resulting net amounts are settled.",
  },
  {
    term: "Gross Settlement",
    category: "Payment Industry Term",
    definition:
      "Settlement in which individual obligations are settled separately rather than offset against other obligations.",
  },
  {
    term: "Settlement Risk",
    category: "Payment Industry Term",
    definition:
      "The risk that a party does not deliver funds or assets as expected after another party has already performed its side of a transaction.",
  },
  {
    term: "Payment-versus-Payment",
    category: "Payment Industry Term",
    definition:
      "A settlement mechanism in which the final transfer of one currency occurs if and only if the final transfer of the other currency occurs.",
  },
  {
    term: "Value Date",
    category: "Payment Industry Term",
    definition:
      "The date on which a payment, transfer, exchange or financial entry becomes effective for settlement, interest, accounting or other contractual purposes.",
  },
  {
    term: "Cut-Off Time",
    category: "Payment Industry Term",
    definition:
      "The latest time by which an instruction must be received for processing, clearing or settlement on a particular business day or cycle.",
  },
  {
    term: "AVS (Address Verification Service)",
    category: "Cards",
    definition:
      "A card-payment control that compares billing-address information supplied in a transaction with information held by the issuer.",
  },
  {
    term: "CAV2 (Cardholder Authentication Verification Value)",
    category: "Cards",
    definition:
      "A card-verification code used by some payment brands. It is part of the family of card verification codes that also includes CVV, CVC and CID.",
  },
  {
    term: "DDA (Direct Debit Authorisation)",
    category: "Payment Industry Term",
    definition:
      "The mandate or permission that allows a creditor or service provider to collect payments from a customer's account under defined rules.",
  },
  {
    term: "Fallback",
    category: "Payment Industry Term",
    definition:
      "The use of an alternate processing path, provider, method or manual process when the preferred path cannot complete a transaction or service request.",
  },
  {
    term: "Interchange",
    category: "Cards",
    definition:
      "The exchange of transaction information and related financial obligations between card issuers and acquirers under scheme rules.",
  },
  {
    term: "IIN (Issuer Identification Number)",
    category: "Cards",
    definition:
      "The first part of a payment-card number used to identify the issuing institution, card program or product. It is often referred to as a BIN, although numbering conventions have expanded beyond the original six digits.",
  },
  {
    term: "PIN (Personal Identification Number)",
    category: "Cards",
    definition:
      "A secret numeric factor used to authenticate a cardholder or customer for a defined transaction or service.",
  },
  {
    term: "Soft Decline",
    category: "Cards",
    definition:
      "A transaction decline that may be retried or completed after an additional authentication step, updated information or another permitted action.",
  },
  {
    term: "Hard Decline",
    category: "Cards",
    definition:
      "A transaction decline that should not be retried without a material change because the transaction or account is not permitted, valid or acceptable under the relevant rules.",
  },
  {
    term: "DAML / DATF",
    category: "Compliance",
    definition:
      "Jurisdiction-specific terms for a defence against money laundering or defence against terrorist financing request, usually involving a request to proceed with or make a transaction. The meaning and decision process must be defined under the applicable law.",
  },
  {
    term: "FATF (Financial Action Task Force)",
    category: "Compliance",
    definition:
      "The intergovernmental body that develops international standards for combating money laundering, terrorist financing and proliferation financing.",
  },
  {
    term: "FRC (Financial Reporting Centre)",
    category: "Compliance",
    definition:
      "Kenya's financial intelligence unit responsible for receiving and analysing financial reports under the applicable Kenyan framework. It is not a universal payment or investment licensing authority.",
  },
  {
    term: "NFIU (Nigerian Financial Intelligence Unit)",
    category: "Compliance",
    definition:
      "Nigeria's financial intelligence unit responsible for receiving, analysing and disseminating financial intelligence under the applicable Nigerian framework.",
  },
  {
    term: "AISP (Account Information Service Provider)",
    category: "Banking",
    definition:
      "A provider that, with the customer's permission and subject to the applicable rules, accesses account information from one or more payment accounts.",
  },
  {
    term: "PISP (Payment Initiation Service Provider)",
    category: "Banking",
    definition:
      "A provider that, with the customer's permission and subject to the applicable rules, initiates a payment order from a payment account held with another provider.",
  },
  {
    term: "ASPSP (Account Servicing Payment Service Provider)",
    category: "Banking",
    definition:
      "The provider that maintains a customer's payment account and supports access or payment initiation by the customer or authorised third parties.",
  },
  {
    term: "TPP (Third-Party Provider)",
    category: "Banking",
    definition:
      "A provider that accesses account information or initiates payments for a customer under an applicable open-banking framework.",
  },
  {
    term: "OTP (One-Time Password)",
    category: "Security & Privacy",
    definition:
      "A temporary password or code intended for one authentication attempt or short validity period.",
  },
  {
    term: "FIDO2",
    category: "Security & Privacy",
    definition:
      "A set of standards and technologies for phishing-resistant authentication using public-key cryptography and supported authenticators.",
  },
  {
    term: "CBDC (Central Bank Digital Currency)",
    category: "Crypto",
    definition:
      "A digital form of central-bank money issued or represented by a central bank under the relevant legal and operational model.",
  },
  {
    term: "DeFi (Decentralised Finance)",
    category: "Crypto",
    definition:
      "Financial applications or arrangements that use distributed networks and programmable protocols, often without a traditional central intermediary. The legal, technical and risk characteristics vary widely.",
  },
  {
    term: "DEX (Decentralised Exchange)",
    category: "Crypto",
    definition:
      "A protocol or service that enables digital-asset trading through automated or distributed mechanisms rather than a conventional centralised exchange order book.",
  },
  {
    term: "DAO (Decentralised Autonomous Organisation)",
    category: "Crypto",
    definition:
      "A governance or coordination arrangement that uses software, tokens, voting or distributed infrastructure. The label does not by itself determine legal status or accountability.",
  },
  {
    term: "DApp (Decentralised Application)",
    category: "Crypto",
    definition:
      "An application that uses blockchain or distributed-network infrastructure for some of its logic, data or transactions.",
  },
  {
    term: "HSM (Hardware Security Module)",
    category: "Crypto",
    definition:
      "A specialised device or service used to generate, protect and use cryptographic keys and perform cryptographic operations.",
  },
  {
    term: "MPC (Multi-Party Computation)",
    category: "Crypto",
    definition:
      "A cryptographic approach in which multiple parties jointly perform an operation without any one party holding the complete secret or seeing all protected inputs.",
  },
  {
    term: "Multisignature",
    category: "Crypto",
    definition:
      "A control model in which more than one cryptographic signature is required to authorise a transaction or action.",
  },
  {
    term: "On-Chain",
    category: "Crypto",
    definition:
      "Recorded on a blockchain or distributed ledger and subject to that network's confirmation and data rules.",
  },
  {
    term: "Off-Chain",
    category: "Crypto",
    definition:
      "Recorded or processed outside the blockchain. Off-chain records may later be anchored, reconciled or settled on-chain.",
  },
  {
    term: "Gas Fee",
    category: "Crypto",
    definition:
      "A network fee paid to process a transaction or computation on a blockchain that uses a fee-based execution model.",
  },
  {
    term: "Node",
    category: "Crypto",
    definition:
      "A computer or service that participates in maintaining, validating, relaying or reading a distributed ledger network.",
  },
  {
    term: "Oracle",
    category: "Crypto",
    definition:
      "A service or mechanism that supplies external information to a blockchain application or smart contract.",
  },
  {
    term: "Bridge",
    category: "Crypto",
    definition:
      "A mechanism that transfers or represents value or data between different blockchain networks or environments.",
  },
];
