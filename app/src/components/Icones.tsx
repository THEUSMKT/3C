import type { ReactNode } from 'react'

const TRACOS = {
  fechar: <path d="m6 6 12 12M18 6 6 18" />,
  instagram: (
    <>
      <rect x="3.300" y="3.300" width="17.400" height="17.400" rx="5" />
      <circle cx="12" cy="12" r="4.100" />
      <path d="M16.900 7.100h.01" />
    </>
  ),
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
