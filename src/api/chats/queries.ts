import {
  getChatHistory,
  getChats as getChatSnapshot,
} from "@/api/chats/browser"
import { getWssSession } from "@/lib/wss-session"
import type { ChatsResponse, RealtimeConfig } from "@/api/chats/types"

export async function getChats(
  conversationSlug?: string,
  limit?: number
): Promise<ChatsResponse> {
  const data = await getChatSnapshot()
  const cached = data.conversationSnapshots?.find(
    ({ slug }) => slug === conversationSlug
  )
  if (cached || !conversationSlug)
    return { ...data, selectedConversation: cached ?? null }
  const conversation = data.conversations.find(
    ({ slug }) => slug === conversationSlug
  )
  const history = conversation
    ? await getChatHistory(conversationSlug, undefined, limit)
    : null
  return {
    ...data,
    selectedConversation:
      conversation && history
        ? {
            ...conversation,
            messages: history.messages,
            messages_pagination: {
              has_more: history.has_more,
              next_cursor: history.next_cursor,
            },
          }
        : null,
  }
}

export async function getRealtimeConfig(): Promise<RealtimeConfig> {
  const session = await getWssSession()
  return {
    url: session.url,
    heartbeat_interval_seconds: 30,
  }
}
