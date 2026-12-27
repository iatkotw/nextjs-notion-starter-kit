import { NotionAPI } from 'notion-client'

export const notion = new NotionAPI({
  apiBaseUrl: process.env.NOTION_API_BASE_URL,
  // Keep notion-client’s Retry-After and exponential backoff policies.
  ofetchOptions: { timeout: 9000, retry: 2 }
})
