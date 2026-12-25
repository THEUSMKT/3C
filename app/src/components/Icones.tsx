import type { ReactNode } from 'react'

const TRACOS = {
  seta: <path d="M4 12h15m-6-6.500 6.500 6.500-6.500 6.500" />,
} satisfies Record<string, ReactNode>

export type NomeIcone = keyof typeof TRACOS

export default function Icone({ nome, className = '' }: { nome: NomeIcone; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`icone ${className}`}>
      {TRACOS[nome]}
    </svg>
  )
}
