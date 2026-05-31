import { QuestionEditor } from '../../../components/ui/question-editor'

export default function NewQuestionPage() {
  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Create Question</h1>
      <QuestionEditor />
    </main>
  )
}
