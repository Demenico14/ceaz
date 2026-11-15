import { site } from "./site"
import { tbc } from "./placeholder"
import type { Block } from "./schema"

/**
 * LEGAL PAGES — DRAFTS. Have them reviewed by a qualified data protection
 * practitioner before launch, then set `isDraft: false` and update `lastUpdated`.
 */

export type LegalSection = { heading: string; blocks: Block[] }
export type LegalDoc = { title: string; intro: string; lastUpdated: string; isDraft: boolean; sections: LegalSection[] }

const dpo = site.dataProtectionOfficer

export const privacyNotice: LegalDoc = {
  title: "Privacy notice",
  intro:
    "This notice explains how the Catering Employers' Association of Zimbabwe (CEAZ) collects and uses personal information through this website, under the Cyber and Data Protection Act [Chapter 12:07] and the Cyber and Data Protection (Licensing of Data Controllers and Appointment of Data Protection Officers) Regulations, SI 155 of 2024.",
  lastUpdated: "2026-11-14",
  isDraft: true,
  sections: [
    {
      heading: "Who we are",
      blocks: [
        {
          type: "p",
          text: `${site.name} is the data controller for personal information collected through ${site.domain}.`,
        },
        {
          type: "ul",
          items: [
            `Email: ${site.emails.general}`,
            `Address: ${site.address.lines.join(", ")}`,
            `POTRAZ data controller licence: ${site.potrazLicence}`,
          ],
        },
      ],
    },
    {
      heading: "Data Protection Officer",
      blocks: [
        { type: "p", text: "You can contact our Data Protection Officer about anything in this notice." },
        { type: "ul", items: [`Name: ${dpo.name}`, `Email: ${dpo.email}`] },
      ],
    },
    {
      heading: "What we collect",
      blocks: [
        {
          type: "ul",
          items: [
            "Membership applications: organisation name, trading name, sector, establishment class, number of employees, city or town, physical address, NEC registration number, and the contact person's name, job title, email and phone number.",
            "Contact form: your name, organisation, email, phone and message.",
            "News and wage alerts: your email address, only if you tick the box to receive them.",
            "Event registrations: your name, organisation and contact details.",
            "Technical data: your IP address, used briefly to protect the forms from abuse, and standard server logs kept by our host.",
            "Cookies: see the cookie notice.",
          ],
        },
        {
          type: "p",
          text: "Please do not send us details of individual employees, such as disciplinary or medical information, through the website forms. If an adviser needs them, they will tell you how to share them safely.",
        },
      ],
    },
    {
      heading: "Why we use it and our lawful basis",
      blocks: [
        {
          type: "ul",
          items: [
            "To process your membership application and manage your membership: your consent, and the steps needed to enter into membership with you.",
            "To reply to your enquiry: your consent, which you give when you send the form.",
            "To send news and wage alerts: your consent. You can withdraw it at any time.",
            "To keep the website secure and prevent spam: our legitimate interest in protecting our services.",
            "To meet our legal obligations, for example keeping financial records.",
          ],
        },
      ],
    },
    {
      heading: "Who we share it with",
      blocks: [
        {
          type: "p",
          text: "We do not sell personal information. We share it only with service providers who help us run the website and our services, under written agreements:",
        },
        {
          type: "ul",
          items: [
            `Website hosting: ${tbc("hosting provider and country")}`,
            `Email: ${tbc("email provider")}`,
            "Facebook (Meta Platforms): only if you choose to load our Facebook feed.",
            "Google (Google Maps): only if you choose to show the map on the contact page. Google receives your IP address and may set cookies.",
            "Cloudflare (Turnstile): checks that the membership and contact forms are sent by a person, not a bot. Cloudflare receives your IP address and technical details about your browser for this check only.",
            `Analytics: ${tbc("analytics provider, if any")}. Only if you accept optional cookies.`,
            "The NEC for the Catering Industry: only where you ask us to act for you in a matter before the NEC.",
          ],
        },
      ],
    },
    {
      heading: "Where your data is stored",
      blocks: [
        {
          type: "p",
          text: `${tbc("where data is stored (in Zimbabwe or abroad) — must match the POTRAZ licence application")}. If data is transferred outside Zimbabwe, we make sure it is protected as the Act requires.`,
        },
      ],
    },
    {
      heading: "How long we keep it",
      blocks: [
        {
          type: "ul",
          items: [
            `Membership applications that do not proceed: ${tbc("retention period")}`,
            `Member records: for the length of membership plus ${tbc("retention period")}`,
            `Contact and Labour Desk messages: ${tbc("retention period")}`,
            "News and wage alerts: until you unsubscribe.",
            `Server logs: ${tbc("retention period")}`,
          ],
        },
      ],
    },
    {
      heading: "Your rights",
      blocks: [
        { type: "p", text: "You have the right to:" },
        {
          type: "ul",
          items: [
            "be told what personal information we hold about you and get a copy of it;",
            "ask us to correct information that is wrong;",
            "ask us to delete information we no longer need;",
            "object to how we use your information;",
            "withdraw your consent at any time, without affecting what we did before; and",
            "complain to the Postal and Telecommunications Regulatory Authority of Zimbabwe (POTRAZ), the Data Protection Authority.",
          ],
        },
        { type: "p", text: `To use any of these rights, email our Data Protection Officer at ${dpo.email}.` },
      ],
    },
    {
      heading: "Security",
      blocks: [
        {
          type: "p",
          text: "The website uses HTTPS. Only authorised staff can see form submissions. We never store card details. If a breach affects your information, we will tell POTRAZ and, where required, you, within the time the law sets.",
        },
      ],
    },
    {
      heading: "Changes to this notice",
      blocks: [{ type: "p", text: "We will post any changes on this page and update the date at the top." }],
    },
  ],
}

export const cookieNotice: LegalDoc = {
  title: "Cookie notice",
  intro:
    "Cookies are small files a website stores on your device. We use as few as possible. Optional cookies are only set if you accept them.",
  lastUpdated: "2026-11-14",
  isDraft: true,
  sections: [
    {
      heading: "Necessary cookies",
      blocks: [
        {
          type: "ul",
          items: [
            "ceaz_consent: remembers whether you accepted or rejected optional cookies. Kept for 180 days.",
            "ceaz_show_map (stored in your browser for this tab only, not a cookie): remembers that you chose to show the map on the contact page. Cleared when you close the tab.",
            "Cloudflare Turnstile: on the membership and contact forms, a security check that the form is sent by a person. It may use short-lived browser storage for this and is not used for advertising. Needed to protect the forms from spam.",
          ],
        },
      ],
    },
    {
      heading: "Optional cookies",
      blocks: [
        {
          type: "ul",
          items: [
            `Analytics: ${tbc("analytics provider and cookie names, if analytics is switched on")}. Helps us see which pages are useful. Not used unless you accept.`,
            "Facebook: if you accept optional cookies, or choose to show our Facebook feed, Facebook may set its own cookies. See Facebook's cookie policy for details.",
            "Google Maps: if you accept optional cookies, or choose to show the map on the contact page, Google may set its own cookies. See Google's privacy policy for details.",
          ],
        },
      ],
    },
    {
      heading: "Changing your mind",
      blocks: [
        {
          type: "p",
          text: "Use the button below, or the 'Cookie settings' link at the bottom of every page, to change your choice. You can also delete cookies in your browser settings.",
        },
      ],
    },
  ],
}

export const terms: LegalDoc = {
  title: "Terms of use",
  intro: `These terms apply to your use of ${site.domain}. By using the site you accept them.`,
  lastUpdated: "2026-11-14",
  isDraft: true,
  sections: [
    {
      heading: "Information, not legal advice",
      blocks: [
        {
          type: "p",
          text: "Summaries of agreements, wages, conditions and compliance rules on this site are general guidance. They are not legal advice. The gazetted Statutory Instruments and official notices of the NEC and government bodies are the authoritative text. Take advice on your own situation.",
        },
      ],
    },
    {
      heading: "Accuracy",
      blocks: [
        {
          type: "p",
          text: "We work to keep the site accurate and show the effective date and source of each wage schedule. We cannot guarantee that every page is complete or up to date at all times. Always check the date and source before relying on a figure.",
        },
      ],
    },
    {
      heading: "Links to other websites",
      blocks: [
        {
          type: "p",
          text: "We link to other sites such as the NEC, Veritas, ZIMRA and POTRAZ. We are not responsible for their content or availability.",
        },
      ],
    },
    {
      heading: "Copyright",
      blocks: [
        {
          type: "p",
          text: "Content written by CEAZ belongs to CEAZ. You may share it for non-commercial purposes with credit. Statutory Instruments are public documents.",
        },
      ],
    },
    {
      heading: "Using the forms",
      blocks: [
        {
          type: "p",
          text: "Please give accurate information and do not send anyone else's personal data without their permission. Do not use the forms to send spam or harmful content.",
        },
      ],
    },
    {
      heading: "Law",
      blocks: [{ type: "p", text: "These terms are governed by the laws of Zimbabwe." }],
    },
    {
      heading: "Contact",
      blocks: [{ type: "p", text: `Questions about these terms: ${site.emails.general}.` }],
    },
  ],
}
