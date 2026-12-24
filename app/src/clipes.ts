// Dados dos clipes do mascote. Os números saem de app/mascote-render (grava.py e codifica.py).

export type Tamanho = 'p' | 'm' | 'g'

export type Clipe = {
  /** duração do laço, em segundos */
  dur: number
  /** instante da coreografia no primeiro quadro do vídeo */
  ini: number
  /** onde o recorte fica dentro da caixa quadrada da câmera (frações): esquerda, topo, largura, altura */
  recorte: [number, number, number, number]
  /** lado da caixa inteira, em pixels, em cada tamanho de arquivo */
  base: Record<Tamanho, number>
}

const recorte = (x: number, l: number, a: number, base: number): [number, number, number, number] => [x, 1 - a / base, l / base, a / base]
const BASE = { p: 825, m: 1200, g: 1575 }

export const CLIPES = {
  hero: { dur: 10, ini: 31 / 30, recorte: recorte(0.1061, 1088, 1328, 1440), base: { p: 900, m: 1440, g: 1800 } },
  conectar: { dur: 5, ini: 20 / 30, recorte: recorte(0.11083, 928, 1024, 1200), base: BASE },
  criar: { dur: 6, ini: 120 / 30, recorte: recorte(0.1171, 688, 1040, 1200), base: BASE },
  converter: { dur: 5, ini: 110 / 30, recorte: recorte(0.28375, 672, 1088, 1200), base: BASE },
  cta: { dur: 6, ini: 15 / 30, recorte: recorte(0.0425, 1056, 1088, 1200), base: BASE },
} satisfies Record<string, Clipe>

export type NomeClipe = keyof typeof CLIPES
