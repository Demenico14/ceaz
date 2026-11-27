# CEAZ's website policies, rewritten for Zimbabwean law

CEAZ can publish a Privacy Policy and Terms of Use that describe what ceaz.co.zw actually does, once it fills a short list of placeholders and a Zimbabwean legal practitioner has reviewed them. Both documents are drafted below in full. The biggest change is that the website now handles **sensitive data** as the Cyber and Data Protection Act [Chapter 12:07] defines it. "Membership of a professional or trade association" is sensitive in itself, and so are health and religious information, which the optional dietary and access needs field can reveal. Processing sensitive data needs the person's **written consent**, which they can withdraw free of charge ([CDPA ss3, 11, 12](https://zimlii.org/akn/zw/act/2021/5/eng@2022-03-11)). The current drafts say the site "is not intended to collect" such data, and that is no longer true. The second change is about where data goes. All personal data collected through the site leaves Zimbabwe: the database is in London, the email service keeps its account data in the US, and Vercel runs code in Washington, D.C. by default ([Resend regions](https://resend.com/docs/dashboard/domains/regions); [Vercel function regions](https://vercel.com/docs/functions/configuring-functions/region)). So the transfers have to be named and justified under CDPA ss28–29, and notified to POTRAZ. The Terms now include event and waiting-list rules, which were missing. Liability limits are written in plain language, set out conspicuously and carved back, because the Consumer Protection Act [Chapter 14:44] expressly covers an association supplying services to its members "irrespective of whether there is a charge" ([CPA s2](https://faolex.fao.org/docs/pdf/zim200418.pdf)). The DPO appears in both documents by role only. **This is not legal advice.** A Zimbabwean legal practitioner should review both documents before CEAZ sets them live.

## What changed and why

- **Event registrations, the waiting list and group bookings are now covered.** The old drafts limited their scope to the contact and membership forms, and they had no event terms. The current code stores registrations, waiting-list entries and, for group bookings, a named row for each attendee. Each attendee row holds a name and an optional job title and email. CDPA s15 requires notice of the purposes and recipients when data is collected from the person. s16 adds "the categories of data concerned" when the data comes from someone else, such as a booker naming colleagues ([CDPA ss15–16](https://zimlii.org/akn/zw/act/2021/5/eng@2022-03-11)).
- **Sensitive data needs written consent and has its own section (Privacy Policy section 5).** Membership of a trade or professional association is sensitive data (s3(a)(vi)). The membership form collects it, and so does the event form's "Is your organisation a CEAZ member?" question. Access needs are "health care history, including a physical or mental disability". Some dietary needs reveal health or religion. Under s11(1) and s12(1), such data may be processed only with consent "in writing", and that consent can be withdrawn "at any time and without any explanation and free of charge" ([CDPA ss3, 11, 12](https://zimlii.org/akn/zw/act/2021/5/eng@2022-03-11)). The s11(5)(c) exception for non-profit associations with a "trade-union purpose" might cover an employers' organisation. That reading is untested, and it would protect only members and regular contacts. The policy therefore asks for explicit consent and relies on s11(5)(c) only as a fallback. It also adopts that exception's condition: membership status is not disclosed to third parties without consent.
- **The lawful bases follow Zimbabwean law, not GDPR.** CDPA s10 has no "performance of a contract" ground. Its bases are consent, which may be implied for adults (s10(2)), and the s10(3) grounds: legal obligation, vital interests, public interest and legitimate interests. The policy uses only those ([CDPA s10](https://zimlii.org/akn/zw/act/2021/5/eng@2022-03-11)).
- **Processors and countries are named, and the transfer basis is stated.** A transfer abroad needs either an adequate level of protection plus a purpose "solely to allow tasks covered by the competence of the controller" (s28), or a s29 condition such as unambiguous consent or necessity for a service the person asked for ([CDPA ss28–29](https://zimlii.org/akn/zw/act/2021/5/eng@2022-03-11)). POTRAZ has published no adequacy list, so the policy relies on s29(a) and s29(b) as well. SI 155 s10(2)(c) also requires notice to POTRAZ of "any intention to transfer or share information of data subject outside Zimbabwe" ([SI 155](https://techzim.co.zw/wp-content/uploads/2024/11/S.I.-155-of-2024.-Cyber-and-Data-Protection-13sept2024.pdf)). The processors are Supabase (London, eu-west-2) ([Supabase regions](https://supabase.com/docs/guides/platform/regions)), Vercel (iad1 by default) and Resend (account data in the US whatever the sending region). Cloudflare Turnstile is also listed. Cloudflare acts as a controller of the bot-detection "Signals" it collects ([Cloudflare Turnstile Privacy Addendum](https://www.cloudflare.com/turnstile-privacy-policy/)).
- **The rights section lists only rights the Act gives.** These are s14 (to be informed, to access, to object, to correct, and to delete false or misleading data), s25 (no solely automated decisions), s26 and s27 (rights exercised through parents or guardians), the free right to object to direct marketing (s15(1)(c)), and free withdrawal of consent for sensitive data (ss11(2), 12(2)). The Act gives **no general right to erasure, no portability right and no response deadline** ([CDPA s14](https://zimlii.org/akn/zw/act/2021/5/eng@2022-03-11)). The policy does not invent any of these. It offers a 30-day response target as a CEAZ commitment.
- **Breach notification uses the statutory timelines.** POTRAZ must be told within 24 hours (CDPA s19; SI 155 s17(1)). Affected people must be told within 72 hours where the breach is likely to create a high risk to them (SI 155 s17(3)) ([SI 155 s17](https://techzim.co.zw/wp-content/uploads/2024/11/S.I.-155-of-2024.-Cyber-and-Data-Protection-13sept2024.pdf)).
- **Retention periods are now concrete.** The CDPA sets no periods, only the rule that data is kept "no longer than necessary" (s7(1)(c), s13). The six-year period for financial records follows ZIMRA's record-keeping rules under the Income Tax Act s37B and VAT Act s57 ([ZIMRA](https://www.zimra.co.zw/domestic-taxes/corporate/record-keeping-explained)). The policy also says openly that **names in the audit log survive deletion** of the underlying record, because the log cannot be edited or deleted through the dashboard.
- **The DPO appears by role only.** The Act requires the controller's name and address (s15(1)(a)). SI 155 s14(f) makes the DPO the data subjects' "contact point". Nothing requires the DPO's name to be published. The name goes to POTRAZ on Form DP2. A role mailbox also means the policy does not need reissuing when the DPO changes ([SI 155 ss12, 14](https://techzim.co.zw/wp-content/uploads/2024/11/S.I.-155-of-2024.-Cyber-and-Data-Protection-13sept2024.pdf)).
- **The Terms now say the gazetted text prevails.** Once registered, a collective bargaining agreement is published as a statutory instrument. It binds everyone in the industry from publication (Labour Act ss79, 80, 82), and its dispute procedure is exclusive (s82(4)) ([Labour Act](https://faolex.fao.org/docs/pdf/zim221727.pdf)).
- **The liability clauses respect the Consumer Protection Act.** A liability limit must be in plain language and drawn to the user's attention "in a conspicuous manner" before they engage (s43(3)–(4)). A notice disclaiming statutory rights is an offence (s42). Excluding liability for gross negligence is prohibited (s51(1)(f)(viii)). One-sided terms are unfair (s41) ([CPA](https://faolex.fao.org/docs/pdf/zim200418.pdf)). The Terms therefore open with a bold summary and carve out fraud, wilful misconduct, gross negligence and non-excludable rights. They contain no blanket indemnity.
- **Acceptable use cites the actual offences.** CDPA s35 replaced Criminal Law Code ss163–166 with new offences in ss163–164G. These cover hacking, unlawful acquisition of data, interference with data or systems, disclosure of access codes, malware, threatening and false data messages, and spam ([CDPA s35](https://www.veritaszim.net/sites/veritas_d/files/Cyber%20%26%20Data%20Protection%20Act%20Cap1207%20No%205%20of%202021%20gaz%202022-03-11.pdf)).
- **Intellectual property separates public documents from CEAZ's own work.** "Official texts of enactments" and material "published in the Gazette" are not eligible for copyright (Copyright and Neighbouring Rights Act s10(6)). CEAZ's own summaries and design are protected, and employees' work vests in CEAZ as employer (s14(5)) ([Copyright Act](https://aripo.org/storage/resources-member-state-laws/1730129699_zw020en-compressed.pdf)).
- **Some points are uncertain and are drafted cautiously.** The Act does not say whether an electronic tick-box counts as consent "in writing". No POTRAZ guidance on website notices or cookies was found. No Electronic Transactions Act has been enacted ([De Jure 2025](https://www.scielo.org.za/scielo.php?pid=S2225-71602025000100011&script=sci_arttext&tlng=en)). The drafts use a clear, recorded tick-box for consent, and click-wrap acceptance on the forms, because those are the strongest available evidence.

---

## Document 1: Privacy Policy (ready to paste)

# Privacy Policy

**Catering Employers' Association of Zimbabwe (CEAZ)**
**Effective date:** [Effective date]

> **In brief.** We collect the details you give us through our contact form, membership application, event registration and news alerts. We use them only to reply to you, process your application, run our events and send news you have asked for. Some of this information is sensitive under Zimbabwean law, such as your organisation's membership of CEAZ or a dietary or access need, and we use it only with your written consent. Our website services store your information in the United Kingdom and the United States, and we explain why in section 9. You can ask to see, correct or object to the use of your information at any time by writing to our Data Protection Officer at [DPO email address].

### 1. About this policy

1.1 This policy explains how the Catering Employers' Association of Zimbabwe ("CEAZ", "we", "us") handles personal information collected through our website, ceaz.co.zw, and the emails we send from it.

1.2 We follow the Cyber and Data Protection Act [Chapter 12:07] and the Cyber and Data Protection (Licensing of Data Controllers and Appointment of Data Protection Officers) Regulations, 2024 (S.I. 155 of 2024). We also respect the right to privacy in section 57 of the Constitution of Zimbabwe.

1.3 This policy covers visitors to the website, people who contact us, applicants for membership, people who register for our events (including people registered by a colleague), news-alert subscribers and the CEAZ staff who use our website dashboard. Our separate Cookie Notice gives more detail on cookies and browser storage.

### 2. Who we are

2.1 CEAZ is the data controller for the personal information described in this policy.

Catering Employers' Association of Zimbabwe
Paternoster Court, Office 1, 157 Josiah Chinamano Avenue, Harare, Zimbabwe
Email: ceaz.zim@gmail.com
Telephone: +263 8644 020 947
Office hours: Monday to Friday, 8am to 4.30pm
[POTRAZ data controller licence number, once issued]

### 3. Our Data Protection Officer

3.1 We have appointed a Data Protection Officer. The Data Protection Officer makes sure we comply with the law and is your contact point for any question or request about your personal information.

3.2 You can contact our Data Protection Officer:

- by email at [DPO email address]; or
- by post at: The Data Protection Officer, Catering Employers' Association of Zimbabwe, Paternoster Court, Office 1, 157 Josiah Chinamano Avenue, Harare, Zimbabwe.

### 4. The information we collect and why

#### 4.1 Contact form

4.1.1 When you use our contact form, we collect:

- your name (required);
- your email address (required);
- your organisation (optional);
- your phone number (optional);
- the subject you choose (required); and
- your message (required).

4.1.2 We use this information to reply to you and to keep a record of the conversation. Our staff read messages in our website dashboard. We do not send an automatic email when you write to us.

4.1.3 If you write to our Labour Desk about a workplace matter, please give only the details we need to answer you. Do not send an employee's health information, disciplinary record or other sensitive details unless you are entitled to share them and they are necessary for your question.

#### 4.2 Membership applications

4.2.1 When you apply for membership on behalf of an organisation, we collect:

- about the organisation: its name and trading name, sector, establishment class, number of employees, city and physical address, and (optionally) its NEC registration number;
- about you, as the contact person: your name, job title, email address and phone number; and
- (optionally) how you heard about CEAZ.

4.2.2 We use this information to assess the application, contact you about it and, if it is approved, set up and manage the membership.

4.2.3 When you submit an application, we email a short alert to CEAZ's office inbox. The alert contains the organisation's name, its city, your name and job title, and the application reference.

#### 4.3 Event registrations and the waiting list

4.3.1 When you register for an event, we collect:

- your name, organisation, job title (optional), email address and phone or WhatsApp number;
- the number of people coming (up to 10 on one form);
- whether your organisation is a CEAZ member; and
- (optionally) any dietary or access needs.

4.3.2 If the event is full, we place you on a waiting list instead.

4.3.3 We use this information to:

- manage your registration or waiting-list place;
- prepare the attendance list and catering;
- contact you about the event, including any changes; and
- confirm a place if one becomes free.

4.3.4 We email you a confirmation through our email service. The confirmation says either "You're registered", with the event details, the names of the people attending and your reference, or "On the waiting list". We also send an alert to CEAZ's office inbox with your organisation, the number of people and the names of those attending.

4.3.5 Our staff can download an event's attendance list (a spreadsheet) to run the event. The spreadsheet contains the details described in this section, including dietary and access needs. Staff keep it only for as long as the event needs it.

4.3.6 We accept only one registration per email address for each event.

#### 4.4 Registering other people (group bookings)

4.4.1 If you register colleagues, we collect each person's name and, if you give them, their job title and email address. We do not ask for colleagues' phone numbers. We use a colleague's email address only to send them details of the event.

4.4.2 If you give us information about another person, you must:

- have their permission to do so;
- tell them that you are registering them; and
- point them to this policy.

4.4.3 The registration form asks you to confirm this. We will tell any person you have registered about this policy when we first contact them. They have the same rights as you under section 13.

#### 4.5 Dietary and access needs

4.5.1 The dietary and access needs field is optional. What you write there may reveal a health condition or disability (for example, an allergy or a need for step-free access) or a religious belief (for example, a halal or kosher meal). The law treats this as sensitive information (see section 5).

4.5.2 We use it only to make the event safe and accessible for you and your group. Only staff organising the event, and our venue or caterer where necessary to meet the need, will see it.

4.5.3 If you give us needs for someone else in your group, you must have that person's agreement.

4.5.4 You can withdraw your consent and ask us to remove this information at any time, free of charge.

#### 4.6 News alerts

4.6.1 If you tick the optional box on our contact, membership or event form, we add your name and email address to our news-alert list. We then email you CEAZ news, wage alerts and invitations to future events.

4.6.2 Every email contains a link to unsubscribe in one step. You can also unsubscribe from our website's unsubscribe page, or by writing to us. Objecting to these emails is free.

4.6.3 When you unsubscribe, we keep your email address, your name and the dates you subscribed and unsubscribed, so that we do not email you again. If you later tick the box on another form, you will be subscribed again.

#### 4.7 How our staff see and manage your information

4.7.1 Our website dashboard groups the contact messages and membership applications that use the same email address into one contact record. This lets staff see your earlier correspondence with us.

4.7.2 Staff record the status of each enquiry, application or registration, and may add short internal notes. Only CEAZ staff with a dashboard account can see this information.

#### 4.8 Keeping the website and forms secure

4.8.1 To stop spam and automated abuse, our forms use Cloudflare Turnstile, a security check. Turnstile receives your IP address and technical signals from your browser. Cloudflare uses these signals as an independent controller to improve its bot detection, under its own privacy policy.

4.8.2 We also briefly use your IP address and the email address you enter to limit how often a form can be submitted. These checks are held only in our server's memory. They are not saved to our database, and they are cleared within an hour or whenever the server restarts.

4.8.3 Our hosting provider keeps short technical logs of requests to the website, such as the page requested, the browser type and the server region. It keeps these logs for [Vercel log retention period for CEAZ's plan, for example "up to one day"].

4.8.4 Our forms contain hidden checks for automated submissions. Submissions that fail these checks are not stored.

4.8.5 If the website has a technical error, an alert is emailed to our technical contact. The alert contains the page and the error, but never the information you typed into a form.

#### 4.9 Cookies, browser storage and embedded content

4.9.1 Without your consent, we use only what the website needs to work:

- one cookie, `ceaz_consent`, which records your cookie choice for 180 days; and
- a few items kept in your browser only for the current visit, such as whether the homepage introduction has played, your choice about the floating event card and whether you chose to show the map.

Staff who sign in to the dashboard also receive sign-in cookies.

4.9.2 Our Facebook feed and our Google map load only if you choose "Accept optional" or click to show them. Once they load, Facebook (Meta) or Google may set cookies and will see your IP address.

4.9.3 We do not currently use analytics. If we switch analytics on, it will load only if you have accepted optional cookies.

4.9.4 Some news stories include YouTube videos, which we embed in YouTube's privacy-enhanced mode (youtube-nocookie.com). Even in this mode, your browser contacts Google when you open the page, and YouTube may store information on your device when you play a video.

4.9.5 Our Cookie Notice lists each item and explains how to change your choice.

#### 4.10 Staff dashboard accounts and the audit log

4.10.1 For CEAZ staff, we hold the following account details: name, email address, role, sign-in details and two-step verification settings. Staff accounts are created by invitation only, and every sign-in requires an authenticator-app code.

4.10.2 We keep an audit log of changes made in the dashboard: who made the change, what was changed and when. For records about people, the log shows the person's name (for example, the name on a contact message or registration).

4.10.3 The audit log cannot be edited or deleted through the dashboard. **The name in a log entry therefore remains in the log after the record it refers to has been deleted**, for the period set out in section 12. We keep the log to show that we handle personal information properly and to investigate any misuse.

4.10.4 When someone else changes a staff member's account, that staff member is told by email.

### 5. Sensitive information and your written consent

5.1 The Cyber and Data Protection Act treats some information as sensitive. Two kinds apply to our website:

- information revealing **membership of a professional or trade association**. This includes an organisation's membership application to CEAZ and your answer to "Is your organisation a CEAZ member?"; and
- **health information or religious belief**, which a dietary or access need can reveal.

5.2 We process sensitive information only with your **explicit written consent**. You give that consent by ticking the consent box when you submit a form. We record that you did so and when.

5.3 You can withdraw your consent at any time, without giving a reason and free of charge. Withdrawing consent does not affect anything we lawfully did before you withdrew it. However, we may then be unable to continue processing your application or to meet a particular need at an event.

5.4 For our members and the people in regular contact with us, the Act also allows an association to process this information in the course of its legitimate activities.

5.5 Whichever applies, **we do not disclose an organisation's membership status, or anyone's dietary or access needs, to any third party without consent**. The only exceptions are where the law requires it, or where a venue or caterer must know a need in order to meet it.

### 6. Our lawful basis for using your information

| What we do | Lawful basis under the Cyber and Data Protection Act |
|---|---|
| Replying to contact messages and keeping a record of them | Your consent (s10(1)), given when you submit the form; our legitimate interest in keeping a record of correspondence (s10(3)(e)) |
| Processing membership applications and managing membership | Your explicit written consent for sensitive information (s11(1)); for members, s11(5)(c) |
| Event registrations and the waiting list | Your consent (s10(1)); your explicit written consent for member status and dietary or access needs (ss11(1), 12(1)) |
| Details of colleagues you register | Consent given through you as the booker; our and your organisation's legitimate interest in running the event (s10(3)(e)) |
| News alerts | Your consent, which you can withdraw by unsubscribing (s10(1)) |
| Security checks, rate limits and technical logs | Our legitimate interest in keeping the website and your information secure (s10(3)(e)) |
| Optional cookies and embedded content | Your consent (s10(1)) |
| Staff accounts and the audit log | Our legitimate interest in running the website securely, and our legal duties to keep information secure and show compliance (ss18 and 24; s10(3)(b) and (e)) |
| Disclosures required by law, and financial records | Compliance with a legal obligation (s10(3)(b)) |

### 7. Do you have to give us your information?

7.1 Fields marked as required are needed to answer your enquiry, assess your application or register you. If you do not complete them, we cannot do so.

7.2 Fields marked as optional, including dietary or access needs and the news-alert box, are your choice. Leaving them blank does not affect your enquiry, application or registration.

### 8. Who we share information with

8.1 We do not sell personal information, and we do not share it for other organisations' marketing.

8.2 We use the following service providers. They process information on our behalf and on our instructions.

| Provider | What it does for us | Where the information is held |
|---|---|---|
| Supabase | Our database and staff sign-in | United Kingdom (London) |
| Vercel | Website hosting; runs the code that handles form submissions | [CEAZ to confirm: United States (Washington, D.C.), Vercel's default, or United Kingdom (London) if changed]; pages are delivered from the location nearest to you |
| Resend | Sends our confirmation emails, office alerts, news alerts and staff account emails | Account data and email logs in the United States; emails sent from [CEAZ to confirm: Resend sending region] |
| Google (Gmail) | CEAZ's office email inbox, which receives office alerts and your emails to us | Google's global network (United States headquarters) |
| Cloudflare | Turnstile security check on our forms (also an independent controller of its security signals) | Cloudflare's global network (United States headquarters) |
| Meta (Facebook) and Google (Maps, YouTube) | Embedded feed, map and videos (see section 4.9) | Global networks (United States headquarters); these companies act under their own privacy policies |

8.3 We may also share information:

- with a venue or caterer, but only the names and needs they must know to run an event;
- with professional advisers, such as our lawyers or auditors, under a duty of confidentiality; and
- where the law requires it, for example with the Zimbabwe Revenue Authority, the police, a court or POTRAZ.

### 9. Transfers outside Zimbabwe

9.1 Because our service providers are based abroad, the information you give us through the website is stored or processed in the United Kingdom and the United States. Some of our providers also use global networks.

9.2 We transfer information only so that we can carry out our own work: replying to you, processing applications, running events and sending news you have asked for. We use providers that have committed to keep it secure and confidential.

9.3 The Data Protection Authority has not published a list of countries with adequate protection. We therefore also rely on two grounds in section 29 of the Cyber and Data Protection Act:

- the transfer is necessary to provide the service you have asked for (section 29(b)); and
- you consent to the transfer when you submit a form (section 29(a)).

9.4 We notify POTRAZ of these transfers, as the Regulations require.

### 10. How we protect your information

10.1 We take appropriate technical and organisational measures to protect personal information against loss, misuse and unauthorised access or change. These measures include:

- encryption of information in transit;
- a database that only signed-in CEAZ staff can read;
- staff accounts that are invitation-only and require two-step verification;
- restricted administrator rights;
- an audit log of changes; and
- security checks on our forms.

10.2 We have written agreements with our service providers that require them to protect personal information and use it only on our instructions.

### 11. If something goes wrong

11.1 If a security breach affects personal information we hold, we will notify POTRAZ within 24 hours of becoming aware of it.

11.2 If the breach is likely to put your rights and freedoms at high risk, we will also tell you within 72 hours. We will explain what happened and what you can do.

11.3 We keep a record of all breaches.

### 12. How long we keep information

We keep personal information only for as long as we need it for the purposes in this policy. We then delete it or make it anonymous, except as stated below for the audit log and unsubscribe records.

| Information | How long we keep it | Why |
|---|---|---|
| Contact and Labour Desk messages | 24 months after the enquiry is closed | To deal with follow-up questions and repeat enquiries |
| Unsuccessful or withdrawn membership applications | 12 months after the decision | To answer questions about the decision and handle a re-application |
| Approved applications and member contact details | While the organisation is a member, and 24 months after membership ends | To manage the membership and deal with any later queries |
| Membership fees, invoices and payments | 6 years after the end of the financial year concerned | Zimbabwean tax law requires us to keep financial records for at least six years |
| Event registrations, waiting-list entries and attendee names | Deleted within 6 months after the event | To deal with attendance queries and plan future events; afterwards we keep only total numbers |
| Dietary and access needs | Deleted within 30 days after the event, or sooner if you withdraw consent | Needed only to run the event |
| Office alert emails about applications and registrations | Deleted on the same timetable as the record they relate to | They duplicate the record |
| News-alert subscription | Until you unsubscribe; afterwards, a record of your email address, name and the dates, kept so that we do not email you again | To respect your choice |
| Staff accounts | While the person has access, and 12 months after access ends | Security and accountability |
| Audit log entries (including the names they show) | 3 years from the date of the entry | To show compliance with the law and investigate misuse |
| Rate-limit checks | Up to 1 hour, in server memory only | Security |
| Hosting technical logs | [Vercel log retention period for CEAZ's plan] | Security and fixing faults |
| Cookie choice (`ceaz_consent`) | 180 days | To remember your choice |

### 13. Your rights

13.1 Under the Cyber and Data Protection Act you have the right:

- to be informed of how your personal information is used, which this policy does;
- to access the personal information we, or our service providers, hold about you;
- to object to the processing of all or part of your personal information;
- to have false or misleading information about you corrected;
- to have false or misleading information about you deleted;
- not to be subject to a decision based solely on automated processing, including profiling, that has legal or similarly significant effects on you. We do not make such decisions;
- to object, by request and free of charge, to the use of your information for direct marketing, such as our news alerts; and
- to withdraw your consent to our use of sensitive information at any time, without giving reasons and free of charge.

13.2 If the person concerned is a child, a parent or legal guardian may exercise these rights for them. If the person concerned lacks legal capacity, their parent, guardian or a person appointed by a court may exercise them.

13.3 If you ask us to delete information that is accurate, we will consider your request and explain our decision. We will delete it if we no longer need it.

### 14. How to make a request

14.1 To exercise any of these rights, email our Data Protection Officer at [DPO email address] or write to the postal address in section 3.

14.2 We may ask you to confirm your identity before we act on your request. This protects your information from people who are not entitled to it.

14.3 We do not charge for requests.

14.4 We aim to respond within 30 days.

### 15. Complaints

15.1 If you are unhappy with how we have handled your information, please contact our Data Protection Officer first, so that we can try to put it right.

15.2 You also have the right to complain to the Data Protection Authority, which is the Postal and Telecommunications Regulatory Authority of Zimbabwe (POTRAZ):

Postal and Telecommunications Regulatory Authority of Zimbabwe – Data Protection Authority
1110 Performance Close, Mt Pleasant Business Park, Harare
P.O. Box MP 843, Mt Pleasant, Harare
Telephone: 0242 333032 / 48 or 08677 333032 [CEAZ to verify on potraz.gov.zw before publishing]
Email: [CEAZ to verify: POTRAZ data protection complaints email address]
Website: www.potraz.gov.zw

### 16. Children

16.1 Our website is for employers and people working in the catering and hospitality industry. It is not aimed at children, who under Zimbabwean law are people under 18.

16.2 Our forms are not designed for children. We do not knowingly collect a child's personal information without the consent of a parent or legal guardian.

16.3 If you believe a child has given us their information, please contact our Data Protection Officer and we will delete it.

### 17. Changes to this policy

17.1 We will update this policy when our website or the law changes. The effective date at the top shows when it last changed.

17.2 If we make an important change, for example to how we use information you have already given us, we will tell affected people by email before the change takes effect.

17.3 We keep earlier versions, and you can ask us for a copy.

### 18. Contact us

Questions about this policy: The Data Protection Officer, [DPO email address], Catering Employers' Association of Zimbabwe, Paternoster Court, Office 1, 157 Josiah Chinamano Avenue, Harare, Zimbabwe.

General enquiries: ceaz.zim@gmail.com or +263 8644 020 947.

---

## Document 2: Terms of Use (ready to paste)

# Terms of Use

**Catering Employers' Association of Zimbabwe (CEAZ)**
**Effective date:** [Effective date]

> **Important points, in plain language. Please read these before using our forms.**
> **1. Our guidance, summaries and wage schedules are general information, not legal advice.** The law is the Labour Act and the collective bargaining agreement as published in the Government Gazette. **If anything on this website differs from the gazetted statutory instrument, the gazetted statutory instrument is correct.**
> **2. Check wage rates and their effective dates** against the gazetted statutory instrument or with the National Employment Council for the Catering Industry before relying on them.
> **3. Event registration is free. A place is yours only when we confirm it.** Joining the waiting list does not give you a place. We may change or cancel an event.
> **4. Applying for membership does not make your organisation a member** until CEAZ approves the application.
> **5. We limit our liability for loss caused by relying on general information** (section 14). **We do not exclude liability for fraud, wilful misconduct or gross negligence, or any right you have under the Consumer Protection Act [Chapter 14:44] or any other law.**

### 1. Who we are

1.1 This website, ceaz.co.zw, is run by the Catering Employers' Association of Zimbabwe ("CEAZ", "we", "us"). CEAZ is [CEAZ to confirm: legal status, for example "an employers' organisation registered under the Labour Act [Chapter 28:01], registration number [number]"]. CEAZ is the employer party to the National Employment Council for the Catering Industry.

1.2 Our details:

Paternoster Court, Office 1, 157 Josiah Chinamano Avenue, Harare, Zimbabwe (also our address for service of legal documents)
Email: ceaz.zim@gmail.com
Telephone: +263 8644 020 947
Office hours: Monday to Friday, 8am to 4.30pm

### 2. About these Terms

2.1 These Terms apply to your use of this website and of the forms on it.

2.2 Our Privacy Policy and Cookie Notice explain how we handle personal information. They form part of these Terms.

2.3 If your organisation becomes a member, CEAZ's constitution and membership rules govern the membership itself. If they conflict with these Terms on a membership matter, the constitution and rules prevail.

2.4 You can read, download and print these Terms free of charge at any time.

### 3. Accepting these Terms

3.1 By using this website, you agree to these Terms.

3.2 When you submit a form, we ask you to confirm that you have read these Terms and our Privacy Policy. If you do not agree, please do not use the website or its forms.

3.3 If you use a form on behalf of an organisation, you confirm that you are authorised to do so.

### 4. Labour information on this website

4.1 We publish copies of collective bargaining agreements, wage schedules, National Employment Council circulars and our own plain-language guidance. We do this for convenience, to help employers understand their obligations.

4.2 Under sections 79 to 82 of the Labour Act [Chapter 28:01], a collective bargaining agreement is registered, published by the Minister as a statutory instrument, and binding from the date of publication or any other date it specifies. **The statutory instrument as published in the Government Gazette is the authoritative text. If our copy, summary or wage schedule differs from it, the gazetted statutory instrument prevails.**

4.3 We take reasonable care to keep wage schedules accurate and up to date. Each schedule shows the statutory instrument and effective date it is based on. However:

- rates change and new agreements replace old ones; and
- there may be a delay between gazetting and our update.

Before relying on a rate, check the statutory instrument in force for the relevant period, or ask the National Employment Council for the Catering Industry.

4.4 National Employment Council circulars and interpretations are issued by the Council, which is a separate body. CEAZ does not own them and is not responsible for their content.

4.5 Publishing an agreement on this website does not replace an employer's own duty under the Labour Act to display a copy of the agreement in force in a conspicuous place at the workplace.

4.6 Labour disputes must follow the procedures in the Labour Act and in the applicable collective bargaining agreement. Nothing in these Terms changes those procedures.

### 5. Not legal advice

5.1 The information on this website is general. It is not legal, financial or professional advice for your circumstances. Using the website, or contacting our Labour Desk, does not create a lawyer–client or other advisory relationship.

5.2 For advice on a specific matter, speak to a registered legal practitioner or labour consultant. Members may also contact CEAZ's member services.

### 6. Contact enquiries and the Labour Desk

6.1 We aim to reply to enquiries during office hours, but we cannot guarantee a response time.

6.2 Please give only the information we need to answer you. Do not send another person's sensitive information, such as an employee's health or disciplinary details, unless you are entitled to share it and it is necessary.

### 7. Membership applications

7.1 Submitting a membership application **does not make your organisation a member**. Membership begins only when CEAZ approves the application under its constitution and membership rules, and any joining requirements, including fees, are met.

7.2 We may contact you for more information, and we may decline an application in line with our constitution.

7.3 You must give accurate information and tell us if it changes.

7.4 We do not take payments on this website.

### 8. Event registration and the waiting list

8.1 **Registration for our events is free unless the event page says otherwise.**

8.2 We accept one registration per email address for each event, and up to 10 people on one form. For a larger group, please email us.

8.3 **Your place is confirmed only when we send you a "You're registered" email.** If an event is full, we place you on the waiting list and send you an "On the waiting list" email. **A waiting-list entry is not a place.** If places become free, we normally offer them in the order people joined the list, and we will contact you to confirm before you are registered.

8.4 Some events may be open only to members, or may have other conditions shown on the event page. We may cancel a registration that does not meet the event's stated conditions, and we will tell you if we do.

8.5 If you can no longer attend, please let us know as soon as possible, quoting your reference, so that we can offer the place to someone else.

8.6 We may need to change an event's date, time, venue, speakers or programme, or to cancel it. If we do, we will tell registered people by email or phone as soon as reasonably possible.

8.7 Because registration is free, we do not pay costs you incur, such as travel or accommodation, if an event changes or is cancelled. This does not apply where the law requires otherwise, or where the loss is caused by our fraud, wilful misconduct or gross negligence.

8.8 **If you register other people:**

- you are responsible for giving their details accurately;
- you must have their permission;
- you must tell them that you are registering them and point them to our Privacy Policy; and
- you must give their dietary or access needs only with their agreement.

8.9 Please follow the venue's rules and the reasonable directions of CEAZ staff at events.

### 9. News alerts

9.1 News alerts are free and sent only if you ask for them.

9.2 Every alert contains an unsubscribe link. Once you unsubscribe, we will stop sending them. You can also ask us where we obtained your details.

### 10. Acceptable use and security

10.1 You must use this website lawfully. You must not:

- access, or try to access, the staff dashboard or any non-public part of the website or its systems without authority;
- get around, or try to get around, any security measure, including the form security check, rate limits or cookie controls;
- copy or collect personal information from the website by automated means;
- damage, delete or alter data on the website, or interfere with its operation, including by flooding it with requests or submitting automated or bulk form entries;
- introduce viruses or other malicious software;
- share, use or try to obtain access codes or passwords that are not yours;
- send messages through our forms that are threatening, harassing, false or defamatory about an identifiable person, or that incite violence;
- send messages that disguise their origin; or
- give false information, or impersonate another person or organisation.

10.2 Such conduct may be a criminal offence under sections 163 to 164G of the Criminal Law (Codification and Reform) Act [Chapter 9:23], as amended by the Cyber and Data Protection Act [Chapter 12:07].

10.3 We may keep records of misuse, block access, and report it to the Zimbabwe Republic Police or other authorities.

10.4 CEAZ staff and other authorised users of the dashboard must keep their sign-in details and authenticator codes to themselves, and must follow CEAZ's internal policies.

### 11. Intellectual property

11.1 **Public documents.** Under section 10(6) of the Copyright and Neighbouring Rights Act [Chapter 26:05], official texts of enactments, and material published in the Government Gazette, are not protected by copyright. This includes the statutory instruments that publish collective bargaining agreements. CEAZ claims no copyright in these texts. The official Gazette version is authoritative.

11.2 **CEAZ's content.** Our own content is protected by copyright and belongs to CEAZ or the people who licensed it to us. This includes:

- our guidance, summaries and articles;
- our photographs;
- the selection and arrangement of the website; and
- the website's design.

11.3 **What you may do.** You may view, download, print and share CEAZ's guidance for your own workplace, for non-commercial purposes or for education, provided that:

- you credit CEAZ;
- you do not change the content; and
- you do not present out-of-date material as current.

11.4 **What needs our permission.** You need our written permission to republish our content commercially, to present it within another website (framing), or to copy it in bulk. Nothing in these Terms limits what the law already allows, such as fair dealing for research, private study, criticism, review or news reporting.

11.5 **Our name and logo.** The CEAZ name and logo belong to CEAZ. You may not use them in a way that suggests our endorsement or connection without our written consent.

11.6 **Other organisations' material.** The names, logos and documents of our partners and of the National Employment Council belong to their owners.

### 12. Links, partners and embedded content

12.1 We link to other websites, including those of our partners and public bodies. They are run by independent organisations. We do not control them and are not responsible for their content or privacy practices.

12.2 We do not knowingly link to unlawful content. If you tell us about a problem with a link, we will review it promptly and remove the link if necessary.

12.3 Our Facebook feed and Google map load only if you accept optional cookies or choose to show them. Videos in news stories are embedded from YouTube. When this content loads, the provider's own terms and privacy policy apply. Our Privacy Policy and Cookie Notice explain more.

### 13. Availability of the website

13.1 We aim to keep the website available and secure, but we cannot guarantee that it will always be available or free of errors.

13.2 We may update, suspend or withdraw parts of the website, for example for maintenance or security.

### 14. Our liability

14.1 **We take reasonable care with the information on this website. Because it is general information provided free of charge, and the law and wage rates change, we are not liable, to the extent the law allows, for:**

- **loss you suffer by relying on general information on this website without checking the gazetted statutory instrument or taking advice; or**
- **indirect loss, or loss you could not reasonably have foreseen.**

14.2 **Nothing in these Terms excludes or limits:**

- **our liability for fraud or wilful misconduct;**
- **our liability for gross negligence by CEAZ or anyone acting for us;**
- **our liability for death or personal injury caused by our negligence;**
- **any right you have under the Consumer Protection Act [Chapter 14:44]; or**
- **any other liability or right that cannot lawfully be limited or excluded.**

14.3 You are responsible under the law for any loss you cause by deliberately or negligently breaking these Terms.

### 15. Privacy

15.1 Our Privacy Policy explains how we collect and use personal information under the Cyber and Data Protection Act [Chapter 12:07], and how to contact our Data Protection Officer. Our Cookie Notice explains our use of cookies.

### 16. Changes to these Terms

16.1 We may update these Terms when our website, our services or the law changes. The effective date at the top shows the current version, and earlier versions are available on request.

16.2 If we make an important change, we will tell registered event attendees, members and news-alert subscribers by email before it takes effect.

16.3 Changes do not apply to a registration or application submitted before the change, unless you agree.

### 17. Notices

17.1 You can send notices to CEAZ by email to ceaz.zim@gmail.com or by post or hand delivery to our address in section 1.

17.2 We may send notices to the email address you gave us.

17.3 An email satisfies any requirement for a notice to be in writing.

### 18. Governing law and courts

18.1 These Terms are governed by the law of Zimbabwe.

18.2 Any dispute about these Terms or the website may be brought before a court of Zimbabwe that has jurisdiction over it, including the Small Claims Court, the Magistrates Court or the High Court.

18.3 Nothing in these Terms limits any remedy you have under the Consumer Protection Act [Chapter 14:44]. Nothing in them changes the procedures for labour disputes under the Labour Act [Chapter 28:01].

### 19. General

19.1 If a court finds any part of these Terms invalid, the rest remains in force.

19.2 If we do not enforce a term straight away, we may still enforce it later.

### 20. Language and accessibility

20.1 These Terms are written in English. If you would like help understanding them in Shona or Ndebele, or need them in an accessible format, please contact us.

### 21. Contact us

Catering Employers' Association of Zimbabwe, Paternoster Court, Office 1, 157 Josiah Chinamano Avenue, Harare, Zimbabwe. Email: ceaz.zim@gmail.com. Telephone: +263 8644 020 947.

---

## What CEAZ must confirm or do before publishing

**This report is not legal advice. A Zimbabwean legal practitioner should review both documents, and the form wording below, before CEAZ sets the pages live in the dashboard (Legal pages) and removes the draft flag.**

### Licensing and the Data Protection Officer

- **Hold a current POTRAZ data controller licence.** Apply on Form DP1, or renew at least 3 months before expiry, because licences last 12 months. The tier is probably Tier 1 (50–1,000 data subjects, USD 50 a year) or Tier 2 (1,001–100,000, USD 30 application plus USD 300 a year). Count contact persons, registrants, attendees and subscribers to choose. Insert the licence number only once it is issued ([SI 155 ss4–6](https://techzim.co.zw/wp-content/uploads/2024/11/S.I.-155-of-2024.-Cyber-and-Data-Protection-13sept2024.pdf)). POTRAZ compliance inspections began on 1 September 2026, and professional bodies are in a later phase ([Post on Sunday](https://postonsunday.co.zw/2026/08/17/potraz-sets-september-deadline-for-data-protection-compliance/)).
- **Appoint a POTRAZ-certified Data Protection Officer and notify POTRAZ on Form DP2.** Create the role mailbox and put it in place of [DPO email address]. Tell POTRAZ of any change to the DPO's contact details within 14 days ([SI 155 ss12–13](https://techzim.co.zw/wp-content/uploads/2024/11/S.I.-155-of-2024.-Cyber-and-Data-Protection-13sept2024.pdf)).
- **Remove the DPO name token from the site and the live page.** Remove the `{{DPO name}}` token and the "Name:" line from the live Supabase `legal_pages` rows and from `content/legal.ts`. Retire the dashboard "Data Protection Officer (Full name)" field so that a name cannot be substituted later.

### Data location and processor contracts

- **Confirm the Vercel Function Region.** iad1 (Washington, D.C.) is the default, and the repository sets no region. Consider moving it to London (lhr1), next to the database. Then fill the placeholder in Privacy section 8.2.
- **Confirm the Vercel log retention for CEAZ's plan.** It is 1 hour on Hobby, 1 day on Pro and 30 days with Observability Plus ([Vercel runtime logs](https://vercel.com/docs/observability/runtime-logs)).
- **Check for other Vercel features.** Confirm whether Vercel Analytics or Firewall/Bot Protection is switched on. If either is, add it to the policy.
- **Confirm the Resend sending region** for ceaz.co.zw.
- **Put written processor agreements in place.** CEAZ needs one with Supabase, Vercel, Resend and Cloudflare (CDPA s18(5); SI 155 s10(4)(f)). The office inbox is a consumer Gmail address, and form alerts containing names arrive there. My inference is that a consumer Gmail account comes with no processor agreement. CEAZ should consider moving to a business email service that offers one.
- **Notify POTRAZ of the overseas transfers** (SI 155 s10(2)(c)). Make sure the "data location" answer on Form DP1 (item 6) matches Privacy section 9.
- **Verify POTRAZ's contact details on potraz.gov.zw.** Check the telephone numbers, the complaints email (reported in 2022 as dataprotection@potraz.gov.zw) and the toll-free number (reported as 0800 4303) ([Herald](https://www.heraldonline.co.zw/potraz-calls-for-employment-of-data-protection-officers/); [SAMENA](https://samenacouncil.org/samena_daily_news?news=88732)).

### Fixes the website needs before the policy is accurate

- **Fix the event-form news opt-in defect.** Ticking the box stores `consent_updates` on the registration, but nothing adds the person to `news_subscribers`. The trigger is attached only to membership and contact forms, and the `source` check does not allow an event value. Either extend the trigger and the check to `event_registrations`, or change the box wording. The box currently promises "future event invitations".
- **Update the consent checkboxes so they amount to written consent** for sensitive data and the overseas transfer, and add click-wrap acceptance of the Terms. Suggested membership wording: "I consent in writing to CEAZ using these details, including the fact that my organisation is applying for membership, to process this application. I understand they are stored by CEAZ's service providers in the United Kingdom and the United States. I have read the Privacy Policy and Terms of Use." Suggested event wording: "I consent in writing to CEAZ using these details, including member status and any dietary or access needs, to manage this registration. I understand they are stored by CEAZ's service providers in the United Kingdom and the United States. I have read the Privacy Policy and Terms of Use." Keep the existing group-booking clause. Record which version of the Terms each person accepted, and when.
- **Resolve the colleague-email gap.** The colleague email hint says "So we can send them the details", but no code sends anything to colleagues. Either build the email, which should also carry the s16 notice to the colleague, or set a staff process. Otherwise, reword the hint and Privacy section 4.4.
- **Make the retention periods real.** At present the site deletes nothing automatically. CEAZ needs:
  - an internal records policy and a deletion calendar;
  - a way to clear the needs field 30 days after an event. Today only "delete all registrations for an event" exists;
  - a database-level process to prune audit log entries older than 3 years, or to pseudonymise their labels. The API cannot delete log entries; and
  - inbox housekeeping for alert emails.
- **Update the Cookie Notice.** List all four sessionStorage keys (`ceaz_intro`, `ceaz_event_card:<slug>`, `ceaz_show_map`, `ceaz-snow-seen`). Add Turnstile on the event form and add YouTube. Preferably, also gate YouTube embeds behind consent, as the Facebook embeds already are.
- **Fill the Terms placeholders and fix the old seed.** Fill in CEAZ's legal status and registration number in Terms section 1.1. Fix the outdated email (admin@ceaz.co.zw) and address in `supabase/seed.sql`.

### Points to check in the law

- **Check for recent amendments.** Confirm that the Labour Amendment Act 2023 did not change ss79–82A, and that neither the CDPA nor SI 155 has been amended since the texts used here.
- **Check that no Electronic Transactions and Electronic Commerce Act** was enacted in 2026.
- **Check whether a CPA s3(4) threshold** has been gazetted for juristic-person consumers.

## Conclusion

The hardest legal question is not about the website. It is whether an employers' association can rely on the CDPA's s11(5)(c) carve-out for associations with a "trade-union purpose". Until a court or POTRAZ answers that, every membership application and every "Is your organisation a member?" answer has to be treated as sensitive data under written consent. That makes the form checkbox wording as important as the policy text. The two documents above assume the cautious reading, and they cost CEAZ little because the forms already have tick-boxes that can be reworded.

A wider point follows from the inventory. Several sentences in a compliant policy only become true once code and processes change. The policy commits to a 30-day deletion of needs data, a 3-year audit-log period, an event opt-in that actually subscribes people and an email to colleagues who are registered. The site does none of these yet. Publishing the policy before those fixes would replace an inaccurate draft with an aspirational one. CEAZ should treat the website fixes in the checklist as part of the publication itself, not as later improvements.
