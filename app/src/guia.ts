import { useSyncExternalStore } from 'react'

/**
 * Conversa entre o mascote-guia (components/Guia.tsx) e o resto da página.
 * parado: imagens fixas em cada lugar (movimento reduzido, sem vídeo ou sem WebGL) | espera: carregando a entrada | vivo: o guia está em cena
 */
export type Estado = 'parado' | 'espera' | 'vivo'
let estado: Estado = 'parado'
const avisar = new Set<() => void>()

export const guia = {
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
