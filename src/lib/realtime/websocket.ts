import type { TrackingMessage, TrackingStream } from './contracts'

export function createWebSocketTrackingStream(url: string, socketFactory: (url: string) => WebSocket = (address) => new WebSocket(address)): TrackingStream {
  let socket: WebSocket | null = null
  return {
    connect(onMessage, onError) {
      socket?.close()
      socket = socketFactory(url)
      socket.onmessage = (event) => {
        try {
          const message: unknown = JSON.parse(String(event.data))
          if (!message || typeof message !== 'object' || !('type' in message) || !('sequence' in message) || !('payload' in message)
            || !['tracking.snapshot', 'vehicle.updated', 'worker.updated'].includes(String(message.type)) || typeof message.sequence !== 'number') {
            throw new Error('Invalid tracking message envelope')
          }
          onMessage(message as TrackingMessage)
        } catch (cause) { onError(cause instanceof Error ? cause : new Error(String(cause))) }
      }
      socket.onerror = () => onError(new Error('Tracking WebSocket connection failed'))
    },
    disconnect() {
      socket?.close()
      socket = null
    },
  }
}
