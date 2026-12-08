// TEMPORARY preview of the Partners editor. Delete before committing.
import { getPartners } from "@/content/partners-data"
import { PartnersEditor } from "@/components/admin/partners-editor"

export default async function PartnersPreview() {
  const list = await getPartners()
  return (
    <div className="ws mx-auto max-w-[920px] px-6 py-10">
      <PartnersEditor
        canEdit
        lastSaved="Preview"
        initial={list.map((p, i) => ({
          uid: String(i),
          name: p.name,
          short_name: p.shortName,
          relationship: p.relationship,
          url: p.url ?? "",
          profile_url: p.profile ?? "",
          logo: p.logo,
          logo_permission: p.logoPermission,
        }))}
      />
    </div>
  )
}
