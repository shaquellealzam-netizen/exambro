import { buildEssayReviewState } from '../../../lib/grading'

export default function EssayGradingPage() {
  return (
    <main>
      <h1>Essay Grading</h1>
      <p>Review mode: {buildEssayReviewState()}</p>
    </main>
  )
}
