import { StateCard } from '../../components/ui/state-card'
import { adminCoreMode } from '../../lib/live/admin-core-services'

export default function ExamsPage() {
  return (
    <main>
      <h1>Exam Schedule</h1>
      <p>Data mode: {adminCoreMode()}</p>
      <StateCard state="loading" />
    </main>
  )
}
