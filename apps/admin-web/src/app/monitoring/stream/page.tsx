import { buildStreamRoomId, streamViewMode } from '../../../lib/live/streaming-view'

export default function MonitoringStreamPage() {
  const mode = streamViewMode(true)
  const roomId = buildStreamRoomId('exam_001')

  return (
    <main>
      <h1>Monitoring Stream</h1>
      <p>Mode: {mode}</p>
      <p>Room: {roomId}</p>
    </main>
  )
}
