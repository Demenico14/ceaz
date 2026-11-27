# How event platforms handle multi-attendee registration

## Per-attendee vs per-order info collection (defaults, fields)

### Takeaway
The standard pattern has two levels. The buyer's or booker's details are always collected once per order, and the organiser can switch on collection per attendee, typically a name and email for each ticket. Collecting per attendee is an organiser setting, not always the default. Luma is the outlier: it does not collect names per ticket.

### Cited Findings
- Eventbrite's order form offers "ticket buyer" (asks only the purchaser) or "each attendee" (the person registering enters a name and email for each ticket). Questions can be limited to certain ticket types. Buyers who skip required questions do not get their tickets until they log in and update the order. — [Eventbrite: collect info from all attendees](https://www.eventbrite.com/help/en-us/articles/246376/); [Set up your order form](https://support.eventbrite.com/hc/it/articles/34862074304274-Set-up-your-event-order-form)
- Humanitix always asks the buyer for first name, last name, email and mobile. The first three cannot be removed; mobile can be made optional. Each checkout question has an "Apply to" setting of tickets or order. Hosts can add a per-ticket name and/or email question, and if an optional per-ticket name is left blank, the buyer's name is applied to that ticket. Questions can be set to required, limited to certain ticket types, shown conditionally, or moved to a page after payment (which buyers can skip). — [Humanitix: checkout questions](https://help.humanitix.com/en/articles/8950849-collect-attendee-information-with-checkout-questions)
- Ticket Tailor's checkout form separates "attendee questions" (asked for every ticket issued, and can be limited to ticket types) from questions asked once per event or order. — [Ticket Tailor: edit your checkout form](https://help.tickettailor.com/en/articles/950989-how-to-edit-your-checkout-form)
- Luma's "Group Registration" lets one guest buy up to 100 tickets in one checkout but does not ask for a name per ticket. Luma's advice is that if you need a named ticket per person, each guest should register individually. At check-in, the buyer's QR code brings up all of their tickets. — [Luma: Group Registration](https://help.luma.com/p/group-registration)
- Cvent separates "group registration", where each member is a full individual registration under a group leader (suited to colleagues), from "guests", a lighter record attached to the primary registrant (suited to family). — [Cvent community](https://community.cvent.com/discussion/how-do-i-add-a-guest-to-an-attendees-registration); [Cvent community: adding a registrant to a group](https://community.cvent.com/discussion/adding-a-registrant-to-a-group)
- Other platforms use the same two-level split. TidyHQ has per-ticket and per-order fields; Eventzilla lets the organiser choose "buyer only" or "all attendees". — [TidyHQ](https://support.tidyhq.com/en/articles/688558-collect-ticket-holder-info); [Eventzilla](https://community.eventzilla.net/article/702-specify-how-the-registration-information-is-collected-buyer-only-or-all-attendees)

### Inferences
- For an association event where the names go on a badge or certificate, the usual setup is a full name required for each attendee, email optional, and job title or other details as optional questions per attendee. The buyer's name, email and phone are collected once for the order.

### Gaps
- I did not confirm Tito's checkout fields or whether it requires names at purchase. Tito's docs do describe tickets that are assigned to people after purchase (see the next section).
- I did not confirm the exact default fields per attendee in Eventbrite (beyond name and email) or in Ticket Tailor.

## Form layout (repeating blocks, copy from buyer, add/remove)

### Takeaway
Ticketing platforms take the quantity first, at ticket selection, and then show one repeated block of attendee fields per ticket. General form builders like Jotform do the same thing with a repeatable list widget, or with fixed blocks shown according to a "number of attendees" field.

### Cited Findings
- On Eventbrite, the quantity picked at ticket selection decides how many sets of attendee fields appear. The registrant fills in a name and email for each ticket. — [Eventbrite](https://www.eventbrite.com/help/en-us/articles/246376/)
- PheedLoop has a setting per ticket type for whether the buyer's details are prefilled into each attendee block, or whether unique details are required for each one. This is a "same as buyer" control. — [PheedLoop](https://faq.support.pheedloop.com/article/2145-how-do-i-control-how-attendee-information-is-prefilled-for-multiple-ticket-orders)
- Humanitix's behaviour amounts to "same as buyer by default": if the optional per-ticket name is left blank, the buyer's name is used for that ticket. — [Humanitix](https://help.humanitix.com/en/articles/8950849-collect-attendee-information-with-checkout-questions)
- Jotform support recommends one of two approaches. The first is the Configurable List widget, where a button adds another row. The second is duplicate field sets shown conditionally from a dropdown for the number of attendees, using Section Collapse. A calculation field can total the fee from the attendee count. — [Jotform answer](https://jotform.com/answers/9160391-event-registration-with-the-option-for-multiple-attendees); [Jotform answer](https://www.jotform.com/answers/1047836-Register-more-than-one-person-and-pass-the-amount-to-the-payment-field)

### Inferences
- A phone-first form could use a stepper (minus and plus buttons) for the number of attendees, then stacked cards labelled "Attendee 1", "Attendee 2" and so on, with a "This is me" or "same as booker" option on the first card.

### Gaps
- I found no official Google Forms pattern; Google Forms has no native repeating group. Exact mobile layouts were not checked with screenshots.

## Changes after registration (cancel, transfer, name change) and emails

### Takeaway
On the mature platforms, each ticket is its own record. Organisers can cancel a single ticket from an order, and Tito lets the buyer or the attendee reassign a ticket to a new name and email, which emails the new holder.

### Cited Findings
- Eventbrite: to cancel one ticket, the organiser uses the "Actions" menu next to that ticket; the top-level menu cancels the whole order. Cancelling emails the attendee, deleting does not, and neither can be undone. An attendee who wants to cancel one ticket in their order has to contact the organiser. — [Eventbrite](https://www.eventbrite.com/help/en-us/articles/557726/)
- Tito: a ticket's page has "Assign to someone else" (new name and email). The new holder is emailed to complete their ticket. The buyer can also choose "leave unassigned", which clears the name and email, stops the old holder's link and wallet pass working, and emails the old holder. Organisers can edit an attendee's name, email and answers, and can switch off self-service changes. — [Tito: re-assign](https://help.tito.io/en/articles/3586025-how-do-i-re-assign-my-ticket); [Tito: change someone's ticket](https://help.tito.io/en/articles/5508985-how-can-i-change-someone-s-ticket); [Tito: let buyers change their order](https://go.tito.io/docs/events/let-buyers-change-their-own-order)
- Luma: hosts can add or remove tickets on a guest, but at least one ticket must remain. Hosts cannot change a guest's name or email, because those belong to the guest's Luma profile. — [Luma: Group Registration](https://help.luma.com/p/group-registration); [Luma: updating guest information](https://help.luma.com/p/updating-guest-information)
- Cvent: to move an existing registrant into a group, they are cancelled and re-registered within the group, or the group leader logs back in and adds them. The group leader can see the group members' agendas. — [Cvent community](https://community.cvent.com/discussion/adding-a-registrant-to-a-group)

### Inferences
- The common pattern is that the buyer always gets the order confirmation, and attendees with an email are emailed only when an email is collected per attendee (Tito does this explicitly when a ticket is assigned).

### Gaps
- I did not confirm whether Eventbrite automatically emails each attendee's ticket to that attendee's own email address. See its help article [What emails will attendees automatically receive?](https://www.eventbrite.com/help/en-us/articles/748624/), which I did not read.

## Exports, attendee lists and check-in

### Takeaway
Platforms keep an Orders report (one row per order) separate from an Attendees report (one row per ticket or attendee, including the per-ticket answers). Check-in works per ticket.

### Cited Findings
- Eventbrite's Orders report does not include the order-form answers; for those, Eventbrite points organisers to the Attendee Summary report. The Attendees report exports to CSV or Excel. — [Eventbrite reports](https://www.eventbrite.com/help/en-us/articles/496608/); [Attendee summary](https://www.eventbrite.dk/help/da/articles/761718/how-to-edit-and-export-an-attendee-summary-report/)
- Humanitix: per-order answers appear in the orders report, and per-ticket answers appear in the attendee report. — [Humanitix](https://help.humanitix.com/en/articles/8950849-collect-attendee-information-with-checkout-questions)
- Luma: hosts can give out per-ticket QR codes from the CSV export, or check in all of a buyer's tickets through the buyer's QR code. — [Luma](https://help.luma.com/p/group-registration)
- Jotform puts a whole submission in one spreadsheet row by default. To get one row per attendee, its support suggested a second form that collects each person separately. — [Jotform answer](https://jotform.com/answers/19177261-how-do-i-get-multiple-attendees-to-populate-on-separate-lines-in-google-sheets)

### Inferences
- The recommended model is to store attendees as child rows of a registration or order. The attendee list and check-in list then show one row per attendee, with the booker and organisation shown alongside each row.

### Gaps
- I did not find Eventbrite documentation stating that the Attendee Summary has exactly one row per attendee. Its Attendees report is probably per ticket, but I did not verify this.
