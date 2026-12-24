import { useEffect, useRef } from 'react'
import { limitar, useMenosMovimento } from '../movimento'
import { CENTRO, FITAS, JANELA, TRESC } from '../simbolo'

const PASSOS = ['Conectar', 'Criar', 'Converter']
const RAD = Math.PI / 180
const ESCALA = 0.92 // tamanho do símbolo dentro do palco de 1000 unidades
const ANEL = 425
const suave = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2)
const mola = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(2, -9 * u) * Math.cos(u * 9.4))
/** trechos do anel de progresso, um para cada passo */
const ARCOS = [
  [-139, -16],
  [-8, 96],
  [104, 213],
]
const LACO = 6
const INICIO_LACO = 5

function tela(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.ceil(w))
  c.height = Math.max(1, Math.ceil(h))
  return c
}

/** ponto de luz redondo, reaproveitado em todos os brilhos */
function luz(cor: string, miolo: string) {
  const c = tela(128, 128)
  const g = c.getContext('2d')!
  const d = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  d.addColorStop(0, miolo)
  d.addColorStop(0.18, cor + 'cc')
  d.addColorStop(0.5, cor + '38')
  d.addColorStop(1, cor + '00')
  g.fillStyle = d
  g.fillRect(0, 0, 128, 128)
  return c
}

/**
 * Animação da marca feita em código. Um sinal de luz dá a volta e deixa pronta uma fita por passo
 * (conectar, criar, converter); quando o ciclo fecha, nasce o 3C. Depois a luz continua circulando.
 * As fitas e as letras são o desenho oficial, recortado em vetor.
 */
export default function Simbolo({ aoPasso }: { aoPasso?: (passo: number) => void }) {
  const palco = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const avisar = useRef(aoPasso)
  avisar.current = aoPasso
  const parado = useMenosMovimento()

  useEffect(() => {
    const p = palco.current
    const c = canvas.current
    const g = c?.getContext('2d')
    if (!p || !c || !g) return
    const rotulos = [...p.querySelectorAll<HTMLElement>('[data-rotulo]')]
    const cores = new Image()
    const LARANJA = luz('#ff6a00', '#ffe9d2')
    const AZUL = luz('#2f7bff', '#dcecff')
    const caminhos = FITAS.map((f) => new Path2D(f.contorno))
    let fitas: HTMLCanvasElement[] = []
    let letras: HTMLCanvasElement | null = null
    let k = 0 // pixels por unidade do palco
    let T = parado ? 4.6 : 0
    let antes = 0
    let quadro = 0
    let visivel = false
    let comecou = parado
    let giro = 0
    let vel = 0
    let rolagem = scrollY
    let passoAtual = -2

    const [jx, jy, jw, jh] = JANELA
    const [cx, cy] = CENTRO

    // Recorta o arquivo oficial pelos contornos, já no tamanho exato da tela
    const recortar = () => {
      const e = ESCALA * k
      const recorte = (contorno: string) => {
        const s = tela(jw * e, jh * e)
        const q = s.getContext('2d')!
        q.imageSmoothingQuality = 'high'
        q.scale(e, e)
        q.translate(-jx, -jy)
        q.drawImage(cores, jx, jy, jw, jh)
        q.globalCompositeOperation = 'destination-in'
        q.fill(new Path2D(contorno))
        return s
      }
      fitas = FITAS.map((f) => recorte(f.contorno))
      letras = recorte(TRESC)
      // o aparelho pode descartar a memória de vídeo (troca de aplicativo): recorta de novo
      for (const s of [...fitas, letras]) s.addEventListener('contextrestored', refazer, { once: true })
    }
    const refazer = () => {
      if (!k || document.hidden) return
      recortar()
      desenhar()
    }
    const medir = () => {
      const lado = Math.min(1500, Math.round(p.clientWidth * (devicePixelRatio || 1)))
      if (!lado || !cores.naturalWidth || c.width === lado) return
      c.width = c.height = lado
      k = lado / 1000
      recortar()
      desenhar()
    }

    const cometa = (i: number, u: number, forca: number) => {
      if (u <= 0 || u >= 1 || forca <= 0) return
      const f = FITAS[i]
      const n = f.raio.length - 1
      const vida = Math.min(1, Math.sin(Math.PI * u) * 2.2) * forca
      g.save()
      g.globalCompositeOperation = 'lighter'
      for (let j = 13; j >= 0; j--) {
        const v = u - j * 0.017
        if (v < 0) continue
        const an = (f.ini + (f.fim - f.ini) * v) * RAD
        const q = Math.min(n - 1, Math.floor(v * n))
        const r = f.raio[q] + (f.raio[q + 1] - f.raio[q]) * (v * n - q)
        const m = f.meia[q] + (f.meia[q + 1] - f.meia[q]) * (v * n - q)
        const lado = (m * 1.5 + 26) * (1 - j / 22) * (j ? 1 : 1.35)
        g.globalAlpha = vida * Math.pow(1 - j / 14, 1.7) * (j ? 0.34 : 1)
        g.drawImage(v < 0.52 ? LARANJA : AZUL, cx + Math.cos(an) * r - lado, cy + Math.sin(an) * r - lado, lado * 2, lado * 2)
      }
      g.restore()
    }

    const desenhar = () => {
      if (!letras) return
      const L = c.width
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, L, L)
      // montagem: uma fita por passo
      const feito = FITAS.map((_, i) => limitar((T - 0.2 - i * 1.02) / 1.02))
      const laco = T > INICIO_LACO ? (T - INICIO_LACO) % LACO : -1
      const volta = FITAS.map((_, i) => (laco < 0 ? 0 : limitar((laco - 0.4 - i * 0.92) / 1.05)))
      const nasce = limitar((T - 3.25) / 0.9)
      const eco = T < INICIO_LACO ? limitar((T - 3.25) / 1.1) : limitar((laco - 3.35) / 1.1)

      // anel de progresso: três trechos, um por passo
      g.setTransform(k, 0, 0, k, L / 2, L / 2)
      g.lineCap = 'round'
      ARCOS.forEach(([a, b], i) => {
        g.lineWidth = 3
        g.strokeStyle = 'rgba(120,160,255,.26)'
        g.beginPath()
        g.arc(0, 0, ANEL, a * RAD, b * RAD)
        g.stroke()
        const u = suave(feito[i])
        if (u > 0) {
          const d = g.createLinearGradient(Math.cos(a * RAD) * ANEL, Math.sin(a * RAD) * ANEL, Math.cos(b * RAD) * ANEL, Math.sin(b * RAD) * ANEL)
          d.addColorStop(0, '#ff7a1a')
          d.addColorStop(1, '#3f8bff')
          g.strokeStyle = d
          g.lineWidth = 5
          g.beginPath()
          g.arc(0, 0, ANEL, a * RAD, (a + (b - a) * u) * RAD)
          g.stroke()
        }
      })
      // marcas do mostrador: acendem quando o sinal passa
      const guia = feito.findIndex((u) => u > 0 && u < 1)
      const ativo = guia >= 0 ? guia : volta.findIndex((u) => u > 0 && u < 1)
      const angulo = ativo >= 0 ? FITAS[ativo].ini + (FITAS[ativo].fim - FITAS[ativo].ini) * suave(guia >= 0 ? feito[ativo] : volta[ativo]) : null
      g.lineWidth = 2.4
      for (let n = 0; n < 72; n++) {
        const an = n * 5
        let brilho = 0.16
        if (angulo !== null) {
          const atras = (((angulo - an) % 360) + 360) % 360
          brilho += Math.exp(-atras / 20) * 0.84
        }
        if (eco > 0 && eco < 1) brilho = Math.max(brilho, (1 - eco) * 0.9)
        const ca = Math.cos(an * RAD)
        const sa = Math.sin(an * RAD)
        const alto = n % 6 ? 9 : 16
        g.strokeStyle = `rgba(190,212,255,${brilho.toFixed(3)})`
        g.beginPath()
        g.moveTo(ca * (ANEL - 20), sa * (ANEL - 20))
        g.lineTo(ca * (ANEL - 20 - alto), sa * (ANEL - 20 - alto))
        g.stroke()
      }

      // daqui em diante, coordenadas do arquivo oficial, girando com a rolagem
      const noArquivo = (rot: number, esc = 1) => {
        const e = ESCALA * k * esc
        const co = Math.cos(rot) * e
        const se = Math.sin(rot) * e
        g.setTransform(co, se, -se, co, L / 2 - co * cx + se * cy, L / 2 - se * cx - co * cy)
      }
      noArquivo(giro * RAD)
      FITAS.forEach((f, i) => {
        const u = suave(feito[i])
        const forca = Math.min(1, u * 1.4) * (0.5 + 0.35 * Math.sin(Math.PI * volta[i]))
        g.save()
        g.globalCompositeOperation = 'lighter'
        for (const [v, cor] of [[0.24, LARANJA], [0.76, AZUL]] as const) {
          const an = (f.ini + (f.fim - f.ini) * v) * RAD
          const r = f.raio[Math.round(v * (f.raio.length - 1))]
          g.globalAlpha = limitar((u - v + 0.25) * 4) * forca * 0.5
          g.drawImage(cor, cx + Math.cos(an) * r - 190, cy + Math.sin(an) * r - 190, 380, 380)
        }
        g.restore()
        // traço técnico da fita que ainda vai nascer
        if (u < 1) {
          g.save()
          g.globalAlpha = 0.5 * (1 - u)
          g.strokeStyle = '#7ea6ff'
          g.lineWidth = 1.6
          g.setLineDash([7, 8])
          g.stroke(caminhos[i])
          g.restore()
        }
        if (u > 0) {
          const assenta = 1 + 0.05 * Math.exp(-limitar((T - 1.22 - i * 1.02) / 1.2) * 7) * (u >= 1 ? 1 : 0)
          g.save()
          if (u < 1) {
            g.beginPath()
            g.moveTo(cx, cy)
            g.arc(cx, cy, 560, (f.ini - 14) * RAD, (f.ini + (f.fim - f.ini) * u + (u > 0.97 ? 12 : 0)) * RAD)
            g.closePath()
            g.clip()
          }
          if (assenta > 1.0005) {
            g.translate(cx, cy)
            g.scale(assenta, assenta)
            g.translate(-cx, -cy)
          }
          g.drawImage(fitas[i], jx, jy, fitas[i].width / (ESCALA * k), fitas[i].height / (ESCALA * k))
          g.restore()
        }
        cometa(i, suave(feito[i]), 1)
        cometa(i, suave(volta[i]), 0.85)
      })

      // o ciclo fecha: onda de aviso e o 3C
      if (eco > 0 && eco < 1) {
        noArquivo(0)
        g.strokeStyle = `rgba(255,255,255,${((1 - eco) * 0.7).toFixed(3)})`
        g.lineWidth = 7 * (1 - eco) + 1
        g.beginPath()
        g.arc(cx, cy, 190 + 235 * (1 - Math.pow(1 - eco, 3)), 0, 7)
        g.stroke()
      }
      if (nasce > 0) {
        const pulso = laco < 0 ? 0 : Math.sin(Math.PI * limitar((laco - 3.3) / 0.5)) * 0.045
        noArquivo(0, 0.55 + 0.45 * mola(nasce) + pulso)
        g.globalAlpha = Math.min(1, nasce * 5)
        g.drawImage(letras, jx, jy, letras.width / (ESCALA * k), letras.height / (ESCALA * k))
        g.globalAlpha = 1
      }

      const prontos = feito.filter((u) => u >= 1).length
      const passo = ativo >= 0 ? ativo : prontos === 3 ? 3 : -1
      if (passo !== passoAtual) {
        passoAtual = passo
        rotulos.forEach((r, i) => {
          r.dataset.ligado = i < prontos || i === ativo ? '1' : '0'
          r.dataset.agora = i === ativo ? '1' : '0'
        })
        avisar.current?.(passo)
      }
    }

    const ciclo = (agora: number) => {
      quadro = 0
      if (!visivel) return
      if (agora - antes < 13) {
        quadro = requestAnimationFrame(ciclo) // telas de 120 Hz: 60 quadros bastam
        return
      }
      const dt = Math.min(0.05, (agora - antes) / 1000 || 0)
      antes = agora
      if (comecou) T += dt
      // as fitas giram com a rolagem, como uma roda, e voltam sozinhas para a posição oficial
      const d = scrollY - rolagem
      rolagem = scrollY
      vel += limitar(d, -90, 90) * 1.5
      vel += (-giro * 46 - vel * 8.5) * dt
      giro += vel * dt
      if (Math.abs(giro) < 0.02 && Math.abs(vel) < 0.05) giro = vel = 0
      desenhar()
      quadro = requestAnimationFrame(ciclo)
    }
    const naTela = new IntersectionObserver(
      ([e]) => {
        visivel = e.isIntersecting && !parado
        if (e.intersectionRatio > 0.45) comecou = true
        if (visivel && !quadro) {
          refazer()
          antes = performance.now()
          rolagem = scrollY
          quadro = requestAnimationFrame(ciclo)
        }
      },
      { threshold: [0, 0.46] },
    )
    cores.onload = () => {
      medir()
      naTela.observe(p)
    }
    cores.src = './marca/simbolo-cores.webp'
    const ro = new ResizeObserver(medir)
    ro.observe(p)
    document.addEventListener('visibilitychange', refazer)
    c.addEventListener('contextrestored', refazer)
    return () => {
      document.removeEventListener('visibilitychange', refazer)
      c.removeEventListener('contextrestored', refazer)
      ro.disconnect()
      naTela.disconnect()
      cancelAnimationFrame(quadro)
      cores.onload = null
    }
  }, [parado])

  return (
    <div ref={palco} className="simbolo" role="img" aria-label="Símbolo da 3C: três fitas, conectar, criar e converter, que se unem em volta do 3C">
      <canvas ref={canvas} aria-hidden />
      {PASSOS.map((p, i) => (
        <span key={p} data-rotulo={i} aria-hidden className="titulo">
          {p}
        </span>
      ))}
    </div>
  )
}
