import { ButtonHTMLAttributes } from 'react'

export function Button(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className="rounded bg-slate-900 px-4 py-2 text-white" />
}
