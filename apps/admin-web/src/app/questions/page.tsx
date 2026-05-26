import { StateCard } from '../../components/ui/state-card'
import { adminCoreMode } from '../../lib/live/admin-core-services'

export default function QuestionsPage() {
  return (
    <main>
      <h1>Question Bank</h1>
      <p>Data mode: {adminCoreMode()}</p>
      <StateCard state="empty" />
    </main>
  )
}
