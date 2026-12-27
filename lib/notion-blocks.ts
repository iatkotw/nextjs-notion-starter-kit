import type { Block, ExtendedRecordMap } from 'notion-types'

// Send each block only once. Child IDs already describe the tree, so parent
// pointers, reader wrappers and the lookup table can be rebuilt in the browser.
export function recordMapFor(blocks: Block[]): ExtendedRecordMap {
  const parents = new Map<string, string>()
  for (const block of blocks) {
    for (const child of block.content || []) parents.set(child, block.id)
  }
  return {
    block: Object.fromEntries(
      blocks.map((block) => [
        block.id,
        {
          role: 'reader' as const,
          value: {
            ...block,
            parent_table: 'block',
            parent_id: parents.get(block.id)
          } as Block
        }
      ])
    ),
    collection: {},
    collection_view: {},
    collection_query: {},
    notion_user: {},
    signed_urls: {}
  }
}
