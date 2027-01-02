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

/** canto esquerdo, topo, direita e base do recorte, como em grava.py */
const caixa = (x0: number, y0: number, x1: number, y1: number): [number, number, number, number] => [x0, y0, x1 - x0, y1 - y0]
const BASE_HERO = { p: 800, m: 1200, g: 1600 }

export const CLIPES = {
  // soco toca uma vez na entrada (ele soca a logo); hero é o laço que vem em seguida
  soco: { dur: 1.7, ini: 0, recorte: caixa(0.045, -0.02, 0.95, 1.02), base: BASE_HERO },
  hero: { dur: 4, ini: 0, recorte: caixa(0.22, -0.09, 0.78, 1.05), base: BASE_HERO },
  conectar: { dur: 5, ini: 20 / 30, recorte: recorte(0.11083, 928, 1024, 1200), base: BASE },
  criar: { dur: 6, ini: 120 / 30, recorte: recorte(0.1171, 688, 1040, 1200), base: BASE },
  converter: { dur: 5, ini: 110 / 30, recorte: recorte(0.28375, 672, 1088, 1200), base: BASE },
  junto: { dur: 6, ini: 20 / 30, recorte: caixa(0.26, 0.04, 0.81, 1), base: BASE },
  cta: { dur: 6, ini: 15 / 30, recorte: caixa(0.1, 0.05, 0.867, 1), base: BASE },
  // saltos: um por destino; terminam na pose em que o laço do destino começa
  'salto-hero': { dur: 1.5, ini: 0, recorte: caixa(0.045, -0.1, 0.95, 1.06), base: BASE_HERO },
  // queda: solta o botão da abertura e cai no primeiro passo
  'salto-queda': { dur: 1.5, ini: 0, recorte: caixa(0.08, 0.0, 0.92, 1.12), base: BASE },
  'salto-conectar': { dur: 1.5, ini: 0, recorte: caixa(0.1, 0.095, 0.91, 1.16), base: BASE },
  'salto-criar': { dur: 1.5, ini: 0, recorte: caixa(-0.08, 0.08, 0.757, 1.06), base: BASE },
  'salto-converter': { dur: 1.5, ini: 0, recorte: caixa(0.11, 0.14, 0.875, 1.03), base: BASE },
  'salto-junto': { dur: 1.5, ini: 0, recorte: caixa(0.06, 0.005, 0.945, 1.14), base: BASE },
  'salto-cta': { dur: 1.5, ini: 0, recorte: caixa(0.06, 0, 0.95, 1.02), base: BASE },
} satisfies Record<string, Clipe>

export type NomeClipe = keyof typeof CLIPES
export type NomeLaco = 'hero' | 'conectar' | 'criar' | 'converter' | 'junto' | 'cta'

/** Câmera de cada laço (loops.js): para onde olha e quantas unidades de altura cabem na caixa. */
export const CAMERAS: Record<NomeLaco, { x: number; y: number; vh: number }> = {
  hero: { x: 0, y: 4.85, vh: 10.6 },
  conectar: { x: 0, y: 5.75, vh: 11.7 },
  criar: { x: 1.75, y: 5.7, vh: 11.4 },
  converter: { x: 0, y: 5.95, vh: 12.4 },
  junto: { x: 0, y: 4.95, vh: 10.8 },
  cta: { x: 0, y: 5, vh: 11 },
}

/** Arquivo que cobre os pixels físicos da tela. Folga de 10% (20% nas telas de celular, bem mais densas) não se percebe. */
export function tamanhoIdeal(c: Clipe, lado: number): Tamanho {
  const rede = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  if (rede?.saveData || /2g|3g/.test(rede?.effectiveType ?? '')) return 'p'
  const dpr = devicePixelRatio || 1
  const folga = dpr >= 2.5 ? 1.2 : 1.1
  return (['p', 'm', 'g'] as const).find((t) => c.base[t] * folga >= lado * dpr) ?? 'g'
}
