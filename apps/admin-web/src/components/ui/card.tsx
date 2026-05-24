import { PropsWithChildren } from 'react'

export function Card({ children }: PropsWithChildren) {
  return <div className="rounded border p-4 shadow-sm">{children}</div>
}
