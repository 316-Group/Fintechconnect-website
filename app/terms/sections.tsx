import type { ReactNode } from "react";
import Link from "next/link";

/*
 * FintecConnect Terms of Service, version 1.0 (legal review draft of 10 December 2026).
 * Each section's `nav` is its label in the page's left menu; `id` is its #anchor.
 */

export const TERMS_VERSION = "1.0";
/** Shown in the page header. */
export const EFFECTIVE_DATE = "December 7, 2026";

export type TermsSection = { id: string; nav: string; title: string; body: ReactNode };

export const TERMS_SECTIONS: TermsSection[] = [
  {
    id: "purpose",
    nav: "Purpose of Policy",
    title: "Purpose of Policy",
    body: (
      <p>
        These Terms of Service govern access to and use of FintecConnect. They are written for business and
        institutional customers. A signed order form, master services agreement, data processing agreement or
        service schedule may add terms for a particular customer, jurisdiction, module or deployment. If there is a
        conflict, the documents control in this order unless the signed agreement says otherwise: (1) mandatory
        law; (2) the signed master agreement; (3) the data processing and security schedules; (4) the order form;
        (5) these Terms; (6) product documentation.
      </p>
    ),
  },
  {
    id: "what-fintecconnect-is",
    nav: "What FintecConnect is",
    title: "1. What FintecConnect is",
    body: (
      <>
        <p>
          FintecConnect is a modular financial-technology platform and partner-orchestration layer created by 316
          Group. It enables eligible institutions to configure, integrate, brand, launch and operate
          financial-product workflows using reusable modules and approved third-party connectors.
        </p>
        <p>
          Available modules may include core banking orchestration, real-time ledger, treasury, card issuing,
          wallets, crypto payments, crypto wallets, AML and compliance operations, KYC/KYB tools, AI fraud
          monitoring, mobile applications, white-label portals, theme tools and connector services. A module is
          available only where listed in an order form or service description. A marketing page, roadmap, demo,
          prototype or partner directory does not create a commitment to provide a feature, provider, jurisdiction,
          certification, performance level or launch date.
        </p>
        <p>
          FintecConnect is enabling technology. Unless a signed agreement and lawful operating model expressly
          provide otherwise, FintecConnect does not act as the customer’s bank, payment institution, e-money
          institution, card issuer, insurer, custodian, broker, exchange, regulator, compliance authority, legal
          adviser, MLRO/AMLRO, sanctions officer, DPO, authorised signatory or governing body.
        </p>
      </>
    ),
  },
  {
    id: "contracting-parties",
    nav: "Contracting parties and eligibility",
    title: "2. Contracting parties and eligibility",
    body: (
      <>
        <p>
          The customer must be a legal entity or an individual authorised to bind a legal entity. The person
          accepting these Terms represents that they have that authority.
        </p>
        <p>
          The customer must identify its legal entities, products, activities, target users, funds or asset flows,
          jurisdictions, licences, regulators, providers and accountable officers. FintecConnect may refuse, suspend
          or limit a configuration that creates legal, security, sanctions, fraud, operational or partner risk.
        </p>
        <p>
          The customer is responsible for its regulatory status, licences, permissions, customer terms,
          disclosures, policies, staffing, filings, reporting, safeguarding, accounting, complaints, taxes, AML/CFT
          controls and decisions. FintecConnect can support workflows and evidence. It does not guarantee
          authorisation, licence retention, regulator acceptance, compliance, a particular launch time or the
          outcome of a customer or transaction decision.
        </p>
      </>
    ),
  },
  {
    id: "account-access",
    nav: "Account, tenant and access controls",
    title: "3. Account, tenant and access controls",
    body: (
      <>
        <p>
          The customer must provide accurate onboarding information and keep it current. The customer must
          maintain an authorised administrator, named users, role-based access, multi-factor authentication where
          available, segregation of duties and timely removal of leavers.
        </p>
        <p>
          The customer is responsible for credentials and actions taken through its accounts, except to the extent
          caused by FintecConnect’s breach of the agreement. The customer must promptly report suspected
          compromise, unauthorised access, data loss, fraud, sanctions exposure or unsafe configuration.
        </p>
        <p>
          FintecConnect may apply tenant, program and environment boundaries. Sandbox, test, staging and production
          data must not be mixed. The public marketing website and demo routes are not production boundaries and
          must not receive real identity documents, credentials, biometric data, regulated customer data or
          confidential financial records.
        </p>
      </>
    ),
  },
  {
    id: "permitted-use",
    nav: "Permitted use",
    title: "4. Permitted use",
    body: (
      <>
        <p>
          The customer may use the service only for its lawful internal business and agreed customer-facing
          purposes. It may permit its authorised users, contractors and end customers to access a configured
          white-label channel within the service limits.
        </p>
        <p>The customer must not:</p>
        <ul>
          <li>use the service to violate law, sanctions, court orders, regulatory directions or third-party rights;</li>
          <li>submit data without a lawful basis, required notice, authority, consent or instruction;</li>
          <li>upload malware, secrets, payment credentials, private keys or data outside the agreed scope;</li>
          <li>
            probe, scan, bypass, disable or interfere with authentication, tenant isolation, rate limits, logging or
            security controls;
          </li>
          <li>
            reverse engineer, decompile or extract source code, except where mandatory law gives a non-waivable
            right;
          </li>
          <li>
            copy, resell, sublicense, lease, time-share or make the service available as a competing platform,
            except under a signed white-label or reseller schedule;
          </li>
          <li>
            use FintecConnect to create a false licence, certification, regulator endorsement, partner
            relationship, customer reference or security claim;
          </li>
          <li>
            train a model on FintecConnect confidential information or customer data unless the contract expressly
            permits it;
          </li>
          <li>
            use the service for high-risk decisions without the human review, notices, controls and records
            required by law and the customer’s policies; or
          </li>
          <li>attempt to identify, disclose or exploit another tenant’s data.</li>
        </ul>
        <p>
          The customer is responsible for its end users and for all content, instructions, integrations and
          configurations submitted through its account.
        </p>
      </>
    ),
  },
  {
    id: "modules",
    nav: "Modules, configuration and dependencies",
    title: "5. Modules, configuration and dependencies",
    body: (
      <>
        <p>
          Modules are configurable capabilities, not universal legal or operational outcomes. The customer must
          select modules that match its actual product, entity, activity and jurisdiction. Dependencies may include
          licences, sponsor banks, card schemes, payment rails, identity providers, sanctions data, fraud services,
          custody arrangements, telecoms, cloud services and customer systems.
        </p>
        <p>
          A connector may normalize an external provider’s API, status, webhook, credential, routing and error
          model. It does not transfer the provider’s licence, risk appetite, legal responsibility or service
          guarantee to FintecConnect. Partner terms may apply directly between the customer and the partner. A
          provider may reject an instruction, change an API, suspend service, require additional due diligence or
          impose geographic and product restrictions.
        </p>
        <p>
          The ledger module, where contracted, records configured financial effects. The customer remains
          responsible for accounting policy, chart of accounts, reconciliation ownership, settlement, safeguarding,
          corrections, tax treatment and regulatory reporting. Financial records must be corrected through
          controlled entries or workflows. The customer must not treat a display, balance cache, simulation or
          status label as authoritative unless the service documentation identifies it as authoritative.
        </p>
        <p>
          Crypto, card, payment, wallet and treasury workflows require a separate responsibility matrix.
          FintecConnect does not assume custody, settlement finality, safeguarding, chargeback liability or
          private-key control unless expressly documented.
        </p>
      </>
    ),
  },
  {
    id: "partner-services",
    nav: "Third-party integrators and partner services",
    title: "5A. Third-party integrators and partner services",
    body: (
      <>
        <p>
          FintecConnect may make available connectors, integrations, partner directories, partner marketplaces,
          referral arrangements, implementation services and technical adapters for third-party providers. These
          providers may include banks, payment institutions, card processors, identity and verification providers,
          sanctions and fraud-data providers, cloud and communications providers, wallet or custody providers,
          accounting systems and other financial-infrastructure or technology providers.
        </p>
        <p>
          Each partner is a separate legal entity. A partner may require the customer, its owners, controllers,
          directors, authorised users, programme, product, customers, agents or other counterparties to complete
          additional KYB, KYC, beneficial-ownership, sanctions, source-of-funds, source-of-wealth, risk, licensing,
          credit, security, technical or operational due diligence. A partner may request documents, attestations,
          interviews, evidence of regulatory permissions, financial information, business plans, transaction
          forecasts, policies, controls, insurance, penetration-test information or other information before
          approving access.
        </p>
        <p>
          The customer authorises FintecConnect to share the information and documents reasonably needed for a
          customer-requested partner onboarding, subject to the applicable privacy notice, data-processing
          agreement, partner terms and lawful instructions. The customer must ensure that it has the rights,
          notices, consents and authority required to provide that information. The customer must not submit
          another person’s information to a partner unless it is authorised to do so.
        </p>
        <p>
          Partner onboarding is separate from FintecConnect onboarding. Completion of FintecConnect account
          creation, institution KYB or platform configuration does not mean that a partner has approved the
          customer, product, jurisdiction, transaction type, limit, account, card programme, wallet, payment route
          or other service. A partner may approve, reject, delay, limit, suspend or terminate access at any time
          under its own terms, risk policies, legal obligations or provider arrangements.
        </p>
        <p>
          Before using a partner service, the customer must review and accept the partner’s terms of use, privacy
          notice, acceptable-use rules, fees, service levels, data requirements, dispute process, sanctions
          restrictions and other conditions. Partner terms may form a direct contract between the customer and the
          partner. They may impose obligations that do not appear in these Terms. If a partner’s terms conflict
          with these Terms for the partner service, the partner terms govern that partner service and these Terms
          govern the FintecConnect platform, unless the signed agreement expressly states otherwise.
        </p>
        <p>
          FintecConnect is not the partner and does not control a partner’s licences, decisions, funds, assets,
          customer relationship, service availability, security environment, data practices, fees, regulatory
          status, settlement, safeguarding, chargebacks, reversals, acceptance criteria or business continuity. A
          connector does not make FintecConnect the provider of the underlying regulated or infrastructure service.
          FintecConnect does not endorse a partner merely because the partner appears in a directory, connector
          catalogue, demonstration or integration list.
        </p>
        <p>
          The customer is responsible for its relationship with each partner, including partner onboarding, ongoing
          KYB or KYC refreshes, document accuracy, partner fees, minimums, reserves, collateral, transaction limits,
          reconciliations, complaints, disclosures, regulatory notifications and termination obligations. The
          customer must promptly tell FintecConnect if a partner changes its approval, licence, terms, credentials,
          route, limits or risk status.
        </p>
        <p>
          FintecConnect may add, remove, replace, disable or restrict a connector or partner where required by law,
          a regulator, sanctions, security risk, a partner decision, a material service change, data-protection
          requirements or operational risk. We may require the customer to complete refreshed or additional KYB
          before enabling a new module, geography, product, counterparty, transaction volume, partner or production
          environment. We may suspend a connector while the review is pending. Any transition, substitute provider,
          refund, service credit or exit support is governed by the applicable order form or service schedule.
        </p>
        <p>
          The customer must not describe a partner as a FintecConnect affiliate, licensee, sponsor, bank,
          regulator, certified provider or approved counterparty unless the applicable party has expressly
          authorised that statement and the claim is current. Partner logos, names, case studies and regulatory
          claims require permission and evidence.
        </p>
      </>
    ),
  },
  {
    id: "ai-automation",
    nav: "AI, automation and fraud monitoring",
    title: "6. AI, automation and fraud monitoring",
    body: (
      <>
        <p>
          The service may use rules, statistical models or AI to retrieve, classify, reconcile, explain, draft,
          alert, score, route or prioritise work. Model and rule outputs can be incomplete, delayed, inaccurate,
          biased or affected by source data and configuration.
        </p>
        <p>
          The customer must assess whether an output is a regulated or high-impact decision. It must provide
          legally required notice, human intervention, review, explanation, challenge, override, recordkeeping,
          fairness, accuracy, model governance and appeal controls. FintecConnect will not be responsible for a
          customer’s failure to review, approve, challenge or act on an output.
        </p>
        <p>
          AI and automation are not a substitute for legal advice, regulator interpretation, an MLRO/AMLRO
          decision, a sanctions decision, a suspicious-activity report, a board approval, a customer consent or an
          authorised submission. The customer remains accountable for its use of fraud, AML, sanctions, KYC/KYB and
          compliance features.
        </p>
      </>
    ),
  },
  {
    id: "customer-data",
    nav: "Customer data and privacy",
    title: "7. Customer data and privacy",
    body: (
      <>
        <p>
          The customer retains its rights in customer data, institution data, content, documents, configurations
          and instructions. The customer grants FintecConnect a limited right to host, copy, transmit, process,
          secure, back up, display and otherwise use that data to provide the contracted services, comply with law,
          prevent abuse, support the customer and perform the documented service.
        </p>
        <p>
          The customer represents that it has all rights, notices, consents, instructions and lawful bases required
          to provide data to FintecConnect and its partners. It must not provide more data than necessary.
        </p>
        <p>
          The parties will sign a data processing agreement where required. The{" "}
          <Link href="/privacy/">FintecConnect Privacy Policy</Link> explains processing for FintecConnect’s own
          purposes. The customer’s notice governs its own product and customer relationship. The customer must not
          instruct FintecConnect to use data in a way that conflicts with law, the contract or the security
          schedule.
        </p>
        <p>
          FintecConnect may generate service telemetry, security logs, operational metrics and de-identified or
          aggregated information. It may use that information to operate, secure, troubleshoot and improve the
          service, provided it does not disclose customer-confidential information or identify individuals except
          as permitted by the agreement.
        </p>
      </>
    ),
  },
  {
    id: "security",
    nav: "Security and incidents",
    title: "8. Security and incidents",
    body: (
      <>
        <p>
          FintecConnect will maintain security measures appropriate to the service and agreed security schedule.
          Measures may include access control, encryption, secrets management, logging, monitoring, secure
          development, vulnerability handling, backup, recovery, incident response and staff confidentiality.
        </p>
        <p>
          The customer must implement secure integrations, protect credentials and keys, validate webhooks,
          restrict privileged access, maintain endpoint security and configure its own customer and operational
          controls. The customer must not make claims about FintecConnect security, certification, availability,
          resilience or regulatory status beyond current written evidence approved by 316 Group.
        </p>
        <p>
          Each party will notify the other of a qualifying security incident without undue delay and cooperate on
          containment, investigation, evidence, legally required notices and recovery. Neither party will make a
          public statement naming the other without approval, except where law requires it. A party may delay
          disclosure where necessary to protect an investigation, prevent tipping-off or comply with law.
        </p>
      </>
    ),
  },
  {
    id: "availability",
    nav: "Service availability, changes and support",
    title: "9. Service availability, changes and support",
    body: (
      <>
        <p>
          Service levels, support hours, response targets, maintenance windows, recovery objectives, data residency
          and service credits apply only if stated in a signed schedule. Marketing statements such as “build and
          launch in weeks” are not a service-level commitment.
        </p>
        <p>
          FintecConnect may update, replace or retire a feature, connector or module. It will provide notice where
          the change materially reduces a contracted capability, unless the change is needed for security, law,
          provider failure or urgent risk control. A provider dependency may change outside FintecConnect’s
          control.
        </p>
        <p>
          Support does not include legal advice, regulatory interpretation, customer-specific licensing, completion
          of a filing, approval of a suspicious-activity report, or operation of the customer’s business unless
          separately contracted.
        </p>
      </>
    ),
  },
  {
    id: "fees",
    nav: "Fees, taxes and suspension",
    title: "10. Fees, taxes and suspension",
    body: (
      <>
        <p>
          Fees, usage measures, currencies, taxes, invoicing, payment terms, minimum commitments, credits and
          cancellation rights appear in the order form. The customer must pay undisputed amounts when due and is
          responsible for taxes other than taxes on FintecConnect’s net income.
        </p>
        <p>
          FintecConnect may suspend or limit access after notice for overdue undisputed amounts, security risk,
          unlawful use, sanctions risk, provider suspension, regulatory direction, data-protection risk or breach
          of these Terms. It will limit the suspension to the affected scope where reasonably practicable and
          restore access when the cause is resolved.
        </p>
      </>
    ),
  },
  {
    id: "intellectual-property",
    nav: "Intellectual property",
    title: "11. Intellectual property",
    body: (
      <>
        <p>
          FintecConnect and its licensors own the service, software, APIs, documentation, designs, templates,
          modules, workflows, connectors, improvements, models, know-how, trademarks and other provider materials.
          The customer receives a limited, non-exclusive, non-transferable, non-sublicensable right to use them
          during the subscription for the contracted purpose.
        </p>
        <p>
          The customer owns or controls its data, marks, customer content, product rules and configurations. It
          grants FintecConnect permission to use customer marks and content only to provide the service, support
          agreed implementation and identify the customer publicly where the order form permits it. No case study,
          logo, client claim or partner claim is authorised unless separately approved.
        </p>
        <p>
          Feedback may be used without restriction if it does not disclose customer confidential information.
          Open-source software remains subject to its applicable licence.
        </p>
      </>
    ),
  },
  {
    id: "confidentiality",
    nav: "Confidentiality",
    title: "12. Confidentiality",
    body: (
      <>
        <p>
          Each party must protect the other party’s confidential information with reasonable care, use it only for
          the agreement and disclose it only to personnel, advisers, providers or authorities that need it and are
          bound by confidentiality.
        </p>
        <p>
          Confidential information excludes information that is public without breach, already lawfully known,
          independently developed or lawfully received without restriction. A party may disclose information when
          law requires it, after giving notice where legally permitted.
        </p>
        <p>
          Financial-crime information, suspicious-activity information, sanctions investigations, credentials,
          private keys, security findings, tenant data and regulated customer information require heightened
          access control. Nothing in these Terms requires a party to disclose information where doing so would
          breach a non-disclosure or anti-tipping-off rule.
        </p>
      </>
    ),
  },
  {
    id: "warranties",
    nav: "Warranties and disclaimers",
    title: "13. Warranties and disclaimers",
    body: (
      <>
        <p>
          Each party warrants that it has authority to enter the agreement and will comply with laws that apply to
          its performance.
        </p>
        <p>
          FintecConnect warrants only that it will provide the contracted service materially as described in the
          applicable service documentation. The customer’s sole remedy for a material failure is the remedy stated
          in the service schedule or, if none is stated, a reasonable correction or repeat performance.
        </p>
        <p>
          Except for express warranties in the signed agreement, the service is provided to the maximum extent
          permitted by law without implied warranties of merchantability, fitness for a particular purpose, title,
          non-infringement, uninterrupted availability, error-free operation, specific result, regulator
          acceptance, licensing, compliance, fraud prevention, financial recovery or launch time.
        </p>
        <p>
          FintecConnect does not warrant a partner, provider, data source, screening result, model output, score,
          alert, decision, connector, market, currency, jurisdiction, legal interpretation or customer outcome. The
          customer must validate outputs and maintain human and operational controls.
        </p>
      </>
    ),
  },
  {
    id: "indemnities",
    nav: "Indemnities",
    title: "14. Indemnities",
    body: (
      <>
        <p>
          The order form or master agreement must specify any indemnities. Unless expressly agreed, each party is
          responsible for its own acts, omissions, personnel, contractors, data, instructions, regulatory
          obligations, taxes, claims and law violations.
        </p>
        <p>
          If an IP infringement indemnity is agreed, FintecConnect may modify, replace or terminate the affected
          service and refund unused prepaid fees as the exclusive remedy, subject to the negotiated exclusions.
          Customer indemnities should address unlawful data, customer products, financial claims, regulatory acts,
          sanctions, marketing, misuse, instructions and third-party disputes only to the extent agreed.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    nav: "Liability limits",
    title: "15. Liability limits",
    body: (
      <>
        <p>
          The liability cap, exclusions, super-cap categories and consequential-loss treatment must be completed in
          the signed agreement. No blanket cap should be published until counsel chooses a lawful and commercially
          approved structure.
        </p>
        <p>
          Subject to mandatory law, neither party is liable for indirect, incidental, special, punitive or
          consequential loss, lost profits, lost revenue, lost goodwill, loss of anticipated savings or loss of data
          except to the extent the agreement expressly states otherwise. Direct restoration or replacement costs
          may be treated differently where stated.
        </p>
        <p>
          Nothing excludes liability that cannot lawfully be excluded, including fraud, wilful misconduct, death or
          personal injury caused by negligence, or other mandatory categories. The final agreement must address
          confidentiality, data protection, security incidents, IP infringement, payment obligations and
          indemnities expressly rather than relying on this general section.
        </p>
      </>
    ),
  },
  {
    id: "termination",
    nav: "Term, termination and exit",
    title: "16. Term, termination and exit",
    body: (
      <>
        <p>
          The term, renewal and termination rights are stated in the order form. A party may terminate for material
          breach that is not cured within the agreed period, insolvency, unlawful performance, prolonged force
          majeure or another agreed ground.
        </p>
        <p>
          On termination, access ends on the agreed date. FintecConnect will provide the contracted export or
          transition assistance, subject to fees, security controls and lawful retention. The customer must pay
          outstanding amounts, return or delete provider confidential information, disable credentials and stop
          using the service and marks.
        </p>
        <p>
          Personal data will be returned or deleted under the data processing agreement and retention schedule.
          Some records may be retained for legal, regulatory, security, audit, dispute or backup purposes.
        </p>
      </>
    ),
  },
  {
    id: "compliance",
    nav: "Compliance, sanctions and acceptable counterparties",
    title: "17. Compliance, sanctions and acceptable counterparties",
    body: (
      <>
        <p>
          Each party must comply with applicable anti-bribery, sanctions, export-control, AML/CFT, fraud,
          data-protection and modern-slavery requirements relevant to its performance. FintecConnect may refuse or
          suspend activity where a customer, user, partner, transaction, destination or instruction creates
          sanctions, fraud, crime, safety or legal risk.
        </p>
        <p>
          The customer must not use the service to evade a licence, conceal beneficial ownership, facilitate money
          laundering or terrorist financing, circumvent sanctions, mislead a regulator, submit false information,
          or create unauthorised access to financial products.
        </p>
        <p>
          Compliance features are configurable support. They do not make the customer compliant and do not
          transfer the customer’s legal obligations to FintecConnect.
        </p>
      </>
    ),
  },
  {
    id: "force-majeure",
    nav: "Force majeure and business continuity",
    title: "18. Force majeure and business continuity",
    body: (
      <>
        <p>
          Neither party is liable for delay caused by events outside reasonable control, including provider
          failure, cloud or network outage, telecommunications failure, cyberattack, war, civil emergency, natural
          disaster, epidemic, labour dispute, government action, sanctions change or regulator direction. The
          affected party must take reasonable steps to mitigate and resume performance.
        </p>
        <p>
          Business continuity, backup, recovery and exit commitments apply only as documented in the service
          schedule. The customer must maintain its own continuity plan, manual procedures, reconciliation process
          and alternative arrangements for critical financial and compliance operations.
        </p>
      </>
    ),
  },
  {
    id: "notices",
    nav: "Notices, assignment and subcontracting",
    title: "19. Notices, assignment and subcontracting",
    body: (
      <>
        <p>
          Notices must be sent to the addresses in the order form or account. Operational notices may be delivered
          through the service. Legal notices must use the agreed channel.
        </p>
        <p>
          Neither party may assign the agreement except to an affiliate or successor in a merger, reorganisation or
          sale of substantially all relevant assets, subject to the agreement. FintecConnect may use subcontractors
          and subprocessors while remaining responsible for its contracted obligations. The customer may not
          transfer access or data to an unauthorised third party.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    nav: "Changes and general terms",
    title: "20. Changes and general terms",
    body: (
      <>
        <p>
          FintecConnect may update these Terms for future use. Material changes will be notified through the
          service or contract contact. Continued use after the effective date means the customer accepts the
          changed Terms only where applicable law and the contract permit that method of acceptance.
        </p>
        <p>
          If a provision is invalid, the rest remains effective. A waiver must be written. These Terms and the
          signed agreement form the entire agreement for the service. No purchase-order term changes the agreement
          unless accepted in writing. These Terms do not create a partnership, agency, fiduciary relationship,
          employment relationship or regulated appointment.
        </p>
      </>
    ),
  },
  {
    id: "governing-law",
    nav: "Governing law and disputes",
    title: "21. Governing law and disputes",
    body: (
      <p>
        The governing law, courts, arbitration rules, language, interim-relief rights and service of process must be
        completed by counsel for the contracting entity and customer. No default jurisdiction should be published.
      </p>
    ),
  },
  {
    id: "publication-controls",
    nav: "Publication controls",
    title: "22. Publication controls",
    body: (
      <p>
        Before publication, 316 Group must replace every bracketed field; align these Terms with the master
        services agreement, DPA, security schedule, order form, service levels, partner terms and customer terms;
        define the exact entity and regulated role; validate module names and availability; approve fees and
        liability language; confirm export, retention and incident processes; and obtain local review for each
        target market.
      </p>
    ),
  },
  {
    id: "references",
    nav: "Legal drafting references",
    title: "Legal drafting references",
    body: (
      <>
        <p>
          The operational clauses concerning privacy roles, processing instructions, transfers, marketing, cookies,
          automated decisions, financial-crime confidentiality and cardholder-data boundaries were shaped by the
          official materials listed below. They are drafting references and do not replace the final negotiated
          contract or local legal advice.
        </p>
        <ol className="mt-4 space-y-1 text-slate-500">
          <li>[1] UK/EU GDPR Article 28</li>
          <li>[2] ICO automated decision-making guidance</li>
          <li>[3] EU AML Directive</li>
          <li>[4] PCI SSC scoping guidance</li>
          <li>[5] Nigeria GAID 2025</li>
          <li>[6] South Africa POPIA</li>
        </ol>
      </>
    ),
  },
];
