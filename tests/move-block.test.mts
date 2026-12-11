import { test } from "node:test"
import assert from "node:assert/strict"
import { Schema } from "@tiptap/pm/model"
import { EditorState, NodeSelection, TextSelection } from "@tiptap/pm/state"
import { history, undo } from "@tiptap/pm/history"
import { moveBlock, selectedBlockPosition } from "../lib/admin/move-block.ts"
import { docToMarkdown, markdownToDoc } from "../lib/admin/rich-text.ts"

const schema = new Schema({
  nodes: {
    doc: { content: "block+" },
    paragraph: { group: "block", content: "inline*" },
    text: { group: "inline" },
    media: { group: "block", atom: true, attrs: { src: {}, caption: { default: "" } } },
    gallery: { group: "block", atom: true, attrs: { items: {} } },
  },
  marks: { link: { attrs: { href: {} } } },
})
const paragraph = (text: string) => schema.node("paragraph", null, schema.text(text))

for (const [name, block] of [
  ["photo", schema.node("media", { src: "/images/kitchen-team.jpg", caption: "Kitchen team" })],
  ["video", schema.node("media", { src: "https://www.youtube.com/watch?v=aqz-KE-bpKQ", caption: "Our video" })],
  ["gallery", schema.node("gallery", { items: [{ src: "/images/kitchen-team.jpg", caption: "Team" }, { src: "/images/waiter-tray.jpg", caption: "" }] })],
  ["document", schema.node("paragraph", null, schema.text("Programme (PDF)", [schema.mark("link", { href: "https://example.com/programme.pdf" })]))],
] as const) {
  test(`${name} moves around text, survives saving, and can be undone`, () => {
    const intro = paragraph("Intro")
    const original = schema.node("doc", null, [intro, block, paragraph("End")])
    let state = EditorState.create({ doc: original, plugins: [history()] })
    const up = moveBlock(state, intro.nodeSize, "up")!
    assert.ok(up)
    state = state.apply(up)
    assert.deepEqual(state.doc.child(0).toJSON(), block.toJSON())
    assert.equal(selectedBlockPosition(state), 0)
    assert.equal(moveBlock(state, 0, "up"), null)
    const saved = docToMarkdown(state.doc.toJSON())
    assert.equal(docToMarkdown(markdownToDoc(saved)), saved)
    assert.equal(undo(state, (tr) => { state = state.apply(tr) }), true)
    assert.deepEqual(state.doc.toJSON(), original.toJSON())

    const down = moveBlock(state, intro.nodeSize, "down")!
    state = state.apply(down)
    assert.deepEqual(state.doc.lastChild?.toJSON(), block.toJSON())
    const lastPos = state.doc.content.size - block.nodeSize
    assert.equal(selectedBlockPosition(state), lastPos)
    assert.equal(moveBlock(state, lastPos, "down"), null)
  })
}

test("cursor inside a document link and selection on a card identify the correct block", () => {
  const first = paragraph("Intro")
  const photo = schema.node("media", { src: "/images/kitchen-team.jpg" })
  const doc = schema.node("doc", null, [first, paragraph("Programme"), photo])
  const state = EditorState.create({ doc, selection: TextSelection.create(doc, first.nodeSize + 3) })
  assert.equal(selectedBlockPosition(state), first.nodeSize)
  const card = state.apply(state.tr.setSelection(NodeSelection.create(doc, doc.content.size - photo.nodeSize)))
  assert.equal(selectedBlockPosition(card), doc.content.size - photo.nodeSize)
  assert.equal(moveBlock(state, first.nodeSize + 1, "up"), null)
})
