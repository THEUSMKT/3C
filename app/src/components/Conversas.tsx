import { useEffect, useRef } from 'react'
import { limitar, useMenosMovimento } from '../movimento'
import { criarParede } from '../parede'
import type { Cena, Figura } from '../parede'

// Conversas ilustrativas: sem nomes, sem empresas e sem depoimentos.
// c = cliente, e = empresa, f = fechamento (cartão da empresa com o resultado)
type Fala = ['c' | 'e' | 'f', string]
const CONVERSAS: Fala[][] = [
  [
    ['c', 'Oi! Vi vocês no Instagram.'],
    ['e', 'Olá! Como posso ajudar?'],
    ['c', 'Tem horário para hoje?'],
    ['e', 'Tenho às 15h ou às 17h.'],
    ['c', 'Às 15h, por favor.'],
    ['f', 'Horário confirmado'],
  ],
  [
    ['c', 'Boa tarde! Achei o site de vocês.'],
    ['e', 'Boa tarde! O que você procura?'],
    ['c', 'Queria um orçamento.'],
    ['e', 'Claro! Já envio por aqui.'],
    ['c', 'Gostei. Vamos fechar!'],
    ['f', 'Orçamento aprovado'],
  ],
  [
    ['c', 'Vocês entregam no meu bairro?'],
    ['e', 'Entregamos, sim!'],
    ['c', 'Então quero pedir.'],
    ['e', 'Me passa o endereço?'],
    ['c', 'Já mandei a localização.'],
    ['f', 'Pedido confirmado'],
  ],
  [
    ['c', 'Oi! Ainda está disponível?'],
    ['e', 'Está, sim! Quer conhecer?'],
    ['c', 'Quero! Pode ser na quinta?'],
    ['e', 'Quinta às 10h, combinado?'],
    ['c', 'Combinado!'],
    ['f', 'Visita agendada'],
  ],
]

// Medidas em larguras de painel
const ALTO = 1.5
const VAO = 0.07
const TOPO = 0.185
const BASE = 0.2
const LADO = 0.045
const ENTRE = 0.032
const FOLGA = 0.012 // borda transparente de cada figura: contorno liso mesmo inclinado
const LETRA = 0.056
/** segundos entre uma mensagem e outra; a empresa "digita" antes de responder */
const RITMO = 1.7
const DIGITA = 1
const DERIVA = 0.03

const FRAGMENTO = `precision mediump float;uniform sampler2D t;uniform vec2 corte;uniform float opac;varying vec2 uv;varying float py;
void main(){float a=smoothstep(corte.x-.004,corte.x+.03,py)*step(py,corte.y)*opac;gl_FragColor=texture2D(t,uv)*a;}`

type Sprite = Figura & { lado: 'c' | 'e' | 'f' }
type Pecas = { painel: Figura; digitando: Figura; falas: Sprite[] }

const fonte = (px: number, peso = 500) => `${peso} ${px}px Sora, system-ui, sans-serif`

/** Desenha painel e balões uma vez, já no tamanho em que aparecem na tela. */
function desenharPecas(P: number): Pecas {
  const nova = (l: number, a: number, pinta: (g: CanvasRenderingContext2D, x: number, y: number, l: number, a: number) => void): Figura => {
    const im = document.createElement('canvas')
    im.width = Math.ceil((l + 2 * FOLGA) * P)
    im.height = Math.ceil((a + 2 * FOLGA) * P)
    const g = im.getContext('2d')!
    pinta(g, FOLGA * P, FOLGA * P, l * P, a * P)
    return { im, tex: null, larg: im.width / P, alt: im.height / P }
  }
  const caixa = (g: CanvasRenderingContext2D, x: number, y: number, l: number, a: number, r: number | number[], cor: string) => {
    g.fillStyle = cor
    g.beginPath()
    if (g.roundRect) g.roundRect(x, y, l, a, r)
    else g.rect(x, y, l, a)
    g.fill()
  }
  const vistos = (g: CanvasRenderingContext2D, x: number, y: number, u: number) => {
    g.strokeStyle = '#7cc4ff'
    g.lineWidth = u * 0.13
    g.lineCap = g.lineJoin = 'round'
    for (const dx of [0, u * 0.42]) {
      g.beginPath()
      g.moveTo(x + dx, y)
      g.lineTo(x + dx + u * 0.27, y + u * 0.27)
      g.lineTo(x + dx + u * 0.8, y - u * 0.36)
      g.stroke()
    }
  }
  const painel = nova(1, ALTO, (g, x, y, l, a) => {
    const r = 0.055 * P
    caixa(g, x, y, l, a, r, '#0a1530')
    caixa(g, x, y, l, TOPO * P, [r, r, 0, 0], '#172b4a')
    // cabeçalho: um contato qualquer, sem nome
    const cy = y + (TOPO / 2) * P
    const cx = x + 0.11 * P
    g.fillStyle = '#274263'
    g.beginPath()
    g.arc(cx, cy, 0.055 * P, 0, 7)
    g.fill()
    g.save()
    g.clip()
    g.fillStyle = '#9db7d6'
    g.beginPath()
    g.arc(cx, cy - 0.013 * P, 0.02 * P, 0, 7)
    g.ellipse(cx, cy + 0.052 * P, 0.037 * P, 0.037 * P, 0, 0, 7)
    g.fill()
    g.restore()
    g.textBaseline = 'middle'
    g.fillStyle = '#fff'
    g.font = fonte(0.052 * P, 600)
    g.fillText('Novo contato', x + 0.2 * P, cy - 0.026 * P)
    g.fillStyle = '#4fd39a'
    g.font = fonte(0.036 * P)
    g.fillText('online', x + 0.2 * P, cy + 0.036 * P)
    // campo de escrever
    const by = y + a - (BASE - 0.045) * P
    caixa(g, x + LADO * P, by, l - (2 * LADO + 0.135) * P, 0.112 * P, 0.056 * P, '#13233c')
    g.fillStyle = '#7f93b4'
    g.font = fonte(0.044 * P)
    g.fillText('Mensagem', x + (LADO + 0.055) * P, by + 0.057 * P)
    const ex = x + l - (LADO + 0.056) * P
    const ey = by + 0.056 * P
    g.fillStyle = '#128c62'
    g.beginPath()
    g.arc(ex, ey, 0.056 * P, 0, 7)
    g.fill()
    g.fillStyle = '#fff'
    g.beginPath()
    for (const [i, [px, py]] of [[-0.02, -0.024], [0.029, 0], [-0.02, 0.024], [-0.011, 0]].entries()) g[i ? 'lineTo' : 'moveTo'](ex + px * P, ey + py * P)
    g.fill()
  })
  const alturaLinha = LETRA * 1.36
  const regua = document.createElement('canvas').getContext('2d')!
  let minuto = 0
  const falas = CONVERSAS.flat().map(([quem, texto]): Sprite => {
    const [mx, my] = [0.05, 0.036]
    regua.font = fonte(LETRA * P, quem === 'f' ? 600 : 500)
    const linhas: string[] = ['']
    for (const w of texto.split(' ')) {
      const t = linhas[linhas.length - 1]
      if (t && regua.measureText(`${t} ${w}`).width > 0.6 * P) linhas.push(w)
      else linhas[linhas.length - 1] = t ? `${t} ${w}` : w
    }
    const lt = Math.max(...linhas.map((t) => regua.measureText(t).width)) / P
    const hora = `10:${String(12 + (minuto++ % 40)).padStart(2, '0')}`
    const icone = quem === 'f' ? 0.13 : 0
    const l = Math.max(lt + icone + 2 * mx, 0.34)
    const a = linhas.length * alturaLinha + 2 * my + 0.05
    const f = nova(l, a, (g, x, y, lp, ap) => {
      const r = 0.042 * P
      const reto = 0.012 * P
      caixa(g, x, y, lp, ap, quem === 'c' ? [reto, r, r, r] : [r, reto, r, r], quem === 'c' ? '#25395f' : '#0f7a57')
      if (quem === 'f') {
        const [ix, iy] = [x + (mx + 0.045) * P, y + ap / 2]
        g.fillStyle = '#fc5f00'
        g.beginPath()
        g.arc(ix, iy, 0.048 * P, 0, 7)
        g.fill()
        g.strokeStyle = '#020418'
        g.lineWidth = 0.013 * P
        g.lineCap = g.lineJoin = 'round'
        g.beginPath()
        g.moveTo(ix - 0.02 * P, iy + 0.002 * P)
        g.lineTo(ix - 0.005 * P, iy + 0.017 * P)
        g.lineTo(ix + 0.022 * P, iy - 0.016 * P)
        g.stroke()
      }
      g.textBaseline = 'middle'
      g.fillStyle = '#fff'
      g.font = fonte(LETRA * P, quem === 'f' ? 600 : 500)
      linhas.forEach((t, i) => g.fillText(t, x + (mx + icone) * P, y + (my + alturaLinha * (i + 0.5)) * P))
      g.font = fonte(0.032 * P)
      g.fillStyle = 'rgba(255,255,255,.62)'
      g.textAlign = 'right'
      const hy = y + ap - 0.04 * P
      g.fillText(hora, x + lp - (quem === 'c' ? 0.04 : 0.1) * P, hy)
      if (quem !== 'c') vistos(g, x + lp - 0.085 * P, hy, 0.04 * P)
    })
    return { ...f, lado: quem }
  })
  const digitando = nova(0.2, 0.1, (g, x, y, l, a) => {
    caixa(g, x, y, l, a, 0.042 * P, '#0f7a57')
    g.fillStyle = 'rgba(255,255,255,.85)'
    for (let i = 0; i < 3; i++) {
      g.beginPath()
      g.arc(x + l * (0.27 + 0.23 * i), y + a / 2, 0.0135 * P, 0, 7)
      g.fill()
    }
  })
  return { painel, digitando, falas }
}

const suave = (u: number) => 1 - Math.pow(1 - limitar(u), 3)

/** CONVERTER: conversas chegando sem parar, da primeira pergunta ao fechamento. */
export default function Conversas() {
  const ref = useRef<HTMLCanvasElement>(null)
  const parado = useMenosMovimento()

  useEffect(() => {
    if (!ref.current) return
    let pecas: Pecas | null = null

    const painel = (cena: Cena, p: Pecas, x: number, y: number, t: number) => {
      const { gl } = cena
      const corte = cena.uniforme('corte')
      const opac = cena.uniforme('opac')
      gl.uniform2f(corte, -99, 99)
      gl.uniform1f(opac, 1)
      cena.figura(p.painel, x - FOLGA, y - FOLGA, p.painel.larg, p.painel.alt)
      const teto = y + TOPO
      gl.uniform2f(corte, teto, y + ALTO)
      const N = p.falas.length
      const coloca = (f: Figura, direita: boolean, fundo: number, entrada: number) => {
        const e = 0.86 + 0.14 * entrada
        const l = f.larg * e
        gl.uniform1f(opac, limitar(entrada * 1.6))
        cena.figura(f, direita ? x + 1 - LADO + FOLGA - l : x + LADO - FOLGA, fundo + FOLGA - f.alt * e, l, f.alt * e)
      }
      let fundo = y + ALTO - BASE
      const n = Math.floor(t / RITMO) // última mensagem que já chegou
      const dentro = t - n * RITMO
      const proxima = p.falas[(((n + 1) % N) + N) % N]
      if (proxima.lado !== 'c') {
        const e = suave((dentro - (RITMO - DIGITA)) / 0.3)
        if (e > 0) {
          coloca(p.digitando, true, fundo, e)
          fundo -= (p.digitando.alt - 2 * FOLGA + ENTRE) * e
        }
      }
      for (let k = n; fundo > teto; k--) {
        const f = p.falas[((k % N) + N) % N]
        const e = k === n ? suave(dentro / 0.4) : 1
        // os três pontos dão lugar à mensagem no mesmo espaço
        const antes = k === n && f.lado !== 'c' ? (p.digitando.alt - 2 * FOLGA + ENTRE) * (1 - e) : 0
        coloca(f, f.lado !== 'c', fundo, k === n ? Math.max(e, 0.01) : 1)
        fundo -= (f.alt - 2 * FOLGA + ENTRE) * e + antes
      }
    }

    return criarParede(ref.current, {
      fragmento: FRAGMENTO,
      parado,
      refaz: true,
      inicio: 9.4,
      impulso: 0.35,
      coluna: (W, H, d) => (W > H ? limitar(W * 0.235, 270 * d, 620 * d) : Math.min(W * 0.6, 400 * d)),
      figuras: async (P) => {
        // letras prontas antes de desenhar os balões
        await Promise.all([document.fonts?.load('500 20px Sora', 'ação'), document.fonts?.load('600 20px Sora', 'ação')]).catch(() => {})
        pecas = desenharPecas(Math.min(P, 1100))
        return [pecas.painel, pecas.digitando, ...pecas.falas]
      },
      desenhar: (cena, tempo) => {
        if (!pecas) return
        const passoX = 1 + VAO
        const passoY = ALTO + VAO
        const colunas = Math.ceil(cena.alcance / passoX) + 1
        for (let i = -colunas; i <= colunas; i++) {
          const par = ((i % 2) + 2) % 2
          const desvio = (par ? -1 : 1) * tempo * DERIVA + par * passoY * 0.5 - 0.45
          const primeiro = Math.floor((-cena.alcance - desvio) / passoY)
          for (let k = primeiro; k * passoY + desvio < cena.alcance; k++) {
            // cada painel está em outro ponto da conversa
            const fase = (((i * 7 + k * 11) % 24) + 24) % 24
            painel(cena, pecas, i * passoX - 0.5, k * passoY + desvio, tempo + fase * RITMO + (((i * 5 + k * 3) % 7) + 7) * 0.23 + 60)
          }
        }
      },
    })
  }, [parado])

  return (
    <div className="parede" aria-hidden>
      <canvas ref={ref} />
    </div>
  )
}
