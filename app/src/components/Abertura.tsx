import { useEffect, useRef, useState } from 'react'
import { CLIPES } from '../clipes'
import { useMenosMovimento } from '../movimento'
import { criarPintor, prefereAv1 } from '../video'
import Icone from './Icones'
import { tamanhoIdeal } from './Mascote'

/** Coreografia: posição do corpo (em unidades da cena) em cada quadro da entrada. Gerado por mascote-render (posX em loops.js). */
const POSICAO = [
  -7.4, -7.4, -7.145, -6.676, -6.261, -5.897, -5.579, -5.305, -5.071, -4.875, -4.713, -4.582, -4.478, -4.398, -4.34, -4.299, -4.273, -4.258, -4.252,
  -4.25, -4.25, -4.25, -4.25, -4.25, -4.25, -4.25, -4.25, -4.25, -4.25, -4.25, -4.25, -4.25, -4.25, -4.25, -4.25, -4.25, -4.25, -4.25,
  -4.25, -4.25, -4.25, -4.25, -4.25, -4.223, -4.149, -4.063, -3.968, -3.863, -3.75, -3.629, -3.501, -3.366, -3.226, -3.08, -2.93, -2.777, -2.621,
  -2.462, -2.302, -2.141, -1.98, -1.82, -1.661, -1.504, -1.35, -1.199, -1.053, -0.912, -0.776, -0.646, -0.523, -0.409, -0.302, -0.205, -0.118, -0.041,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
]
/** a caixa quadrada da câmera mede 10,6 unidades */
const UNIDADES = 10.6
const QUADRO_CARTAO = 85 // o braço chega à posição de apontar
const ESPERA_MAXIMA = 3200 // rede lenta: depois disso, mostra direto o estado final
const CHAVE = '3c-entrada'

const jaViu = () => {
  try {
    return sessionStorage.getItem(CHAVE) === '1'
  } catch {
    return false
  }
}

/**
 * Abertura: o mascote espia pela esquerda, acena, entra andando e aponta para o cartão, que nasce na ponta do dedo.
 * O vídeo acompanha o corpo de perto (todos os pixels ficam nele) e a página desloca o desenho pela mesma trajetória da
 * cena: por isso os pés não deslizam. Toca uma vez por visita; depois fica o laço. Sem vídeo, WebGL ou movimento: estado final.
 */
export default function Abertura({ pausado, aoAbrir }: { pausado: boolean; aoAbrir: () => void }) {
  const caixa = useRef<HTMLDivElement>(null)
  const moldura = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const entrada = useRef<HTMLVideoElement>(null)
  const laco = useRef<HTMLVideoElement>(null)
  const parado = useMenosMovimento()
  const [direto] = useState(() => parado || jaViu())
  const [cartao, setCartao] = useState<'' | 'vivo' | 'pronto'>(direto ? 'pronto' : '')
  const [imagem, setImagem] = useState(direto)
  const pausa = useRef(pausado)
  pausa.current = pausado

  useEffect(() => {
    if (parado) return
    const cx = caixa.current!
    const m = moldura.current!
    const c = canvas.current!
    const ve = entrada.current!
    const vl = laco.current!
    const pintar = criarPintor(c)
    let pinta = pintar
    let fase: 'entrada' | 'laco' = direto ? 'laco' : 'entrada'
    let vivo = true
    let visivel = false
    let quadro = 0
    let ultimo = -1
    let refazer = false
    let tentativa = -1e9
    let comecou = false
    let unidade = 0
    const exato = new Map<HTMLVideoElement, [number, number]>()

    const medir = () => {
      const d = devicePixelRatio || 1
      const l = cx.offsetWidth
      unidade = l / UNIDADES
      const r = m.getBoundingClientRect()
      const w = Math.round(r.width * d)
      const h = Math.round(r.height * d)
      if (!w || !h) return
      if (c.width !== w || c.height !== h) {
        c.width = w
        c.height = h
        refazer = true
      }
      c.style.width = `${w / d}px`
      c.style.height = `${h / d}px`
      if (fase === 'laco') assentar()
    }
    /** parado no lugar: o desenho casa com os pixels da tela */
    const assentar = () => {
      m.style.transform = ''
      const d = devicePixelRatio || 1
      const r = m.getBoundingClientRect()
      const topo = r.top + scrollY
      m.style.transform = `translate(${Math.round(r.left * d) / d - r.left}px, ${Math.round(topo * d) / d - topo}px)`
    }
    const mostrarFinal = () => {
      if (fase === 'laco') return
      fase = 'laco'
      ve.pause()
      ve.removeAttribute('src')
      ultimo = -1
      setImagem(true)
      setCartao((v) => v || 'vivo')
      assentar()
      void carregar(vl, 'hero')
    }
    const base = (n: 'entrada' | 'hero') => `./mascote/${n}-${CLIPES[n].base[tamanhoIdeal(CLIPES[n], cx.offsetWidth)]}`
    const fontes = new Map<HTMLVideoElement, string[]>()
    const carregar = async (v: HTMLVideoElement, n: 'entrada' | 'hero') => {
      if (fontes.has(v)) return
      const f = [`${base(n)}.mp4`]
      fontes.set(v, f)
      if (await prefereAv1()) f.unshift(`${base(n)}.av1.mp4`)
      if (!vivo) return
      v.src = f.shift()!
      v.load()
      tocar()
    }
    const falhou = (ev: Event) => {
      const v = ev.currentTarget as HTMLVideoElement
      if (!v.getAttribute('src')) return
      const f = fontes.get(v)?.shift()
      if (f) {
        v.src = f
        tocar()
      } else if (v === ve) mostrarFinal()
    }
    const atual = () => (fase === 'entrada' ? ve : vl)
    const tocar = () => {
      const v = atual()
      if (!visivel || pausa.current || !v.getAttribute('src') || !v.paused || v.ended) return
      tentativa = performance.now()
      v.play().catch((e: DOMException) => {
        // modo de pouca energia: estado final com a imagem; o vídeo tenta de novo sozinho e a cada toque
        if (e?.name === 'NotAllowedError') mostrarFinal()
      })
    }
    const anotar = (v: HTMLVideoElement) => {
      if (!('requestVideoFrameCallback' in v)) return
      const f = (_: number, q: VideoFrameCallbackMetadata) => {
        exato.set(v, [q.mediaTime, performance.now()])
        if (vivo) v.requestVideoFrameCallback(f)
      }
      v.requestVideoFrameCallback(f)
    }
    const ciclo = () => {
      quadro = 0
      if (!visivel) return
      const v = atual()
      if (pausa.current) {
        if (!v.paused) v.pause()
      } else {
        if (v.paused && !v.ended && performance.now() - tentativa > 1500) tocar()
        const e = exato.get(v)
        const t = e && performance.now() - e[1] < 400 ? e[0] : v.currentTime
        const n = Math.round(t * 30)
        if (v.readyState >= 2 && (n !== ultimo || refazer)) {
          const ok = pinta?.(v) ?? false
          if (ok) {
            ultimo = n
            refazer = false
            if (fase === 'entrada') {
              comecou = true
              m.style.transform = `translate3d(${(POSICAO[Math.min(n, POSICAO.length - 1)] * unidade).toFixed(2)}px,0,0)`
              if (n > 76) cx.dataset.chegou = ''
              if (n >= QUADRO_CARTAO) setCartao((a) => a || 'vivo')
            }
            if (c.style.opacity !== '1') c.style.opacity = '1'
            setImagem(false)
          }
        }
        if (fase === 'entrada' && v.ended) {
          // o último quadro fica na tela até o laço, que começa na mesma pose, entregar o primeiro
          fase = 'laco'
          ultimo = -1
          assentar()
          setCartao((a) => a || 'vivo')
          tocar()
        }
      }
      quadro = requestAnimationFrame(ciclo)
    }
    const acordar = () => {
      tocar()
      if (visivel && !quadro) quadro = requestAnimationFrame(ciclo)
    }
    const emCena = () => {
      try {
        sessionStorage.setItem(CHAVE, '1')
      } catch {
        // navegação privada: a entrada toca de novo, sem problema
      }
      void carregar(vl, 'hero') // o laço só baixa depois que a entrada começou
    }
    const perdeu = (e: Event) => {
      e.preventDefault()
      c.style.opacity = '0'
      setImagem(true)
      if (fase === 'entrada') mostrarFinal()
    }
    const voltou = () => {
      pinta = criarPintor(c)
      refazer = true
    }
    medir()
    anotar(ve)
    anotar(vl)
    if (fase === 'laco') cx.dataset.chegou = ''
    if (!pintar) mostrarFinal()
    else void carregar(atual(), fase === 'entrada' ? 'entrada' : 'hero')
    const limite = setTimeout(() => !comecou && mostrarFinal(), ESPERA_MAXIMA)
    // garantia: o cartão aparece de qualquer jeito
    const garantia = setTimeout(() => setCartao((a) => a || 'vivo'), ESPERA_MAXIMA + 4300)
    const naTela = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting
      if (visivel) acordar()
      else atual().pause()
    })
    const ro = new ResizeObserver(medir)
    naTela.observe(cx)
    ro.observe(cx)
    ve.addEventListener('playing', emCena, { once: true })
    for (const v of [ve, vl]) {
      v.addEventListener('canplay', tocar)
      v.addEventListener('error', falhou)
    }
    c.addEventListener('webglcontextlost', perdeu)
    c.addEventListener('webglcontextrestored', voltou)
    addEventListener('touchend', tocar, { passive: true })
    addEventListener('click', tocar)
    return () => {
      vivo = false
      clearTimeout(limite)
      clearTimeout(garantia)
      cancelAnimationFrame(quadro)
      naTela.disconnect()
      ro.disconnect()
      removeEventListener('touchend', tocar)
      removeEventListener('click', tocar)
      c.removeEventListener('webglcontextlost', perdeu)
      c.removeEventListener('webglcontextrestored', voltou)
      for (const v of [ve, vl]) {
        v.removeEventListener('canplay', tocar)
        v.removeEventListener('error', falhou)
        v.removeAttribute('src')
      }
    }
  }, [parado, direto])

  const { base, recorte } = CLIPES.hero
  return (
    <div ref={caixa} className="abertura" data-chegou={parado ? '' : undefined}>
      <span className="chao" aria-hidden />
      <div ref={moldura} className="quadro" role="img" aria-label="Mascote da 3C, um robô de casaco preto e laranja com o símbolo da 3C no peito, apontando para o cartão dos estudos">
        {imagem && (
          <img
            src={`./mascote/hero-${base.m}.webp`}
            srcSet={Object.values(base).map((b) => `./mascote/hero-${b}.webp ${Math.round(b * recorte[2])}w`).join(', ')}
            sizes="(min-aspect-ratio: 1/1) and (min-width: 768px) min(62vh, 39vw), min(32vh, 80vw)"
            alt=""
            decoding="async"
            style={{ opacity: 1 }}
          />
        )}
        <canvas ref={canvas} aria-hidden />
      </div>
      {/* Ficam na área visível: o iPhone só toca sozinho o vídeo que considera à mostra */}
      <video ref={entrada} aria-hidden muted playsInline preload="auto" tabIndex={-1} className="absolute top-[40%] left-1/2 h-px w-px opacity-0" />
      <video ref={laco} aria-hidden muted loop playsInline preload="auto" tabIndex={-1} className="absolute top-[42%] left-1/2 h-px w-px opacity-0" />
      <button type="button" className="cartao" aria-haspopup="dialog" onClick={aoAbrir} data-vivo={cartao === 'vivo' ? '' : undefined} data-pronto={cartao === 'pronto' ? '' : undefined}>
        <b>A diferença que um bom marketing faz</b>
        <span>
          Ver os estudos
          <Icone nome="seta" />
        </span>
      </button>
    </div>
  )
}
