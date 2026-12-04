// Glossary content. Add a term by appending an entry: it's sorted and grouped by
// first character automatically, and the A–Z bar enables its letter.

export type GlossaryCategory =
  | "Payment Industry Term"
  | "Banking"
  | "Cards"
  | "Compliance"
  | "Crypto"
  | "Developer";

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
      "A US electronic network for batch-processed bank-to-bank transfers, used for payroll, bill payments and direct debits. Transfers are cheaper than card or wire payments but typically settle within one to two business days.",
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
    term: "Faster Payments",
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
];
