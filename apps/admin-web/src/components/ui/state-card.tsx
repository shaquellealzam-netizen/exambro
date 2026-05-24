export type ViewState = 'loading' | 'empty' | 'error' | 'success'

export function stateLabel(state: ViewState) {
  if (state === 'loading') return 'Loading'
  if (state === 'empty') return 'Empty'
  if (state === 'error') return 'Error'
  return 'Success'
}

export function StateCard({ state }: { state: ViewState }) {
  return <div>{stateLabel(state)}</div>
}
