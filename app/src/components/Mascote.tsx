import { useEffect, useRef } from 'react'
import type { CSSProperties, ReactNode, RefObject } from 'react'
import { CLIPES } from '../clipes'
import type { Clipe, NomeClipe, Tamanho } from '../clipes'
import { useMenosMovimento } from '../movimento'
import { criarPintor, prefereAv1 } from '../video'
import type { Pintor } from '../video'

type Props = {
  clipe: NomeClipe
  alt: string
  className?: string
  style?: CSSProperties
  prioridade?: boolean
  /** largura do mascote na tela, para o navegador escolher a imagem parada (atributo sizes) */
  larguras: string
  /** cena desenhada atrás do mascote, na mesma caixa quadrada */
  atras?: ReactNode
  /** recebe o instante da coreografia (segundos) a cada quadro */
  aoTempo?: (t: number) => void
  /** outro elemento cujas animações CSS seguem o relógio do mascote */
  seguidor?: RefObject<HTMLElement | null>
}

const TAMANHOS: Tamanho[] = ['p', 'm', 'g']

/** Arquivo que cobre os pixels físicos da tela. Folga de 10% (20% nas telas de celular, bem mais densas) não se percebe. */
function tamanhoIdeal(c: Clipe, lado: number): Tamanho {
  const rede = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  if (rede?.saveData || /2g|3g/.test(rede?.effectiveType ?? '')) return 'p'
  const dpr = devicePixelRatio || 1
  const folga = dpr >= 2.5 ? 1.2 : 1.1
  return TAMANHOS.find((t) => c.base[t] * folga >= lado * dpr) ?? 'g'
}

/** Mascote animado com fundo transparente. Sem autoplay ou com "reduzir movimento", fica a imagem parada. */
export default function Mascote({ clipe, alt, className = '', style, prioridade = false, larguras, atras, aoTempo, seguidor }: Props) {
  const caixa = useRef<HTMLDivElement>(null)
  const palco = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const imagem = useRef<HTMLImageElement>(null)
  const tempo = useRef(aoTempo)
  tempo.current = aoTempo
  const parado = useMenosMovimento()
  const dados: Clipe = CLIPES[clipe]
  const [x, y, l, a] = dados.recorte

  // O canvas tem um pixel para cada pixel físico da tela e fica alinhado a eles: é isso que dá a nitidez.
  useEffect(() => {
    const p = palco.current
    const c = canvas.current
    if (!p || !c || parado) return
    const medir = () => {
      const d = devicePixelRatio || 1
      const r = p.getBoundingClientRect()
      const w = Math.round(r.width * d)
      const h = Math.round(r.height * d)
      if (!w || !h) return
      if (c.width !== w || c.height !== h) {
        c.width = w
        c.height = h
        c.dataset.redesenhar = ''
      }
      const topo = r.top + scrollY
      c.style.width = `${w / d}px`
      c.style.height = `${h / d}px`
      c.style.left = `${Math.round(r.left * d) / d - r.left}px`
      c.style.top = `${Math.round(topo * d) / d - topo}px`
    }
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(p)
    addEventListener('resize', medir)
    return () => {
      ro.disconnect()
      removeEventListener('resize', medir)
    }
  }, [parado])

  useEffect(() => {
    const v = video.current
    const c = canvas.current
    const img = imagem.current
    const cx = caixa.current
    if (parado || !v || !c || !img || !cx) return
    let pintar: Pintor | null = null
    let visivel = false
    let quadro = 0
    let ultimo = -1
    let liberado = false // o navegador já deixou tocar uma vez
    let tentativa = 0
    let vivo = true
    let animacoes: Animation[] = []
    let proximaLista = 0
    let exato = -1 // instante exato do quadro na tela, quando o navegador informa
    let exatoEm = 0

    // Painel já coberto pelo seguinte: não gasta bateria tocando escondido
    const seguinte = c.closest('.painel')?.nextElementSibling
    const coberto = () => !!seguinte && seguinte.getBoundingClientRect().top < innerHeight * 0.06

    // As animações CSS da cena (nomes "c-...") andam no mesmo relógio do vídeo
    const sincronizar = (t: number) => {
      const agora = performance.now()
      if (agora > proximaLista) {
        proximaLista = agora + 1500
        const raizes = [cx, seguidor?.current].filter((r): r is HTMLElement => !!r)
        animacoes = raizes.flatMap((r) => r.getAnimations?.({ subtree: true }) ?? []).filter((an) => (an as CSSAnimation).animationName?.startsWith('c-'))
      }
      const D = dados.dur * 1000
      for (const an of animacoes) {
        const atual = Number(an.currentTime ?? 0)
        const falta = (((t * 1000 - atual) % D) + D) % D
        if (Math.min(falta, D - falta) > 90) an.currentTime = t * 1000 + D * 2
      }
    }

    const ciclo = () => {
      quadro = 0
      if (!visivel) return
      if (coberto()) {
        if (!v.paused) v.pause()
      } else if (v.paused && (liberado || performance.now() - tentativa > 1500)) tocar()
      const agora = v.currentTime
      const instante = exato >= 0 && performance.now() - exatoEm < 400 ? exato : agora
      const n = Math.round(instante * 30)
      if (v.readyState >= 2 && (n !== ultimo || c.dataset.redesenhar !== undefined)) {
        ultimo = n
        delete c.dataset.redesenhar
        const ok = pintar?.(v) ?? false
        c.style.opacity = ok ? '1' : '0'
        img.style.opacity = ok ? '0' : '1'
        if (ok) {
          const t = (instante + dados.ini) % dados.dur
          sincronizar(t)
          tempo.current?.(t)
        }
      }
      quadro = requestAnimationFrame(ciclo)
    }
    const tocar = () => {
      if (!visivel || !v.src) return
      tentativa = performance.now()
      v.play().then(
        () => {
          liberado = true
          delete cx.dataset.bloqueado
        },
        (e: DOMException) => {
          liberado = false
          // modo de pouca energia: a imagem ganha um balanço leve e o vídeo tenta de novo sozinho e a cada toque
          if (e?.name === 'NotAllowedError') cx.dataset.bloqueado = ''
        },
      )
    }
    const anotar = (_: number, m: VideoFrameCallbackMetadata) => {
      exato = m.mediaTime
      exatoEm = performance.now()
      if (vivo) v.requestVideoFrameCallback(anotar)
    }
    if ('requestVideoFrameCallback' in v) v.requestVideoFrameCallback(anotar)
    let fontes: string[] = []
    const carregar = async () => {
      if (v.src || fontes.length) return
      const base = `./mascote/${clipe}-${dados.base[tamanhoIdeal(dados, cx.getBoundingClientRect().width)]}`
      fontes = [`${base}.mp4`]
      if (await prefereAv1()) fontes.unshift(`${base}.av1.mp4`)
      if (!vivo) return
      pintar = criarPintor(c)
      v.src = fontes.shift()!
      tocar()
    }
    const falhou = () => {
      const f = fontes.shift()
      if (f) {
        v.src = f
        tocar()
      }
    }
    const perto = new IntersectionObserver(([e]) => e.isIntersecting && carregar(), { rootMargin: '80% 0px' })
    const naTela = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting
      cx.dataset.naTela = visivel ? '1' : '0'
      if (visivel) {
        tocar()
        if (!quadro) quadro = requestAnimationFrame(ciclo)
      } else v.pause()
    })
    // o aparelho pode descartar a memória de vídeo (troca de aplicativo): fica a imagem e o desenho volta em seguida
    const perdeu = (e: Event) => e.preventDefault()
    const voltou = () => {
      pintar = criarPintor(c)
      c.dataset.redesenhar = ''
    }
    c.addEventListener('webglcontextlost', perdeu)
    c.addEventListener('webglcontextrestored', voltou)
    perto.observe(cx)
    naTela.observe(cx)
    v.addEventListener('canplay', tocar)
    v.addEventListener('error', falhou)
    const noToque = () => v.paused && tocar()
    addEventListener('touchend', noToque, { passive: true })
    addEventListener('click', noToque)
    return () => {
      vivo = false
      c.removeEventListener('webglcontextlost', perdeu)
      c.removeEventListener('webglcontextrestored', voltou)
      perto.disconnect()
      naTela.disconnect()
      cancelAnimationFrame(quadro)
      v.removeEventListener('canplay', tocar)
      v.removeEventListener('error', falhou)
      removeEventListener('touchend', noToque)
      removeEventListener('click', noToque)
      v.removeAttribute('src')
    }
  }, [clipe, dados, parado, seguidor])

  const pct = (n: number) => `${(n * 100).toFixed(3)}%`
  return (
    <div ref={caixa} className={`mascote pointer-events-none aspect-square ${className}`} style={style}>
      {atras}
      <div ref={palco} className="palco absolute" style={{ left: pct(x), top: pct(y), width: pct(l), height: pct(a) }}>
        <img
          ref={imagem}
          src={`./mascote/${clipe}-${dados.base.m}.webp`}
          srcSet={TAMANHOS.map((t) => `./mascote/${clipe}-${dados.base[t]}.webp ${Math.round(dados.base[t] * l)}w`).join(', ')}
          sizes={larguras}
          alt={alt}
          loading={prioridade ? 'eager' : 'lazy'}
          fetchPriority={prioridade ? 'high' : 'auto'}
          decoding={prioridade ? 'sync' : 'async'}
          className="absolute inset-0 h-full w-full"
        />
        <canvas ref={canvas} aria-hidden className="absolute opacity-0" />
      </div>
      {/* Fica na área visível (peito do mascote): o iPhone só toca sozinho o vídeo que considera à mostra */}
      <video ref={video} aria-hidden muted loop playsInline preload="auto" tabIndex={-1} className="absolute top-[38%] left-1/2 h-px w-px opacity-0" />
    </div>
  )
}
