import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { limitar } from '../movimento'
import Icone from './Icones'

// Cenas em volta do mascote. Ficam na mesma caixa quadrada dele (1cqw = 1% da caixa) e as animações
// "c-..." do CSS seguem o relógio do vídeo, então cada peça entra no gesto certo.

const passa = (a: number, b: number, x: number) => {
  const t = limitar((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Desenhos dos pontos da rede (traço de 24 x 24) */
const PONTOS = [
  'M12 11.6a3.9 3.9 0 1 0 0-7.800 3.900 3.900 0 0 0 0 7.800ZM4.800 20.200c.6-3.900 3.400-5.900 7.200-5.900s6.600 2 7.200 5.900',
  'M12 20S3.600 15.200 3.600 9.700A4.400 4.400 0 0 1 12 7.300a4.400 4.400 0 0 1 8.400 2.400C20.400 15.200 12 20 12 20Z',
  'M12 11.600a3.900 3.900 0 1 0 0-7.800 3.900 3.900 0 0 0 0 7.800ZM4.800 20.200c.6-3.900 3.400-5.900 7.200-5.900s6.600 2 7.200 5.900',
  'M20.400 11.600a8 8 0 0 1-11.800 6.900L4 20l1.500-4.500a8 8 0 1 1 14.900-3.900Z',
  'M12 11.600a3.900 3.900 0 1 0 0-7.800 3.900 3.900 0 0 0 0 7.800ZM4.800 20.200c.6-3.900 3.400-5.900 7.200-5.900s6.600 2 7.200 5.900',
  'M12 21s7-6.100 7-11.300a7 7 0 1 0-14 0C5 14.900 12 21 12 21ZM12 12a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600Z',
]

export type Desenho = (t: number) => void

/** CONECTAR: a rede de pessoas em volta dele. Fecha quando ele junta as mãos e abre quando ele abre os braços. */
export function Rede({ desenho }: { desenho: RefObject<Desenho | null> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    const g = c?.getContext('2d')
    if (!c || !g) return
    const formas = PONTOS.map((d) => new Path2D(d))
    let ultimoT = 0.7
    const pintar: Desenho = (t) => {
      ultimoT = t
      const L = c.width
      if (!L) return
      const u = L / 100
      const relogio = performance.now() / 1000
      const aberto = 1 - passa(2.05, 2.5, t) * passa(3.75, 3.4, t)
      const X = 50
      const Y = 48
      g.setTransform(u, 0, 0, u, 0, 0)
      g.clearRect(0, 0, 100, 100)
      // ondas de sinal quando ele abre os braços
      for (const ini of [3.5, 3.85, 0.1, 0.45]) {
        const p = (t - ini) / 1.5
        if (p <= 0 || p >= 1) continue
        g.strokeStyle = `rgba(255,255,255,${(0.42 * (1 - p)).toFixed(3)})`
        g.lineWidth = 0.9 * (1 - p) + 0.2
        g.beginPath()
        g.arc(X, Y, 14 + 40 * (1 - Math.pow(1 - p, 2)), 0, 7)
        g.stroke()
      }
      // em telas estreitas a caixa passa da largura do celular: a rede encolhe para caber inteira
      const largura = Math.min(41, (innerWidth / c.clientWidth) * 50 - 9)
      const pontos = formas.map((_, i) => {
        const a = relogio * 0.2 + (i * Math.PI) / 3
        const r = 0.47 + 0.53 * aberto
        return [X + Math.cos(a) * largura * r, Y + Math.sin(a) * 36.5 * r] as const
      })
      g.lineCap = 'round'
      pontos.forEach(([x, y], i) => {
        const [nx, ny] = pontos[(i + 1) % 6]
        g.strokeStyle = 'rgba(255,255,255,.9)'
        g.lineWidth = 0.62
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(nx, ny)
        g.stroke()
        g.strokeStyle = 'rgba(255,255,255,.3)'
        g.lineWidth = 0.42
        g.beginPath()
        g.moveTo(X, Y)
        g.lineTo(x, y)
        g.stroke()
        // pulso saindo dele até a pessoa
        const p = (relogio * 0.55 + i * 0.37) % 1
        const q = Math.max(0, p - 0.16)
        g.strokeStyle = i % 2 ? '#ffffff' : '#ff8a3a'
        g.lineWidth = 1.05
        g.beginPath()
        g.moveTo(X + (x - X) * q, Y + (y - Y) * q)
        g.lineTo(X + (x - X) * p, Y + (y - Y) * p)
        g.stroke()
      })
      pontos.forEach(([x, y], i) => {
        const chegou = 1 - limitar(((relogio * 0.55 + i * 0.37) % 1) * 3)
        const raio = (5.2 + 2 * aberto) * (1 + 0.07 * chegou)
        // folga na cor do fundo: o ponto se destaca do título e das linhas
        g.fillStyle = '#0a4dff'
        g.beginPath()
        g.arc(x, y + 0.45, raio + 1.35, 0, 7)
        g.fill()
        g.fillStyle = '#020418'
        g.beginPath()
        g.arc(x, y + 0.9, raio, 0, 7)
        g.fill()
        g.fillStyle = i % 2 ? '#fc5f00' : '#ffffff'
        g.beginPath()
        g.arc(x, y, raio, 0, 7)
        g.fill()
        const e = (raio * 1.16) / 24
        g.save()
        g.translate(x - 12 * e, y - 12 * e)
        g.scale(e, e)
        g.strokeStyle = i % 2 ? '#ffffff' : '#020418'
        g.lineWidth = 2.1
        g.lineJoin = 'round'
        g.stroke(formas[i])
        g.restore()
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

/** Seleção com alças, de programa de criação, em volta da peça que está entrando */
const Alcas = () => (
  <span className="alcas">
    <i />
    <i />
    <i />
    <i />
  </span>
)

/** CRIAR: a página sendo montada, bloco por bloco, na ponta do dedo dele. */
export function Editor() {
  return (
    <div className="editor" aria-hidden>
      <div className="editor-barra">
        <i />
        <i />
        <i />
      </div>
      <div className="editor-corpo">
        <div className="ed-vaga ed-larga">
          <div className="ed-topo">
            <b />
            <b />
            <em />
            <u />
          </div>
          <Alcas />
        </div>
        <div className="ed-vaga">
          <div className="ed-texto">
            <b />
            <b />
            <b />
          </div>
          <Alcas />
        </div>
        <div className="ed-vaga">
          <div className="ed-foto">
            <svg viewBox="0 0 60 44" preserveAspectRatio="xMidYMid slice">
              <circle cx="44" cy="12" r="5.500" fill="#fff" />
              <path d="M0 44 20 17l14 17 8-9 18 19Z" fill="#ffd3b3" />
            </svg>
          </div>
          <Alcas />
        </div>
        <div className="ed-vaga ed-larga">
          <div className="ed-botao">Fale com a gente</div>
          <Alcas />
        </div>
      </div>
      <div className="editor-cursor">
        <svg viewBox="0 0 24 24">
          <path d="M4 3 20 10.500l-7 2.300L10.300 20 4 3Z" fill="#fc5f00" stroke="#fff" strokeWidth="1.800" strokeLinejoin="round" />
        </svg>
        <span>3C</span>
      </div>
    </div>
  )
}

/** CONVERTER: as mensagens chegam, uma por uma, e viram cliente. */
export function Conversa() {
  return (
    <div className="conversa" aria-hidden>
      <span className="balao balao-1 camadas">Quanto custa?</span>
      <span className="balao balao-2 camadas">Tem horário?</span>
      <span className="balao balao-3 camadas">Quero!</span>
      <span className="balao balao-4 camadas">
        <Icone nome="certo" />
        Novo cliente
      </span>
    </div>
  )
}
