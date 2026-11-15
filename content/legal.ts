import { site } from "./site"
import type { Block } from "./schema"

/**
 * LEGAL PAGES — the Privacy Policy, Terms of Use and Cookie Notice, written in
 * formal terms for Zimbabwe (Cyber and Data Protection Act [Chapter 12:07]).
 * The live versions are edited in the dashboard (/admin → Legal pages); these
 * are the starting text and the fallback when Supabase is not configured.
 * Have them reviewed by a qualified data protection practitioner before
 * marking them final. Items in "[CEAZ to supply: …]" must be completed.
 */

export type LegalSection = { heading: string; blocks: Block[] }
export type LegalDoc = { title: string; intro: string; lastUpdated: string; isDraft: boolean; sections: LegalSection[] }

const dpo = site.dataProtectionOfficer
const UPDATED = "2026-11-15"
const p = (text: string): Block => ({ type: "p", text })
const ul = (...items: string[]): Block => ({ type: "ul", items })
const address = [...site.address.lines, site.address.city, site.address.country].join(", ")

export const privacyNotice: LegalDoc = {
  title: "Privacy Policy",
  intro: `This Privacy Policy sets out how the ${site.name} ("CEAZ", "we", "us" or "our") collects, uses, discloses, retains and protects personal information obtained through ${site.domain} (the "Website"), in accordance with the Cyber and Data Protection Act [Chapter 12:07] (the "Act") and the regulations made under it, including Statutory Instrument 155 of 2024.`,
  lastUpdated: UPDATED,
  isDraft: true,
  sections: [
    {
      heading: "Scope and application",
      blocks: [
        p(
          "This Policy applies to personal information that you provide to us through the Website, including through our membership application and contact forms, and to information collected automatically when you use the Website. It does not apply to third-party websites to which the Website links.",
        ),
        p(
          'In this Policy, "personal information", "processing", "data controller" and "data subject" have the meanings given to them in the Act. By using the Website or submitting a form, you acknowledge that you have read and understood this Policy.',
        ),
      ],
    },
    {
      heading: "The data controller",
      blocks: [
        p(`CEAZ is the data controller in respect of personal information processed under this Policy. Our contact details are:`),
        ul(
          `Postal and physical address: ${address}`,
          `Email: ${site.emails.general}`,
          `Telephone: ${site.phones.join(", ")}`,
          `Data controller licence issued by the Postal and Telecommunications Regulatory Authority of Zimbabwe (POTRAZ): ${site.potrazLicence}`,
        ),
      ],
    },
    {
      heading: "Data Protection Officer",
      blocks: [
        p(
          "We have appointed a Data Protection Officer who is responsible for overseeing our compliance with the Act. Any request, query or complaint relating to this Policy or to your personal information should be addressed to:",
        ),
        ul(`Name: ${dpo.name}`, `Email: ${dpo.email}`),
      ],
    },
    {
      heading: "Personal information we collect",
      blocks: [
        p("We collect only the personal information that is adequate, relevant and limited to what is necessary for the purposes set out in this Policy. This comprises:"),
        ul(
          "Membership applications: the name, trading name, sector, establishment class, number of employees, town or city, physical address and NEC registration number of the applicant organisation, and the name, job title, email address and telephone number of its contact person.",
          "Enquiries: your name, organisation, email address, telephone number and the content of your message.",
          "Communication preferences: your consent, where given, to receive news and wage alerts from us.",
          "Technical information: your Internet Protocol (IP) address, browser type and similar technical data, processed automatically to secure the Website and its forms against abuse and automated misuse.",
          "Cookies and similar technologies, as described in our Cookie Notice.",
        ),
        p(
          "The Website is not intended to collect special or sensitive personal information. You should not submit information about the health, disciplinary record or other sensitive matters of any individual employee through the Website. Where such information is required for advice or representation, we will tell you how it may be provided securely.",
        ),
      ],
    },
    {
      heading: "Purposes and lawful basis of processing",
      blocks: [
        p("We process personal information only for specified, explicit and lawful purposes, namely:"),
        ul(
          "to assess and process applications for membership and to administer membership, on the basis of your consent and the steps necessary to enter into membership at your request;",
          "to respond to enquiries and requests made through the Website, on the basis of your consent;",
          "to send news and wage alerts, on the basis of your consent, which you may withdraw at any time;",
          "to maintain the security and integrity of the Website and to prevent fraud, spam and abuse, on the basis of our legitimate interests; and",
          "to comply with our obligations under the laws of Zimbabwe, including record-keeping, tax and regulatory obligations.",
        ),
        p("We will not process your personal information for a purpose that is incompatible with the purpose for which it was collected without first informing you and, where the Act requires, obtaining your consent."),
      ],
    },
    {
      heading: "Disclosure of personal information",
      blocks: [
        p("We do not sell, rent or trade personal information. We may disclose it only:"),
        ul(
          "to service providers who host, secure and support the Website, our databases and our email services, acting on our instructions and bound by written obligations of confidentiality and security;",
          "to the National Employment Council for the Catering Industry or another body, but only where you have asked us to act on your behalf in a matter before it;",
          "to our professional advisers, where necessary for the establishment, exercise or defence of legal claims; and",
          "where we are required to do so by law, court order or a competent regulatory authority.",
        ),
        p(
          "Certain optional features of the Website, namely the map on the contact page and our Facebook feed, are provided by Google and Meta Platforms respectively. These features load only if you choose to display them or accept optional cookies, and the providers process your information under their own privacy policies.",
        ),
      ],
    },
    {
      heading: "Transfers outside Zimbabwe",
      blocks: [
        p(
          "Some of our service providers may store or process personal information outside Zimbabwe. Where personal information is transferred outside Zimbabwe, we shall ensure that the transfer complies with the Act, including that the recipient provides an adequate level of protection, that appropriate contractual safeguards are in place, and that any authorisation required from the Data Protection Authority is obtained.",
        ),
      ],
    },
    {
      heading: "Retention",
      blocks: [
        p(
          "We retain personal information only for as long as is necessary to fulfil the purposes for which it was collected, including to satisfy any legal, accounting or reporting requirements. In particular:",
        ),
        ul(
          "membership records are retained for the duration of membership and thereafter for the period required by law;",
          "applications that do not result in membership, and enquiries, are retained only for as long as is reasonably necessary to deal with them;",
          "your details for news and wage alerts are retained until you withdraw your consent; and",
          "technical information used for security purposes is retained for a short period only.",
        ),
        p("When personal information is no longer required, it is securely deleted or anonymised."),
      ],
    },
    {
      heading: "Security",
      blocks: [
        p(
          "We implement appropriate technical and organisational measures to protect personal information against unauthorised or unlawful processing and against accidental loss, destruction or damage. These include encryption of data in transit, restriction of access to authorised personnel only, two-step authentication for staff, and the logging of access to and changes made to records.",
        ),
        p(
          "In the event of a breach of security affecting personal information, we shall notify the Data Protection Authority, and where required the affected data subjects, within the period and in the manner prescribed by the Act.",
        ),
      ],
    },
    {
      heading: "Your rights",
      blocks: [
        p("Subject to the Act, you have the right:"),
        ul(
          "to be informed of the collection and use of your personal information;",
          "to access the personal information we hold about you;",
          "to require the correction of personal information that is inaccurate, incomplete or out of date;",
          "to require the deletion of personal information that is false, misleading or no longer necessary;",
          "to object to the processing of your personal information;",
          "to withdraw your consent at any time, without affecting the lawfulness of processing carried out before its withdrawal; and",
          "to lodge a complaint with the Postal and Telecommunications Regulatory Authority of Zimbabwe (POTRAZ) as the Data Protection Authority.",
        ),
        p(
          `To exercise any of these rights, please write to our Data Protection Officer at ${dpo.email}. We may need to verify your identity before acting on a request, and will respond within the period prescribed by the Act.`,
        ),
      ],
    },
    {
      heading: "Children",
      blocks: [
        p(
          "The Website is directed at employers and their representatives. It is not intended for persons under the age of 18, and we do not knowingly collect personal information from children.",
        ),
      ],
    },
    {
      heading: "Changes to this Policy",
      blocks: [
        p(
          "We may amend this Policy from time to time. The current version will always be published on this page with the date of its last update. Material changes will be brought to your attention where appropriate.",
        ),
      ],
    },
  ],
}

export const cookieNotice: LegalDoc = {
  title: "Cookie Notice",
  intro: `This Cookie Notice explains how the ${site.name} ("CEAZ", "we" or "us") uses cookies and similar technologies on ${site.domain} (the "Website"). It should be read together with our Privacy Policy.`,
  lastUpdated: UPDATED,
  isDraft: true,
  sections: [
    {
      heading: "What cookies are",
      blocks: [
        p(
          'Cookies are small text files placed on your device when you visit a website. "Similar technologies" include browser storage, which functions in a comparable way. Cookies may be "session" cookies, which are deleted when you close your browser, or "persistent" cookies, which remain for a set period.',
        ),
      ],
    },
    {
      heading: "Strictly necessary cookies",
      blocks: [
        p("These are essential for the Website to function securely and cannot be switched off. They do not require your consent."),
        ul(
          "ceaz_consent: records whether you have accepted or declined optional cookies, so that your choice is respected. Retained for 180 days.",
          "Security verification (Cloudflare Turnstile): used on the membership and contact forms to confirm that a form is submitted by a person and not an automated program. It is not used for advertising or tracking.",
          "Staff sign-in cookies: used only on the restricted staff area of the Website to keep authorised staff signed in securely. They are not set for members of the public.",
        ),
      ],
    },
    {
      heading: "Functional storage",
      blocks: [
        p(
          "We use browser storage, which is not shared with any third party, to remember choices you make during your visit, such as whether you have chosen to display the map on the contact page and certain display preferences. This information is cleared when you close your browser tab.",
        ),
      ],
    },
    {
      heading: "Optional cookies",
      blocks: [
        p("The following are used only if you accept optional cookies or choose to display the relevant feature:"),
        ul(
          "Analytics: if enabled, used to understand in aggregate how the Website is used so that we can improve it.",
          "Facebook (Meta Platforms): if you display our Facebook feed, Meta may set its own cookies, governed by its cookie policy.",
          "Google Maps: if you display the map on our contact page, Google may set its own cookies, governed by its privacy policy.",
        ),
      ],
    },
    {
      heading: "Legal basis",
      blocks: [
        p(
          "We set strictly necessary cookies on the basis of our legitimate interest in providing a secure and functioning Website. All other cookies are set only with your consent, in accordance with the Cyber and Data Protection Act [Chapter 12:07].",
        ),
      ],
    },
    {
      heading: "Managing your preferences",
      blocks: [
        p(
          "You may change or withdraw your consent at any time by using the button below or the \"Cookie settings\" link at the foot of every page. You may also block or delete cookies through your browser settings; however, blocking strictly necessary cookies may prevent parts of the Website, including the forms, from working.",
        ),
      ],
    },
    {
      heading: "Changes and contact",
      blocks: [
        p(
          `We may update this Notice from time to time, and the current version will always be published on this page. Questions about our use of cookies may be addressed to our Data Protection Officer at ${dpo.email}.`,
        ),
      ],
    },
  ],
}

export const terms: LegalDoc = {
  title: "Terms of Use",
  intro: `These Terms of Use (the "Terms") govern your access to and use of ${site.domain} (the "Website"), operated by the ${site.name} ("CEAZ", "we", "us" or "our"). By accessing or using the Website, you agree to be bound by these Terms. If you do not agree, you must not use the Website.`,
  lastUpdated: UPDATED,
  isDraft: true,
  sections: [
    {
      heading: "Information only; no legal advice",
      blocks: [
        p(
          "The content of the Website, including summaries of collective bargaining agreements, wage schedules, conditions of employment and compliance obligations, is provided for general information only. It does not constitute legal, financial or professional advice and must not be relied upon as such.",
        ),
        p(
          "The gazetted Statutory Instruments and the official notices of the National Employment Council for the Catering Industry and of government bodies are the authoritative texts. In the event of any inconsistency, those texts prevail. You should obtain appropriate professional advice before acting on any matter.",
        ),
      ],
    },
    {
      heading: "Accuracy and availability",
      blocks: [
        p(
          "We take reasonable care to keep the Website accurate and up to date and indicate the effective date and source of each wage schedule. However, we make no representation or warranty, express or implied, that the content is complete, accurate or current at all times, and we may change or remove content without notice.",
        ),
        p("We do not guarantee that the Website will be available without interruption or free from errors, and we may suspend or withdraw it, in whole or in part, at any time."),
      ],
    },
    {
      heading: "Limitation of liability",
      blocks: [
        p(
          "To the fullest extent permitted by the laws of Zimbabwe, CEAZ, its office-bearers and its staff shall not be liable for any loss or damage, whether direct, indirect or consequential, arising from the use of, or reliance on, the Website or its content, or from any inability to use the Website.",
        ),
        p("Nothing in these Terms excludes or limits any liability that cannot be excluded or limited under the laws of Zimbabwe."),
      ],
    },
    {
      heading: "Intellectual property",
      blocks: [
        p(
          "Unless otherwise stated, the content of the Website, including its text, graphics, logos and design, is the property of CEAZ or is used under licence, and is protected by the Copyright and Neighbouring Rights Act [Chapter 26:05] and other applicable laws.",
        ),
        p(
          "You may view, download and print content for your own non-commercial use, or share it with acknowledgement of CEAZ as the source. Any other reproduction, distribution or adaptation requires our prior written consent. Statutory Instruments and other official public documents remain subject to the terms of their issuers.",
        ),
      ],
    },
    {
      heading: "Acceptable use",
      blocks: [
        p("You agree not to:"),
        ul(
          "use the Website in any manner that is unlawful, fraudulent or harmful;",
          "attempt to gain unauthorised access to the Website, its servers or any restricted area, or interfere with its security or operation;",
          "introduce viruses, malicious code or other harmful material;",
          "use any automated means, including scrapers, crawlers or artificial intelligence tools, to copy, extract or harvest content from the Website without our prior written consent; or",
          "submit false, misleading or unsolicited information, or the personal information of another person without their authority.",
        ),
      ],
    },
    {
      heading: "Forms and membership applications",
      blocks: [
        p(
          "You warrant that information you submit through the Website is accurate and that you are authorised to submit it on behalf of the organisation concerned. The submission of a membership application does not of itself confer membership. Membership is subject to approval by CEAZ in accordance with its constitution and to payment of the applicable fees.",
        ),
        p("Personal information submitted through the Website is processed in accordance with our Privacy Policy."),
      ],
    },
    {
      heading: "Third-party websites",
      blocks: [
        p(
          "The Website contains links to websites operated by third parties, including the National Employment Council, Veritas Zimbabwe, the Zimbabwe Revenue Authority and POTRAZ. Such links are provided for convenience only. CEAZ has no control over and accepts no responsibility for their content, availability or privacy practices.",
        ),
      ],
    },
    {
      heading: "Indemnity",
      blocks: [
        p(
          "You agree to indemnify CEAZ against any claim, loss or expense arising from your breach of these Terms or your misuse of the Website.",
        ),
      ],
    },
    {
      heading: "Changes to these Terms",
      blocks: [
        p(
          "We may amend these Terms at any time by publishing a revised version on this page. Your continued use of the Website after any amendment constitutes acceptance of the revised Terms.",
        ),
      ],
    },
    {
      heading: "Severability",
      blocks: [
        p("If any provision of these Terms is found to be invalid or unenforceable, the remaining provisions shall continue in full force and effect."),
      ],
    },
    {
      heading: "Governing law and jurisdiction",
      blocks: [
        p("These Terms are governed by and construed in accordance with the laws of Zimbabwe. The courts of Zimbabwe shall have exclusive jurisdiction over any dispute arising from or in connection with them."),
      ],
    },
    {
      heading: "Contact",
      blocks: [p(`Enquiries regarding these Terms may be addressed to ${site.emails.general} or in writing to ${address}.`)],
    },
  ],
}
