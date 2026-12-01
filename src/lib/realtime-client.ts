export type ConnectionStatus =
  "connecting" | "connected" | "reconnecting" | "disconnected" | "failed"

type Member = { id: string; name: string }
export interface RealtimeChannel {
  listen<T>(event: string, listener: (payload: T) => void): this
  stopListening<T>(event: string, listener?: (payload: T) => void): this
  subscribed(listener: () => void): this
  stopSubscribed(listener: () => void): void
  error(listener: () => void): this
}
export interface RealtimePresenceChannel extends RealtimeChannel {
  here(listener: (members: Member[]) => void): this
  joining(listener: (member: Member) => void): this
  leaving(listener: (member: Member) => void): this
}
export type RealtimeClient = {
  private(channel: string): RealtimeChannel
  join(channel: string): RealtimePresenceChannel
  leave(channel: string): void
  disconnect(): void
  connectionStatus(): ConnectionStatus
  connector: {
    onConnectionChange(listener: (status: ConnectionStatus) => void): () => void
  }
}
