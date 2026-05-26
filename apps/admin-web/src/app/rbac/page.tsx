import { StateCard } from '../../components/ui/state-card'
import { adminCoreMode } from '../../lib/live/admin-core-services'

export default function RBACPage() {
  return (
    <main>
      <h1>RBAC Management</h1>
      <p>Data mode: {adminCoreMode()}</p>
      <StateCard state="success" />
    </main>
  )
}
