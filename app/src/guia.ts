import { useSyncExternalStore } from 'react'

/**
 * Conversa entre o mascote-guia (components/Guia.tsx) e o resto da página.
 * parado: imagens fixas em cada lugar (movimento reduzido, sem vídeo ou sem WebGL) | espera: carregando a entrada | vivo: o guia está em cena
 */
export type Estado = 'parado' | 'espera' | 'vivo'
const CHAVE = '3c-entrada'
/** a entrada toca uma vez por visita */
export const memoria = {
  viu: () => {
    try {
      return sessionStorage.getItem(CHAVE) === '1'
    } catch {
      return false
    }
  },
  marcar: () => {
    try {
      sessionStorage.setItem(CHAVE, '1')
    } catch {
      // navegação privada: a entrada toca de novo, sem problema
    }
  },
}
/** true: a página já abre no estado final da abertura */
export const direto = matchMedia('(prefers-reduced-motion: reduce)').matches || memoria.viu()
let estado: Estado = direto ? 'parado' : 'espera'
const avisar = new Set<() => void>()

export const guia = {
  /** a entrada só começa depois deste instante (a o símbolo ainda está voando) */
  liberaEm: 0,
  /** segundos já tocados do clipe de entrada */
  entrada: 0,
  /** cenas que andam no relógio do mascote quando ele está no lugar */
  ouvintes: new Map<number, (t: number) => void>(),
  /** manda o mascote para um lugar (0 abertura, 1 a 4 passos, 5 contato) */
  ir: (_: number) => {},
  /** a página está sendo rolada por um botão: o destino já está decidido */
  rolando: false,
  aoRolar: () => {},
  mudar(e: Estado) {
    if (e === estado) return
    estado = e
    avisar.forEach((f) => f())
  },
  ler: () => estado,
}
const assinar = (f: () => void) => {
  avisar.add(f)
  return () => void avisar.delete(f)
}
export const useGuia = () => useSyncExternalStore(assinar, guia.ler)
