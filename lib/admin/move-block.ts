import { NodeSelection, TextSelection, type EditorState } from "@tiptap/pm/state"

/** The top-level block containing the cursor, or the selected media card. */
export function selectedBlockPosition(state: EditorState): number {
  const { $from } = state.selection
  return $from.depth ? $from.before(1) : $from.pos
}

/** Swap one block with its neighbour in a single undoable transaction. */
export function moveBlock(state: EditorState, position: number, direction: "up" | "down") {
  if (position < 0 || position >= state.doc.content.size) return null
  const current = state.doc.childAfter(position)
  if (!current.node || current.offset !== position) return null
  const node = current.node
  const neighbour = direction === "up" ? state.doc.childBefore(position) : state.doc.childAfter(position + node.nodeSize)
  if (!neighbour.node) return null
  const start = direction === "up" ? neighbour.offset : position
  const end = direction === "up" ? position + node.nodeSize : neighbour.offset + neighbour.node.nodeSize
  const nextPosition = direction === "up" ? start : position + neighbour.node.nodeSize
  const ordered = direction === "up" ? [node, neighbour.node] : [neighbour.node, node]
  const tr = state.tr.replaceWith(start, end, ordered)
  tr.setSelection(node.isAtom
    ? NodeSelection.create(tr.doc, nextPosition)
    : TextSelection.near(tr.doc.resolve(nextPosition + 1)))
  return tr.scrollIntoView()
}
