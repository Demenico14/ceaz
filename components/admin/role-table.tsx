import { Check, Minus } from "./icons"

/**
 * What editors, admins and super admins can each do, as a simple permissions table. The
 * same rules are enforced by the database (see the migration
 * 20261115000015_editor_admin_roles), so this is a description, not the lock.
 */
type Can = boolean | string
const rows: { job: string; editor: Can; admin: Can; superadmin: Can }[] = [
  { job: "Write and edit drafts: news, events, CBA library", editor: true, admin: true, superadmin: true },
  { job: "Publish, unpublish, and change what's already live", editor: "Asks an admin", admin: true, superadmin: true },
  { job: "Type in wage schedules", editor: "As drafts", admin: true, superadmin: true },
  { job: "Make a wage schedule current", editor: false, admin: true, superadmin: true },
  { job: "FAQs and leadership: edit and add", editor: true, admin: true, superadmin: true },
  { job: "Legal pages, membership fees and the President's quote", editor: "Read only", admin: true, superadmin: true },
  { job: "Conditions and contact details", editor: "Read only", admin: true, superadmin: true },
  { job: "Applications and messages: read, reply, set status", editor: true, admin: true, superadmin: true },
  { job: "Media: upload files and copy their links", editor: true, admin: true, superadmin: true },
  { job: "Delete anything (asks first; sensitive changes ask for your code)", editor: false, admin: true, superadmin: true },
  { job: "Invite editors; revoke access, reset two-step sign-in, send password reset links, sign out everywhere", editor: false, admin: "Editors only", superadmin: true },
  { job: "Invite admins, change anyone's role, look after admins' accounts", editor: false, admin: false, superadmin: true },
  { job: "Set a temporary password (when someone can't get email)", editor: false, admin: false, superadmin: true },
  { job: "Audit log", editor: false, admin: true, superadmin: true },
]

function Cell({ value }: { value: boolean | string }) {
  if (value === true)
    return (
      <>
        <Check weight="bold" className="mx-auto h-4 w-4 text-ws-live-ink" aria-hidden />
        <span className="sr-only">Yes</span>
      </>
    )
  if (value === false)
    return (
      <>
        <Minus className="mx-auto h-4 w-4 text-ws-muted" aria-hidden />
        <span className="sr-only">No</span>
      </>
    )
  return <span className="text-[13px] text-ws-muted">{value}</span>
}

export function RoleTable() {
  return (
    <section aria-labelledby="roles-title" className="mt-14">
      <h2 id="roles-title" className="border-b border-ws-line pb-2 text-lg font-semibold">
        What each role can do
      </h2>
      <p className="mt-2 max-w-[62ch] text-sm text-ws-muted">
        Editors write; admins publish and look after editors; super admins look after everyone&rsquo;s accounts. Nobody,
        super admins included, can see a password or an authenticator code. The database enforces these rules, so they
        hold even outside this screen.
      </p>
      <table className="mt-4 w-full border-collapse text-[15px]">
        <thead>
          <tr className="border-b border-ws-line text-[13px] text-ws-muted">
            <th scope="col" className="py-2 pr-3 text-left font-medium">
              <span className="sr-only">Job</span>
            </th>
            <th scope="col" className="w-24 py-2 text-center font-medium sm:w-32">Editor</th>
            <th scope="col" className="w-24 py-2 text-center font-medium sm:w-32">Admin</th>
            <th scope="col" className="w-24 py-2 text-center font-medium sm:w-32">Super admin</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ws-line">
          {rows.map((r) => (
            <tr key={r.job}>
              <th scope="row" className="py-2.5 pr-3 text-left font-normal">
                {r.job}
              </th>
              <td className="py-2.5 text-center">
                <Cell value={r.editor} />
              </td>
              <td className="py-2.5 text-center">
                <Cell value={r.admin} />
              </td>
              <td className="py-2.5 text-center">
                <Cell value={r.superadmin} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
