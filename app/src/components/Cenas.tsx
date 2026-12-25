import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { limitar } from '../movimento'
import Icone from './Icones'
import type { NomeIcone } from './Icones'

// Cenas em volta do mascote. Ficam na mesma caixa quadrada dele (1cqw = 1% da caixa) e as animações
// "c-..." do CSS seguem o relógio do vídeo, então cada peça entra no gesto certo.

const passa = (a: number, b: number, x: number) => {
  const t = limitar((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export type Desenho = (t: number) => void

/** Pontos da rede: ângulo (voltas), distância do centro e tamanho */
const NOS = [
  [0.02, 1, 1.25], [0.11, 0.72, 0.7], [0.19, 1, 0.8], [0.29, 0.86, 1.1], [0.38, 1, 0.7], [0.47, 0.78, 0.9],
  [0.55, 1, 1.2], [0.64, 0.8, 0.7], [0.72, 1, 0.9], [0.81, 0.84, 1.15], [0.9, 1, 0.75],
] as const

/** CONECTAR: a rede em volta dele. Fecha quando ele junta as mãos e abre quando ele abre os braços. */
export function Rede({ desenho }: { desenho: RefObject<Desenho | null> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    const g = c?.getContext('2d')
    if (!c || !g) return
    let ultimoT = 0.7
    const pintar: Desenho = (t) => {
      ultimoT = t
      if (!c.width) return
      const u = c.width / 100
      const relogio = performance.now() / 1000
      const aberto = 1 - passa(2.05, 2.5, t) * passa(3.75, 3.4, t)
      const X = 50
      const Y = 47
      g.setTransform(u, 0, 0, u, 0, 0)
      g.clearRect(0, 0, 100, 100)
      // em telas estreitas a caixa passa da largura do celular: a rede encolhe para caber inteira
      const largura = Math.min(45, (innerWidth / c.clientWidth) * 50 - 5)
      const r = 0.5 + 0.5 * aberto
      const pontos = NOS.map(([a, d]) => {
        const an = (a + relogio * 0.012) * Math.PI * 2
        return [X + Math.cos(an) * largura * d * r, Y + Math.sin(an) * 40 * d * r] as const
      })
      const traco = (x1: number, y1: number, x2: number, y2: number, cor: string, w: number) => {
        g.strokeStyle = cor
        g.lineWidth = w
        g.beginPath()
        g.moveTo(x1, y1)
        g.lineTo(x2, y2)
        g.stroke()
      }
      g.lineCap = 'round'
      pontos.forEach(([x, y], i) => {
        for (const salto of [1, 2]) {
          const [nx, ny] = pontos[(i + salto) % pontos.length]
          traco(x, y, nx, ny, salto === 1 ? 'rgba(126,170,255,.5)' : 'rgba(126,170,255,.2)', 0.22)
        }
        traco(X, Y, x, y, 'rgba(126,170,255,.16)', 0.2)
        // pulso saindo dele até o ponto
        const p = (relogio * 0.34 + i * 0.37) % 1
        const q = Math.max(0, p - 0.12)
        traco(X + (x - X) * q, Y + (y - Y) * q, X + (x - X) * p, Y + (y - Y) * p, i % 3 ? '#6fb0ff' : '#ff7a26', 0.42)
      })
      pontos.forEach(([x, y], i) => {
        const cor = i % 3 ? '#6fb0ff' : '#ff7a26'
        const raio = NOS[i][2]
        const chegou = 1 - limitar(((relogio * 0.34 + i * 0.37) % 1) * 2.4)
        g.fillStyle = cor
        g.globalAlpha = 0.12 + 0.2 * chegou
        g.beginPath()
        g.arc(x, y, raio * (2.6 + chegou), 0, 7)
        g.fill()
        g.globalAlpha = 1
        g.beginPath()
        g.arc(x, y, raio, 0, 7)
        g.fill()
      })
    }
    const medir = () => {
      c.width = c.height = Math.round(c.clientWidth * (devicePixelRatio || 1))
      pintar(ultimoT)
    }
    medir()
    desenho.current = pintar
    const ro = new ResizeObserver(medir)
    ro.observe(c)
    return () => {
      ro.disconnect()
      desenho.current = null
    }
  }, [desenho])
  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
}

const PASSOS: [NomeIcone, string][] = [
  ['visita', 'Visita'],
  ['mensagem', 'Mensagem'],
  ['cliente', 'Cliente'],
]

/** CONVERTER: a visita vira mensagem, a mensagem vira cliente. */
export function Jornada() {
  return (
    <ol className="jornada" aria-hidden>
      {PASSOS.map(([icone, nome]) => (
        <li key={nome}>
          <i>
            <Icone nome={icone} />
          </i>
          {nome}
        </li>
      ))}
    </ol>
  )
}
