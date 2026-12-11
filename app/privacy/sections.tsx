import Link from "next/link";

import type { LegalSection } from "@/components/legal/LegalDocument";

/*
 * FintecConnect Privacy Policy, from FintecConnect_Privacy_Policy.pdf.
 * Each section's `nav` is its label in the page's left menu; `id` is its #anchor.
 */

const PRIVACY_EMAIL = "privacy@fintecconnect.com";
const INFO_EMAIL = "info@fintecconnect.com";

const PrivacyEmail = () => <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a>;

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: "purpose-and-scope",
    nav: "Purpose and scope",
    title: "1. Purpose and scope",
    body: (
      <>
        <p>
          This Privacy Policy explains how the FintecConnect platform and service processes personal data.
          FintecConnect is a modular financial-technology platform and partner-orchestration layer created by 316
          Group. It is designed for banks, credit unions, fintechs, payment service providers, neobanks, crypto
          businesses, insurers and related institutions.
        </p>
        <p>
          FintecConnect has separate product surfaces. This policy covers the public marketing website, protected
          institution platform, white-label customer channels, developer ecosystem, partner ecosystem, support
          services, sales and demo processes, and related websites or applications that link to this policy. A client
          institution may publish an additional notice for its own financial product. That notice may explain
          processing for which the client, rather than FintecConnect, is the controller.
        </p>
        <p>
          FintecConnect is enabling technology. It is not automatically a bank, payment institution, card issuer,
          insurer, custodian, regulator, financial-crime authority, legal adviser, MLRO/AMLRO, DPO or authorised
          signatory. The regulated role and the controller or processor role must be determined for each client,
          module, legal entity, product, jurisdiction and data flow.
        </p>
        <p>
          This policy does not replace a client institution’s customer notice, terms, consent language, complaints
          process, financial-services disclosures or regulatory responsibility. Where a client institution determines
          the purposes and means of processing, that institution remains responsible for giving its own legally
          appropriate notice and handling its controller duties.
        </p>
      </>
    ),
  },
  {
    id: "information-we-process",
    nav: "Information we may process",
    title: "2. Information we may process",
    body: (
      <>
        <p>
          The exact fields depend on the service, contract, configuration, jurisdiction and client institution. We do
          not ask a public website visitor to submit real customer, identity, financial, biometric, authentication or
          KYB evidence through a demo form unless the relevant production workflow and notice expressly permit it.
        </p>
        <p>We may process the following categories:</p>
        <ul>
          <li>
            <strong>Identity and contact information:</strong> name, business role, email, telephone number, postal
            address, country, employer, account identifiers and communication preferences.
          </li>
          <li>
            <strong>Account and access information:</strong> username, password hash, multi-factor authentication
            records, recovery information, roles, permissions, tenant, program and environment identifiers, session
            data and access history.
          </li>
          <li>
            <strong>Business and institutional information:</strong> legal-entity details, registration information,
            ownership and control information, directors, beneficial owners, persons with significant control,
            business activity, licences, jurisdictions, products, risk profile and onboarding responses.
          </li>
          <li>
            <strong>Verification and compliance information:</strong> identity documents, proof of address,
            corporate documents, screening results, sanctions and politically exposed person indicators,
            adverse-media results, source-of-funds or source-of-wealth information, risk assessments, cases, reviews,
            decisions, evidence, reports and audit trails. Some of this information may be sensitive or subject to
            financial-crime confidentiality.
          </li>
          <li>
            <strong>Financial and transaction information:</strong> account, wallet, card, payment, transfer,
            balance, ledger, fee, settlement, treasury, reconciliation, dispute, chargeback and foreign-exchange
            records; bank or payment details; and, where configured, crypto-asset addresses, transaction identifiers
            or custody-related records. FintecConnect does not assume custody of crypto-assets or private keys unless
            a separate contract and lawful operating model say so.
          </li>
          <li>
            <strong>Fraud, security and device information:</strong> IP address, device and browser information,
            authentication events, security logs, fraud signals, risk scores, rules, model outputs, reason codes,
            alerts, investigations, feedback and system-health information.
          </li>
          <li>
            <strong>Usage and technical information:</strong> pages, screens, features, APIs, SDKs, webhooks,
            documentation, sandbox activity, support events, error reports, telemetry, cookies and similar
            technologies.
          </li>
          <li>
            <strong>Communications and support information:</strong> enquiries, demo requests, support tickets,
            recordings where lawfully disclosed, survey responses, feedback, complaints and correspondence.
          </li>
          <li>
            <strong>Professional and commercial information:</strong> employment role, organisation, procurement
            details, contract, billing, tax and account-management information.
          </li>
          <li>
            <strong>Marketing and preference information:</strong> consent records, objections, suppression records,
            campaign interactions and preference-centre choices.
          </li>
        </ul>
        <p>
          We may receive information from the relevant individual, a client institution, an authorised administrator,
          a regulated or infrastructure partner, identity or verification providers, sanctions and fraud data
          providers, public registers, service providers, security tools, analytics tools and lawful public sources. A
          client institution is responsible for ensuring that it has a lawful basis and appropriate notice when it
          sends personal data to FintecConnect.
        </p>
      </>
    ),
  },
  {
    id: "responsibility",
    nav: "How responsibility is allocated",
    title: "3. How responsibility is allocated",
    body: (
      <>
        <p>
          FintecConnect may act as a controller, processor, operator, service provider, contractor, joint controller
          or another legally recognised role. The correct role depends on who determines the purposes and essential
          means of the processing.
        </p>
        <p>
          For the public website, sales, account management, service security, billing, support, product improvement
          and FintecConnect’s own administration, FintecConnect will usually determine the purposes and may act as a
          controller, subject to the deployment and contract.
        </p>
        <p>
          For institution-configured customer onboarding, KYC/KYB, AML, sanctions, transaction monitoring, fraud
          operations, customer support, payment, account, card, wallet, ledger or reporting workflows, the client
          institution may determine the purposes and means. FintecConnect may then act as a processor, operator or
          service provider under the client agreement. The institution remains responsible for its product, customer
          notice, lawful instructions, regulatory decisions, customer outcomes, filings and accountable human
          approvals.
        </p>
        <p>
          Where FintecConnect and a client jointly determine purposes and means, the parties will document their
          responsibilities in the applicable agreement. Where a partner independently determines its processing, that
          partner may be a separate controller. A client may receive personal data from a partner under its own notice
          and terms.
        </p>
        <p>
          Our contracts may include a data processing agreement, security schedule, subprocessor terms,
          international-transfer mechanism, service-specific schedule, responsibility assignment matrix and
          instructions for deletion, return, retention, audit and incident handling. Those documents control where
          they lawfully and expressly vary this policy.
        </p>
      </>
    ),
  },
  {
    id: "purposes-and-legal-bases",
    nav: "Purposes and legal bases",
    title: "4. Purposes and legal bases",
    body: (
      <>
        <p>
          We use personal data only for identified, compatible purposes. The legal basis depends on the jurisdiction,
          role, data category and processing activity. We will document the selected basis before processing where
          the law requires it.
        </p>
        <p>The purposes may include:</p>
        <ol className="list-decimal space-y-3 pl-6 marker:text-slate-500">
          <li>
            <strong>Providing and securing the service.</strong> We create accounts, authenticate users, apply
            permissions, operate tenant isolation, deliver modules, process APIs and webhooks, monitor availability,
            prevent abuse and keep records of material platform actions. The basis may be contract, legitimate
            interests, legal obligation or another basis available in the relevant jurisdiction.
          </li>
          <li>
            <strong>Institution onboarding and KYB.</strong> We verify institutions, ownership, control, business
            activity, licences and risk information. The basis may be contract, legal obligation, legitimate
            interests, public interest or another basis selected by the responsible institution.
          </li>
          <li>
            <strong>KYC, AML, sanctions, fraud and financial-crime controls.</strong> We support identity,
            beneficial-ownership, sanctions, PEP, adverse-media, transaction-monitoring, fraud, case-management and
            reporting workflows. The accountable institution, MLRO/AMLRO, sanctions officer or other authorised person
            remains responsible for decisions and submissions. Some records may be restricted by law, legal
            privilege, investigation controls or anti-tipping-off rules.
          </li>
          <li>
            <strong>Operating financial-product modules.</strong> We process the data needed for accounts, wallets,
            cards, payments, transfers, ledger postings, reconciliation, treasury, disputes, support and reporting.
            The client institution’s notice and contract may provide additional detail.
          </li>
          <li>
            <strong>Automated assistance and risk analytics.</strong> We may use rules, statistical methods or AI to
            retrieve, classify, reconcile, explain, draft, route, alert, score or prioritise work. We will not
            describe an output as a final regulatory, sanctions, suspicious-activity, credit or customer decision
            unless the applicable workflow and law permit it. Accountable human review, approval, override,
            explanation and challenge controls apply where required.
          </li>
          <li>
            <strong>Service administration.</strong> We manage contracts, billing, procurement, support, service
            communications, complaints, audits, records and business continuity.
          </li>
          <li>
            <strong>Security, fraud prevention and resilience.</strong> We detect attacks, credential abuse,
            unauthorised access, malicious automation, fraud patterns, data leakage and service disruption.
          </li>
          <li>
            <strong>Product development and service improvement.</strong> We may use aggregated, de-identified or
            appropriately restricted information to test, debug, measure and improve the service. We will not use
            client-confidential production data for a new purpose without an appropriate legal basis, contractual
            permission and safeguards.
          </li>
          <li>
            <strong>Marketing.</strong> We send service and product communications where lawful. Electronic
            marketing uses the applicable consent, customer-relationship exception, opt-out and suppression rules. We
            do not treat silence as consent where the law requires an affirmative act.
          </li>
          <li>
            <strong>Legal and corporate purposes.</strong> We comply with law, court orders and lawful authority
            requests; establish, exercise or defend legal claims; manage a merger, financing, sale or reorganisation;
            and maintain records required for accountability.
          </li>
        </ol>
        <p>
          Where we rely on legitimate interests, we will identify the interest, assess necessity, balance it against
          rights and record the result. Where we rely on consent, the request will be specific, informed and
          distinguishable from unrelated terms. Consent may be withdrawn, but withdrawal does not invalidate earlier
          lawful processing.
        </p>
      </>
    ),
  },
  {
    id: "sensitive-information",
    nav: "Sensitive and restricted information",
    title: "5. Sensitive, financial-crime and restricted information",
    body: (
      <>
        <p>
          KYC, KYB, biometric, health, racial or ethnic, criminal-offence, sanctions, PEP, transaction, account, card
          and other financial information may be sensitive or specially regulated. We process it only where the
          applicable law, contract, instruction and control framework permit it.
        </p>
        <p>
          Financial-crime investigations, suspicious-activity reports, sanctions investigations, protected
          intelligence and related reasoning may be restricted to authorised personnel. We may withhold, delay or
          limit information where disclosure would breach a legal restriction, compromise an investigation, create
          tipping-off risk, disclose another person’s confidential information or prejudice security. A restriction
          is applied only to the extent permitted by law and remains subject to required complaint or supervisory
          routes.
        </p>
        <p>
          FintecConnect does not make an autonomous regulatory determination. AI and automation may assist with
          evidence retrieval, calculations, reconciliation, drafting, alerts and workflow routing. Human officers
          retain responsibility for high-impact decisions, suspicion assessments, sanctions decisions, customer
          outcomes, regulatory attestations and submissions.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    nav: "Sharing and recipients",
    title: "6. Sharing and recipients",
    body: (
      <>
        <p>We may disclose personal data to:</p>
        <ul>
          <li>the relevant client institution, its authorised personnel and its professional advisers;</li>
          <li>
            infrastructure and regulated partners for banking, payments, cards, wallets, custody, identity,
            verification, sanctions, fraud, communications, analytics or other contracted services;
          </li>
          <li>subprocessors that host, secure, support, monitor, back up or operate defined service components;</li>
          <li>group companies and professional advisers under confidentiality and access controls;</li>
          <li>
            regulators, courts, law-enforcement bodies, tax authorities, financial-intelligence units and other
            authorities where required or permitted;
          </li>
          <li>
            auditors, insurers, investors, financing parties and transaction advisers subject to confidentiality and
            lawful disclosure controls; and
          </li>
          <li>another party where you direct or authorise the disclosure.</li>
        </ul>
        <p>
          We do not sell personal data in the ordinary meaning of a commercial data-broker sale. If a jurisdiction
          treats targeted advertising, cross-context behavioural advertising, sharing or another disclosure as a sale
          or similar activity, the applicable notice and opt-out mechanism will state that treatment.
        </p>
      </>
    ),
  },
  {
    id: "partner-onboarding",
    nav: "Partner onboarding and due diligence",
    title: "Third-party partner onboarding and additional due diligence",
    body: (
      <>
        <p>
          FintecConnect may connect a client or institution to third-party integrator partners, including banks,
          payment institutions, card processors, identity and verification providers, sanctions and fraud-data
          providers, wallet or custody providers, cloud providers, communications providers and other
          financial-infrastructure or technology providers.
        </p>
        <p>
          A partner is a separate organisation. It may independently determine why and how it processes personal
          data. A partner may therefore act as an independent controller, or another legally recognised role, for its
          own onboarding, risk, compliance, service delivery, customer support, billing, monitoring and
          recordkeeping. The partner’s own privacy notice, terms of use and data-processing terms apply to its
          processing.
        </p>
        <p>
          Partner onboarding is separate from FintecConnect onboarding. A partner may require additional or refreshed
          KYB, KYC, beneficial-ownership, sanctions, source-of-funds, source-of-wealth, licensing, security, credit,
          technical or operational due diligence. It may collect documents, attestations, interviews, business plans,
          policies, transaction forecasts or other information directly from the institution or through
          FintecConnect. The partner may approve, reject, delay, limit, suspend or terminate access based on its own
          legal obligations, risk policy, licensing position, provider requirements or service terms.
        </p>
        <p>
          Where a client requests a partner connection, FintecConnect may share the information and documents
          reasonably necessary for that onboarding, subject to the applicable contract, data-processing agreement,
          privacy notice, lawful instructions and transfer safeguards. The client institution is responsible for
          ensuring that it has the authority, notices, consents and lawful basis needed to provide information about
          its owners, controllers, officers, customers, agents or other individuals. FintecConnect may ask for the
          same information again where the partner requires a separate verification or where the legal basis,
          purpose, data quality, retention or access controls differ.
        </p>
        <p>
          FintecConnect does not control a partner’s eligibility decision, licence, regulatory status, risk appetite,
          fees, data practices, security environment, retention period, service availability or customer
          relationship. A connector does not make FintecConnect the provider of the underlying regulated service. A
          partner’s receipt or approval of information does not mean that FintecConnect has verified the partner’s
          legal or regulatory status beyond the scope of the applicable partner review.
        </p>
        <p>
          Before enabling a partner, the deployment owner must record the parties’ roles, purposes, data categories,
          recipients, locations, transfer mechanism, retention, access controls, incident contacts and
          customer-notice requirements. A current list of FintecConnect subprocessors and relevant third-party
          partners is available by contacting <a href={`mailto:${INFO_EMAIL}`}>{INFO_EMAIL}</a>. Customers may request
          the list through their account or contract contact.
        </p>
      </>
    ),
  },
  {
    id: "international-transfers",
    nav: "International transfers",
    title: "7. International transfers",
    body: (
      <>
        <p>
          FintecConnect may use providers, personnel, group companies or partners in countries different from the
          country where data was collected. Before a restricted transfer, we identify the destination, recipient,
          role, data, purpose, transfer mechanism and supplementary safeguards required by the applicable law.
        </p>
        <p>
          Safeguards may include an adequacy decision, approved contractual clauses, UK International Data Transfer
          Agreement or Addendum, binding corporate rules, an approved code or certification, consent, contract
          necessity, public-interest grounds or another lawful mechanism. We maintain transfer records and reassess
          them when law, provider, destination or risk changes.
        </p>
        <p>
          For Kenya, Nigeria, South Africa, Egypt, Ghana, the UK, the EU and other jurisdictions, the required
          mechanism may differ. No country is treated as adequate merely because it is a common hosting destination.
          The applicable client agreement or jurisdiction schedule should identify the mechanism used for each
          material transfer.
        </p>
      </>
    ),
  },
  {
    id: "retention-and-deletion",
    nav: "Retention and deletion",
    title: "8. Retention and deletion",
    body: (
      <>
        <p>
          We retain personal data only for as long as needed for the stated purpose, the client’s documented
          instruction, a contract, a legal or regulatory duty, an active dispute, security investigation, financial
          reconciliation, audit requirement or legal hold. Retention periods vary by record type and jurisdiction.
        </p>
        <p>
          The applicable retention periods are documented in the FintecConnect Data Retention and Deletion Schedule.
          The schedule identifies the baseline period, trigger, deletion or review event and exceptions for account
          and access records, KYB/KYC evidence, AML and sanctions cases, transaction and ledger records, card and
          payment records, support records, security logs, backups, marketing preferences, cookie consent and legal
          holds. A client institution’s deployment-specific schedule, mandatory law, signed contract, active dispute,
          investigation, regulatory request or legal hold may require a different period. We review the schedule
          periodically and delete or anonymise personal data when the applicable purpose and retention obligation
          end.
        </p>
        <p>
          Deletion may be delayed or limited where law requires retention, a client instruction conflicts with a
          legal duty, records are needed to establish or defend claims, or a restricted financial-crime record cannot
          be disclosed or erased. We will apply access controls and document the reason.
        </p>
        <p>
          When a processor service ends, FintecConnect will return or delete personal data as required by the
          contract, subject to lawful retention, backup-cycle and evidential requirements. Deletion from active
          systems may not immediately remove data from encrypted backups, which will be isolated and overwritten under
          the retention schedule.
        </p>
      </>
    ),
  },
  {
    id: "security",
    nav: "Security",
    title: "9. Security",
    body: (
      <>
        <p>
          We use technical and organisational measures appropriate to the nature and risk of the information. These
          may include tenant, program and environment separation; least-privilege access; strong authentication;
          encryption in transit and at rest where appropriate; secrets management; logging; monitoring; vulnerability
          management; secure development; backup and recovery; incident response; segregation of duties;
          maker-checker approval; supplier controls; staff confidentiality; testing; and controlled deletion.
        </p>
        <p>
          Security controls vary by service and contract. This policy does not create a representation that every
          module has the same control, certification, availability, recovery objective or security feature. Any
          security, certification or compliance claim must be supported by the current evidence register and
          applicable contract.
        </p>
        <p>
          No internet service is risk-free. You must protect credentials, use approved channels, restrict
          administrator access and notify the appropriate party of suspected compromise.
        </p>
      </>
    ),
  },
  {
    id: "breach-and-incident-handling",
    nav: "Breach and incident handling",
    title: "10. Breach and incident handling",
    body: (
      <>
        <p>
          We maintain an incident process that classifies events, contains access, preserves evidence, investigates
          impact, coordinates with the relevant client and provider, and makes legally required notifications. A
          processor will escalate a qualifying incident to the responsible controller within the contract and
          applicable legal deadline. A controller will notify the relevant authority and affected people when
          required.
        </p>
        <p>
          The applicable deadline depends on the jurisdiction and event. Examples include the UK/EU 72-hour
          supervisory-authority framework, Kenya’s controller and processor escalation periods, Nigeria’s
          qualifying-risk framework, Ghana’s “as soon as reasonably practicable” standard, South Africa’s
          notification standard and Egypt’s statutory timing. Those examples do not replace the incident plan for a
          specific deployment.
        </p>
        <p>
          We will not notify an individual where a lawful exception applies, including where notice would compromise
          an investigation, violate a legal restriction or create disproportionate risk. We will document the
          decision.
        </p>
      </>
    ),
  },
  {
    id: "your-rights",
    nav: "Your rights",
    title: "11. Your rights",
    body: (
      <>
        <p>
          Depending on your location, role and the responsible entity, you may have rights to access, correction,
          deletion or erasure, restriction, objection, portability, withdrawal of consent, complaint, information
          about processing, and safeguards against certain solely automated decisions. You may also have rights to
          opt out of direct marketing, sale, sharing or targeted advertising where applicable.
        </p>
        <p>
          To submit a request, contact <PrivacyEmail /> and identify the organisation, account, service and right
          requested. We may request proportionate information to verify identity and authority. A client institution
          may need to handle a request where it is the controller. We will route or assist as required by the
          contract and law.
        </p>
        <p>
          We will respond within the applicable legal period. The period and available exemptions differ across
          jurisdictions. We may refuse, limit or charge for a request only where the applicable law permits it. We
          will explain the reason and available complaint route unless a legal restriction prevents us from doing so.
        </p>
      </>
    ),
  },
  {
    id: "california",
    nav: "California privacy notice",
    title: "California privacy notice",
    body: (
      <>
        <p>
          This California section applies to California residents to the extent FintecConnect Limited is subject to
          the California Consumer Privacy Act, as amended, and its implementing regulations. The final version must be
          checked against the entity’s revenue, data-volume, business, service-provider, contractual and other
          applicability facts before publication.
        </p>

        <h3>Categories of personal information</h3>
        <p>
          In the preceding 12 months, FintecConnect may have collected the following categories of personal
          information, depending on the service and the information provided:
        </p>
        <ul>
          <li>
            identifiers and contact details, such as name, email address, telephone number, account identifier, IP
            address and online identifier;
          </li>
          <li>
            personal or commercial information, such as account, contract, billing, support, business and
            professional information;
          </li>
          <li>
            characteristics of protected classifications where provided or lawfully generated for a defined
            compliance purpose;
          </li>
          <li>
            commercial information, such as products, services, transactions, payment, card, wallet, account,
            dispute and partner-service activity;
          </li>
          <li>
            internet or other electronic network activity, such as browser, device, session, API, feature, security
            and usage activity;
          </li>
          <li>
            geolocation information where collected and needed for security, jurisdiction, service or compliance
            purposes;
          </li>
          <li>
            professional or employment-related information, such as organisation, role, authority and procurement
            information;
          </li>
          <li>
            sensitive personal information, such as account credentials, government identifiers, financial-account
            or card information, precise geolocation, biometric information, identity-verification data, sanctions or
            criminal-record information where applicable, and the contents of communications submitted to us; and
          </li>
          <li>
            inferences drawn from the information above, such as security signals, fraud indicators, risk
            classifications, preferences or service-interest indicators.
          </li>
        </ul>
        <p>
          We collect these categories from individuals, client institutions, authorised administrators, partners,
          service providers, public sources, devices and our own systems. We use them for the purposes described in
          this Privacy Policy, including providing and securing the service, onboarding, KYB/KYC, AML and sanctions
          workflows, fraud prevention, transactions and ledger operations, support, billing, compliance, service
          improvement, legal obligations and communications.
        </p>
        <p>
          FintecConnect does not use sensitive personal information to infer characteristics about a person. Where we
          use sensitive personal information, we use it only as reasonably necessary to provide the requested
          service, prevent fraud or security incidents, perform compliance and legal functions, process transactions,
          maintain accounts, or for another purpose permitted by applicable law and contract.
        </p>

        <h3>California rights</h3>
        <p>
          Subject to applicable exceptions and verification requirements, California residents may have the right
          to:
        </p>
        <ul>
          <li>
            know the categories and specific pieces of personal information collected, the sources, purposes and
            categories of recipients;
          </li>
          <li>
            request deletion of personal information, subject to legal, security, transaction, dispute,
            fraud-prevention, financial-crime, contractual and other permitted exceptions;
          </li>
          <li>request correction of inaccurate personal information;</li>
          <li>
            opt out of the sale or sharing of personal information, if FintecConnect engages in activity legally
            treated as a sale or sharing;
          </li>
          <li>limit the use or disclosure of sensitive personal information where the CCPA provides that right;</li>
          <li>
            opt out of certain profiling or automated decision-making activity where applicable law provides that
            right; and
          </li>
          <li>receive equal service and price without unlawful discrimination for exercising a privacy right.</li>
        </ul>
        <p>
          FintecConnect does not sell personal information for money in the ordinary meaning of that term. Before
          publication, the privacy owner must determine whether any advertising, analytics, partner, referral,
          data-enrichment or cross-context activity is legally treated as a sale or sharing. If it is, the live notice
          must identify the relevant categories, purposes, recipients and opt-out method.
        </p>

        <h3>How to submit a request</h3>
        <p>Submit a California privacy request by:</p>
        <ul>
          <li>
            emailing <PrivacyEmail />
          </li>
        </ul>
        <p>
          The request should state that it is a California privacy request, identify the requester, describe the
          right requested and identify the account, institution or service involved. We will use reasonable methods
          to verify identity and authority. We may ask for information that matches records we already hold. We will
          not request sensitive information solely to verify identity unless necessary and permitted.
        </p>
        <p>
          Where a client institution is the controller for the relevant processing, we may route the request to that
          institution or ask the requester to contact it. This does not remove any right that applies to processing
          for which FintecConnect is responsible.
        </p>
        <p>
          We will respond within the period required by applicable law. We may extend the response period where
          permitted and will explain the reason. If we cannot comply, we will explain the reason and identify any
          available appeal or complaint route.
        </p>

        <h3>Authorised agents</h3>
        <p>
          A California resident may use an authorised agent to submit a request where permitted by law. We may require
          the agent to provide proof of written authorisation from the resident, require the resident to verify
          identity directly, or require the agent to verify their own identity. A request submitted through an
          authorised agent must be sent to <PrivacyEmail /> with the required authorisation and verification
          information.
        </p>

        <h3>Appeals and complaints</h3>
        <p>
          If we deny a request in whole or in part, the requester may appeal by emailing <PrivacyEmail />. The appeal
          should include the original request, our response and the reason the requester believes the decision should
          be reconsidered. We will review the appeal and respond within the period required by applicable law.
        </p>
        <p>
          A California resident may complain to the California Privacy Protection Agency or another competent
          authority where permitted by law. Nothing in this section limits rights under the CCPA or other applicable
          law.
        </p>

        <h3>Global Privacy Control and opt-out signals</h3>
        <p>
          FintecConnect will honour Global Privacy Control or another legally recognised opt-out preference signal
          where required by applicable law and where the relevant technology is active.
        </p>
        <p>
          An opt-out signal may apply to the browser or device that sends it. It may not identify every account or
          device associated with a person unless the law, account setting or approved implementation provides that
          association. The live implementation must explain how the signal affects sale, sharing, targeted
          advertising, cookies and other optional processing.
        </p>

        <h3>Non-discrimination</h3>
        <p>
          FintecConnect will not unlawfully discriminate against a California resident for exercising a privacy right.
          Unless permitted by law, we will not deny goods or services, charge a different price, provide a different
          quality of service or threaten such treatment because a person exercised a privacy right.
        </p>
        <p>
          The California section must be reviewed whenever the entity, service-provider contracts, advertising tools,
          partner integrations, analytics, data categories, request process or applicable California law changes.
        </p>
      </>
    ),
  },
  {
    id: "children",
    nav: "Children",
    title: "12. Children",
    body: (
      <p>
        FintecConnect is a business and institutional service. It is not directed to children. We do not knowingly
        collect children’s personal data through the public marketing website for an unrelated purpose. A client
        institution may configure a lawful service involving minors only after completing the required age, consent,
        safeguarding, product and jurisdiction analysis.
      </p>
    ),
  },
  {
    id: "cookies",
    nav: "Cookies and similar technologies",
    title: "13. Cookies and similar technologies",
    body: (
      <>
        <p>
          We use essential cookies and similar technologies to provide security, authentication, session continuity,
          preferences and requested functions. We use analytics, personalisation, advertising or other non-essential
          technologies only where the applicable law and the consent interface permit them.
        </p>
        <p>
          The separate <Link href="/cookies/">FintecConnect Cookies Settings</Link> explains categories, purposes,
          providers, retention, consent, withdrawal and preference controls. The live policy must match the deployed
          cookie and SDK inventory. No cookie name or provider should be published unless it is present in the
          relevant environment.
        </p>
      </>
    ),
  },
  {
    id: "marketing",
    nav: "Marketing and communications",
    title: "14. Marketing and communications",
    body: (
      <>
        <p>
          Service messages may include account, security, operational, compliance, incident, billing and
          transactional notices. They are not marketing merely because they mention a service needed to administer the
          contract.
        </p>
        <p>
          Product marketing is sent only where the applicable law permits it. Each electronic marketing message will
          identify the sender and provide a simple way to stop further messages. We maintain suppression records so an
          objection is respected. A client institution’s marketing is its responsibility unless FintecConnect is
          separately instructed and authorised to send it.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    nav: "Changes to this policy",
    title: "15. Changes to this policy",
    body: (
      <p>
        We may update this policy when our services, processing, providers, legal obligations or security controls
        change. We will publish the new version with a new effective date. If a change materially affects rights or
        purposes, we will provide any additional notice or consent required by law.
      </p>
    ),
  },
  {
    id: "complaints",
    nav: "Complaints and supervisory authorities",
    title: "16. Complaints and supervisory authorities",
    body: (
      <>
        <p>
          Contact us first at <PrivacyEmail />. You may also complain to the supervisory authority in the country
          where you live, work or believe an infringement occurred. The relevant authority may include the UK
          Information Commissioner’s Office, an EU supervisory authority, Kenya’s Office of the Data Protection
          Commissioner, Nigeria’s Nigeria Data Protection Commission, Ghana’s Data Protection Commission, South
          Africa’s Information Regulator or Egypt’s Personal Data Protection Centre, depending on the processing and
          applicable law.
        </p>
        <p>
          The correct authority and complaint route must be verified for the responsible legal entity and deployment
          before publication.
        </p>
      </>
    ),
  },
  {
    id: "jurisdiction-schedules",
    nav: "Jurisdiction schedules",
    title: "17. Jurisdiction schedules and publication controls",
    body: (
      <p>
        A single global notice cannot replace local requirements. Before publication, 316 Group should approve a
        schedule for each launch market covering the legal entity, controller/processor role, DPO or representative,
        sensitive-data conditions, sector rules, transfer mechanism, retention schedule, rights response process,
        breach contacts, marketing rules, cookie technology, language, regulator and complaint path.
      </p>
    ),
  },
];
