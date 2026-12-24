import type { ReactNode } from 'react'

const TRACOS = {
  site: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9.2h18M6.4 6.6h.01M9.2 6.6h.01" /></>,
  redes: <><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" /><path d="M12 16.6s-4.300-2.500-4.300-5.300a2.300 2.300 0 0 1 4.300-1.200 2.300 2.300 0 0 1 4.300 1.200c0 2.800-4.300 5.300-4.300 5.300Z" /></>,
  marketing: <><path d="M4 9.800v4.400c0 .6.4 1 1 1h2.200l8.300 4.300v-15L7.200 8.800H5c-.6 0-1 .4-1 1Z" /><path d="M18.800 9.400a4.300 4.300 0 0 1 0 5.200" /></>,
  visita: <path d="m5 4 14.500 7.200-6.300 2-2.400 6.300L5 4Z" />,
  mensagem: <><path d="M20.500 11.500a8 8 0 0 1-11.800 7L4 20l1.500-4.600a8 8 0 1 1 15-3.900Z" /><path d="M8.900 11.500h.01M12.500 11.500h.01M16.100 11.500h.01" /></>,
  cliente: <><circle cx="10" cy="8" r="3.800" /><path d="M3 20c.5-3.900 3.300-6 7-6 1.500 0 2.900.4 4 1.100" /><path d="m15.300 18.200 2.100 2.100 4.100-4.500" /></>,
  enviar: <path d="M21 3 10.300 13.700M21 3l-6.600 18-4.100-7.300L3 9.600 21 3Z" />,
  seta: <path d="M4 12h15m-6-6.500 6.500 6.500-6.500 6.500" />,
  certo: <path d="m4.500 12.600 5 5L19.500 7" />,
} satisfies Record<string, ReactNode>

export type NomeIcone = keyof typeof TRACOS

export default function Icone({ nome, className = '' }: { nome: NomeIcone; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`icone ${className}`}>
      {TRACOS[nome]}
    </svg>
  )
}
