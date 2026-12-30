import { useEffect, useRef } from 'react'
import { CAMERAS, CLIPES, tamanhoIdeal } from '../clipes'
import type { NomeClipe, NomeLaco } from '../clipes'
import { guia, memoria } from '../guia'
import { limitar, useMenosMovimento } from '../movimento'
import { criarPintor, prefereAv1 } from '../video'
import type { Efeito } from '../video'

/** Entrada: posição do corpo (unidades da cena) em cada quadro. Gerado por mascote-render (posX em loops.js). */
const POSICAO = [
  -7.4, -6.708, -6.125, -5.643, -5.252, -4.941, -4.703, -4.527, -4.403, -4.323, -4.278, -4.256, -4.25, -4.25, -4.25, -4.25, -4.25, -4.25, -4.25,
  -4.25, -4.25, -4.25, -4.25, -4.25, -4.25, -4.135, -3.993, -3.829, -3.643, -3.44, -3.222, -2.991, -2.75, -2.503, -2.251, -1.999, -1.747, -1.5,
  -1.259, -1.028, -0.81, -0.607, -0.421, -0.257, -0.115, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
]
const LUGARES: NomeLaco[] = ['hero', 'conectar', 'criar', 'converter', 'junto', 'cta']
const QUADRO_CARTAO = 51 // o braço chega à posição de apontar (1,7 s)
const ESPERA_MAXIMA = 5200 // rede lenta: depois disso ficam as imagens paradas até o vídeo chegar
// tempos do salto, em segundos do clipe
const SAI = 0.18
const POUSA = 0.92
const FIM = 1.5
const ALTURA = 8.6 // altura dele, em unidades
const MARGEM = 46 // folga do canvas para a sombra, em px
const CENTRO = 4.2

const mistura = (a: number, b: number, u: number) => a + (b - a) * u
const suave = (u: number) => u * u * (3 - 2 * u)
type Lugar = { x: number; y: number; lado: number; u: number }

/**
 * O mascote-guia. Um só mascote, num só canvas, numa camada por cima da página inteira: nenhuma seção recorta ele.
 * Ele entra andando na abertura e, a cada passo, salta por cima do conteúdo e pousa no lugar seguinte (`data-pouso`).
 * As posições são do documento, não da tela: parado, ele rola junto com a página pelo próprio navegador, sem tremer.
 * Três vídeos bastam: dois laços (o atual e o próximo) e um salto. Só um toca por vez.
 */
export default function Guia({ aoCartao }: { aoCartao: (animado: boolean) => void }) {
  const camada = useRef<HTMLDivElement>(null)
  const parado = useMenosMovimento()
  const cartao = useRef(aoCartao)
  cartao.current = aoCartao

  useEffect(() => {
    const cm = camada.current!
    const achar = <T extends HTMLElement>(s: string) => cm.querySelector<T>(s)!
    const corpo = achar('.guia-corpo')
    const canvas = achar<HTMLCanvasElement>('canvas')
    const sombra = achar('.guia-sombra')
    const rastro = achar('.guia-rastro')
    const onda = achar('.guia-onda')
    const [va, vb, vs] = [...cm.querySelectorAll('video')]
    const pousos = LUGARES.map((_, i) => document.querySelector<HTMLElement>(`[data-pouso="${i}"]`))
    let pintor = parado ? null : criarPintor(canvas)
    if (!pintor || pousos.some((p) => !p)) {
      guia.mudar('parado')
      cartao.current(!parado)
      return
    }

    let vivo = true
    let lugares: Lugar[] = []
    let atual = 0
    let fase: 'nada' | 'entrada' | 'laco' | 'salto' = 'nada'
    let laco = va
    let direcao = 1
    let quadro = 0
    const dpr = () => devicePixelRatio || 1

    // ---------- medidas: origem = chão entre os pés, em px a partir do canto da página
    const medir = () => {
      const b = cm.getBoundingClientRect()
      lugares = pousos.map((p, i) => {
        const r = p!.getBoundingClientRect()
        const c = CAMERAS[LUGARES[i]]
        return { x: r.left - b.left + r.width * (0.5 - c.x / c.vh), y: r.top - b.top + r.width * (0.5 + c.y / c.vh), lado: r.width, u: r.width / c.vh }
      })
    }
    const visivel = (i: number) => {
      const l = lugares[i]
      const alto = l.u * ALTURA
      return limitar((Math.min(l.y - scrollY, innerHeight) - Math.max(l.y - alto - scrollY, 40)) / alto)
    }
    const melhor = () => {
      const f = lugares.map((_, i) => visivel(i))
      const b = f.indexOf(Math.max(...f))
      return b !== atual && f[b] > 0.5 && f[b] > f[atual] + 0.2 ? b : atual
    }

    // ---------- arquivos: baixa uma vez e guarda
    const guardados = new Map<NomeClipe, Promise<string>>()
    let semAv1 = false
    const lugarDo = (n: NomeClipe) => Math.max(0, LUGARES.indexOf(n.replace('salto-', '') as NomeLaco))
    const pegar = (n: NomeClipe) => {
      let p = guardados.get(n)
      if (!p) {
        p = (async () => {
          const base = `./mascote/${n}-${CLIPES[n].base[tamanhoIdeal(CLIPES[n], lugares[lugarDo(n)].lado)]}`
          const url = base + (!semAv1 && (await prefereAv1()) ? '.av1.mp4' : '.mp4')
          for (let vez = 0; vez < 2; vez++) {
            try {
              const r = await fetch(url)
              if (r.ok) return URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'video/mp4' }))
            } catch {
              // rede oscilou: tenta mais uma vez
            }
          }
          guardados.delete(n) // da próxima vez baixa de novo
          return url
        })()
        guardados.set(n, p)
      }
      return p
    }
    /** um arquivo de cada vez, na ordem em que a pessoa vai precisar */
    let adiantando = false
    const adiantar = async () => {
      if (adiantando || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return
      adiantando = true
      for (const l of LUGARES) {
        for (const n of [l, `salto-${l}`] as NomeClipe[]) {
          if (!vivo) return
          await pegar(n)
        }
      }
    }
    const por = async (v: HTMLVideoElement, n: NomeClipe) => {
      if (v.dataset.clipe === n) return
      v.dataset.clipe = n
      v.dataset.pronto = ''
      const src = await pegar(n)
      if (!vivo || v.dataset.clipe !== n) return
      v.loop = v !== vs
      v.src = src
      v.load()
      if (n === 'entrada' || (v === laco && fase === 'laco')) v.dataset.pronto = '1'
      else aquecer(v, n)
    }
    /** O iPhone só decodifica um vídeo depois do primeiro play: toca um instante, volta ao começo e espera a vez. */
    const aquecer = (v: HTMLVideoElement, n: NomeClipe) => {
      const fim = () => {
        if (v.dataset.clipe !== n || v.dataset.pronto) return
        v.pause()
        v.currentTime = 0
        v.dataset.pronto = '1'
      }
      v.play().then(fim, (e: DOMException) => e?.name !== 'AbortError' && fim())
      setTimeout(fim, 700) // há aparelho em que o play não responde
    }
    const pronto = (v: HTMLVideoElement, n: NomeClipe) => v.dataset.clipe === n && v.dataset.pronto === '1' && !v.seeking && v.readyState >= 2 && v.videoWidth > 0
    const outro = () => (laco === va ? vb : va)
    /** deixa o próximo salto e o próximo laço na mão */
    const preparar = () => {
      const k = limitar(atual + direcao, 0, LUGARES.length - 1)
      if (k === atual) return
      void por(vs, `salto-${LUGARES[k]}`)
      void por(outro(), LUGARES[k])
    }

    // ---------- relógio exato de cada vídeo
    const relogio = new Map<HTMLVideoElement, [number, number]>()
    const tempoDe = (v: HTMLVideoElement) => {
      const e = relogio.get(v)
      return e && performance.now() - e[1] < 300 ? e[0] : v.currentTime
    }
    for (const v of [va, vb, vs]) {
      if (!('requestVideoFrameCallback' in v)) break
      const f = (_: number, q: VideoFrameCallbackMetadata) => {
        relogio.set(v, [q.mediaTime, performance.now()])
        if (vivo) v.requestVideoFrameCallback(f)
      }
      v.requestVideoFrameCallback(f)
    }
    let tentativa = -1e9
    const tocar = (v: HTMLVideoElement) => {
      if (!v.paused || !v.dataset.pronto) return
      tentativa = performance.now()
      v.play().catch(() => {}) // recusado (pouca energia): o vídeo é movido quadro a quadro
    }

    /** plano B quando o aparelho não toca o vídeo: pula de quadro em quadro, e o corpo continua se mexendo */
    const arrastar = (v: HTMLVideoElement, t: number) => {
      if (!v.paused) v.pause()
      relogio.delete(v)
      if (!v.seeking && Math.abs(v.currentTime - t) > 0.03) v.currentTime = t
    }
    let braco = { v: va, clipe: '', t: -1, em: 0, quadro: 0, manual: false }

    // ---------- desenho
    let vestido = ''
    let escala = 1 // px por unidade do desenho que está no canvas
    let px = { esq: 0, topo: 0 }
    /** prepara o canvas para um clipe, na escala do lugar em que ele pousa */
    const vestir = (n: NomeClipe) => {
      const l = lugares[lugarDo(n)]
      const chave = `${n} ${l.lado.toFixed(2)} ${dpr()}`
      if (vestido === chave) return
      vestido = chave
      escala = l.u
      const d = dpr()
      const c = CAMERAS[LUGARES[lugarDo(n)]]
      const [x, y, w, h] = CLIPES[n].recorte
      const m = Math.round(MARGEM * d)
      const [W, H] = [Math.round(w * l.lado * d) + 2 * m, Math.round(h * l.lado * d) + 2 * m]
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W
        canvas.height = H
        canvas.style.width = `${W / d}px`
        canvas.style.height = `${H / d}px`
      }
      px = { esq: (x - 0.5 + c.x / c.vh) * l.lado - m / d, topo: (y - 0.5 - c.y / c.vh) * l.lado - m / d }
      canvas.style.left = `${px.esq}px`
      canvas.style.top = `${px.topo}px`
    }
    let ultimo = ''
    const pintar = (v: HTMLVideoElement, n: NomeClipe, altura: number, borda: [number, number] = [0, 0]) => {
      const q = Math.round(tempoDe(v) * 30)
      const chave = `${n} ${q}`
      if (chave === ultimo && altura === 0) return q
      vestir(n)
      const d = dpr()
      const e: Efeito = { margem: Math.round(MARGEM * d), sombra: 0.42 + 0.2 * altura, dx: (7 + 13 * altura) * d, dy: (9 + 27 * altura) * d, raio: (9 + 9 * altura) * d, borda }
      if (!pintor?.(v, e)) {
        vestido = ''
        return -1
      }
      ultimo = chave
      if (guia.ler() !== 'vivo') {
        guia.mudar('vivo')
        cm.dataset.vivo = ''
      }
      return q
    }
    const colocar = (x: number, y: number, s = 1, sx = 1, sy = 1, giro = 0) => {
      corpo.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${giro.toFixed(2)}deg) scale(${(s * sx).toFixed(4)},${(s * sy).toFixed(4)})`
    }
    /** em pé no lugar: o desenho casa com os pixels da tela */
    const assentar = () => {
      const l = lugares[atual]
      const d = dpr()
      const b = cm.getBoundingClientRect()
      const casa = (o: number, borda: number) => Math.round((o + borda) * d) / d - borda
      colocar(casa(l.x, px.esq + b.left), casa(l.y, px.topo + b.top + scrollY))
      sombra.style.transform = `translate3d(${l.x}px,${l.y}px,0) scale(${(l.u * 0.42).toFixed(3)})`
      sombra.style.opacity = '0.75'
    }

    // ---------- salto
    let voo = { clipe: 'salto-hero' as NomeClipe, x0: 0, y0: 0, u0: 0, de: 0, para: 0, pedido: 0, usa: false, arrasta: false, liga: 0, tau: 0, pousou: false, desvio: 0, x1: 0, y1: 0, u1: 0, ax: 0, ay: 0 }
    let proximo = -1
    const partir = (k: number) => {
      if (fase === 'salto') {
        if (voo.pousou || voo.tau > 0.6) return void (proximo = k)
        if (k === voo.para) return
        // muda de rumo no ar
        Object.assign(voo, { x1: voo.ax, y1: voo.ay, u1: lugares[voo.para].u, desvio: Math.max(voo.tau, SAI) })
        voo.para = k
        void por(outro(), LUGARES[k])
        return
      }
      if (fase === 'entrada') return void (proximo = k)
      if (fase !== 'laco' || k === atual) return
      proximo = -1
      const l = lugares[atual]
      direcao = k > atual ? 1 : -1
      voo = { clipe: `salto-${LUGARES[k]}`, x0: l.x, y0: l.y, u0: l.u, de: atual, para: k, pedido: performance.now(), usa: false, arrasta: false, liga: 0, tau: 0, pousou: false, desvio: -1, x1: 0, y1: 0, u1: 0, ax: l.x, ay: l.y }
      fase = 'salto'
      cm.dataset.voando = ''
      void por(vs, `salto-${LUGARES[k]}`)
      void por(outro(), LUGARES[k])
    }
    const decolar = (agora: number) => {
      voo.usa = pronto(vs, voo.clipe)
      voo.arrasta = false
      voo.liga = agora
      laco.pause()
      if (voo.usa) {
        if (vs.currentTime > 0.01) vs.currentTime = 0
        relogio.delete(vs)
        tocar(vs)
      }
      // saiu da tela com a rolagem: reaparece pela borda de onde vem
      const alto = voo.u0 * ALTURA
      if (voo.y0 < scrollY + 30) voo.y0 = scrollY - 10
      else if (voo.y0 - alto > scrollY + innerHeight - 30) voo.y0 = scrollY + innerHeight + alto + 10
      sombra.style.opacity = '0'
    }
    let visto = { t: 0, em: 0 }
    const voar = (agora: number) => {
      const nome = voo.clipe
      if (!voo.liga) {
        // agacha enquanto o clipe do salto fica pronto
        const q = limitar((agora - voo.pedido) / 90)
        const l = { x: voo.x0, y: voo.y0 }
        colocar(l.x, l.y, 1, 1 + 0.05 * q, 1 - 0.09 * q)
        if (q < 1 || (!pronto(vs, nome) && agora - voo.pedido < (visivel(voo.de) > 0.15 ? 650 : 900))) return // fora da tela, dá para esperar mais
        decolar(agora)
        visto = { t: 0, em: agora }
      }
      // o clipe chegou com ele já no ar: veste o movimento assim mesmo
      if (!voo.usa && vs.dataset.clipe === nome && vs.dataset.pronto === '1' && vs.readyState >= 2) voo.usa = voo.arrasta = true
      // relógio: o do vídeo, suavizado entre quadros; se ele travar, o da página (e o vídeo é arrastado junto)
      if (voo.usa && !voo.arrasta) {
        const t = tempoDe(vs)
        if (t > visto.t + 0.001) visto = { t, em: agora }
        else if (agora - visto.em > 200 && !vs.ended) {
          voo.arrasta = true
          voo.liga = agora - voo.tau * 1000
        }
        if (!voo.arrasta) voo.tau = Math.max(voo.tau, Math.min(visto.t + Math.min(0.045, (agora - visto.em) / 1000), FIM))
      }
      if (!voo.usa || voo.arrasta) voo.tau = Math.min(FIM, (agora - voo.liga) / 1000)
      if (voo.arrasta) arrastar(vs, Math.min(voo.tau, FIM - 0.05))
      const { tau } = voo
      const l = lugares[voo.para]
      const p = limitar((tau - SAI) / (POUSA - SAI))
      const arco = 4 * p * (1 - p)
      // destino (com desvio suave, se mudou de rumo)
      let [x1, y1, u1] = [l.x, l.y, l.u]
      if (voo.desvio >= 0) {
        const m = suave(limitar((tau - voo.desvio) / (POUSA - voo.desvio)))
        x1 = mistura(voo.x1, x1, m)
        y1 = mistura(voo.y1, y1, m)
        u1 = mistura(voo.u1, u1, m)
      }
      voo.ax = x1
      voo.ay = y1
      const desce = y1 >= voo.y0
      let x = mistura(voo.x0, x1, suave(p))
      let y = mistura(voo.y0, y1, desce ? Math.pow(p, 1.7) : suave(p)) - arco * innerHeight * 0.24
      const u = mistura(voo.u0, u1, suave(p)) * (1 + 0.26 * Math.sin(Math.PI * p))
      // no ar, ele não some da tela mesmo que a rolagem corra na frente
      if (p > 0 && p < 1) {
        const alto = u * ALTURA
        const preso = limitar(y, scrollY + alto * 0.92, scrollY + innerHeight + alto * 0.3)
        y = mistura(y, preso, 1 - Math.pow(p, 8))
      }
      const giro = Math.sin(Math.PI * p) * limitar((x1 - voo.x0) / 40, -7, 7)
      const vel = Math.hypot(x - antes.x, y - antes.y) / Math.max(1, agora - antes.t)
      const estica = p > 0 && p < 1 ? Math.min(0.09, vel * 0.03) : 0
      if (voo.usa) {
        pintar(vs, nome, Math.max(arco, 0.001))
        colocar(x, y, u / escala, 1 - estica * 0.6, 1 + estica, giro)
      } else {
        // sem o clipe: a última pose viaja do mesmo jeito
        const b = p >= 1 ? 0.1 * Math.max(0, 1 - (tau - POUSA) * 5) : 0
        colocar(x, y, u / escala, 1 + b, 1 - b + estica, giro)
      }
      // rastro de luz e sombra que cresce no ponto do pouso
      const ang = Math.atan2(y - antes.y, x - antes.x)
      const forca = p > 0 && p < 1 ? Math.min(1, vel / 1.1) * Math.min(1, arco * 1.6) : 0
      rastro.style.opacity = (forca * 0.85).toFixed(3)
      if (forca) rastro.style.transform = `translate3d(${x}px,${y - CENTRO * u}px,0) rotate(${ang}rad) scale(${(u * (0.9 + 0.9 * Math.min(1.5, vel))) / 40},${u / 40})`
      sombra.style.transform = `translate3d(${x1}px,${y1}px,0) scale(${(u1 * 0.42 * (1.5 - 0.5 * p)).toFixed(3)})`
      sombra.style.opacity = (0.75 * p * p).toFixed(3)
      antes = { x, y, t: agora }
      if (tau >= POUSA && !voo.pousou) pousar()
      if (voo.pousou) {
        const k = proximo >= 0 ? proximo : guia.rolando ? voo.para : melhor()
        if (k !== atual) return encadear(k)
      }
      if (tau >= FIM - 0.03) {
        const n = LUGARES[atual]
        const v = outro()
        if (!pronto(v, n)) return
        laco = v
        relogio.delete(v)
        if (v.currentTime > 0.01) v.currentTime = 0
        tocar(v)
        fase = 'laco'
        espera = agora
        assentarEm = true
      }
    }
    let antes = { x: 0, y: 0, t: 0 }
    let assentarEm = false
    let espera = 0
    const pousar = () => {
      voo.pousou = true
      atual = voo.para
      delete cm.dataset.voando
      rastro.style.opacity = '0'
      const l = lugares[atual]
      onda.style.left = `${l.x}px`
      onda.style.top = `${l.y}px`
      onda.animate?.(
        [
          { transform: `scale(${l.u * 0.05})`, opacity: 0.95 },
          { transform: `scale(${l.u * 0.24})`, opacity: 0 },
        ],
        { duration: 620, easing: 'cubic-bezier(0.1,0.7,0.3,1)' },
      )
      const secao = pousos[atual]!.closest<HTMLElement>('section')
      if (secao) {
        delete secao.dataset.pousou
        void secao.offsetWidth
        secao.dataset.pousou = ''
      }
      if (atual === 0) cartao.current(true)
    }
    /** pousou e já tem outro destino: emenda o salto seguinte */
    const encadear = (k: number) => {
      vs.pause()
      fase = 'laco'
      // o laço que estava reservado não vai tocar; a pose do pouso segue na tela
      partir(k)
    }

    // ---------- laço
    const repousar = (agora: number) => {
      const n = LUGARES[atual]
      const l = lugares[atual]
      const naTela = l.y - scrollY > -20 && l.y - l.u * ALTURA - scrollY < innerHeight + 20
      if (!naTela) {
        if (!laco.paused) laco.pause()
        return decidir() // rolou para longe enquanto ele ainda entrava ou saltava
      }
      if (laco.dataset.clipe !== n) return void por(laco, n)
      if (laco.dataset.pronto !== '1' || laco.readyState < 2) return
      // ficou meio segundo sem andar: passa a mover na mão
      if (braco.v !== laco || braco.clipe !== n || (!braco.manual && (agora - braco.quadro > 400 || laco.currentTime !== braco.t)))
        braco = { v: laco, clipe: n, t: laco.currentTime, em: agora, quadro: agora, manual: false }
      braco.quadro = agora
      if (!braco.manual && agora - braco.em > 500) braco = { ...braco, manual: true, t: laco.currentTime, em: agora }
      if (braco.manual) arrastar(laco, (braco.t + (agora - braco.em) / 1000) % (CLIPES[n].dur - 0.05))
      else if (laco.paused && agora - tentativa > 600) tocar(laco)
      if (laco.currentTime === 0 && agora - espera < 400) return // segura o último quadro do salto
      const troca = !ultimo.startsWith(`${n} `)
      const q = pintar(laco, n, 0)
      if (q < 0) return
      if (troca || assentarEm) {
        assentar()
        assentarEm = false
        preparar()
      }
      guia.ouvintes.get(atual)?.((tempoDe(laco) + CLIPES[n].ini) % CLIPES[n].dur)
    }

    // ---------- entrada
    const entrar = () => {
      if (performance.now() < guia.liberaEm || !pronto(vs, 'entrada')) return
      guia.entrada = vs.currentTime
      if (!vs.ended) tocar(vs)
      const l = lugares[0]
      const n = limitar(Math.round(tempoDe(vs) * 30), 0, POSICAO.length - 1)
      const x = l.x + POSICAO[n] * l.u
      // no computador ele sai do escuro, na borda do palco; no celular, da borda da tela
      const palco = pousos[0]!.closest('.hero-palco')!.getBoundingClientRect().left
      vestir('entrada')
      const e = (palco > 1 ? palco - x - px.esq : -1e4) * dpr()
      const f = palco > 1 ? innerWidth * 0.075 * dpr() : 0
      if (pintar(vs, 'entrada', 0, [e, e + f]) < 0) return
      colocar(x, l.y)
      if (n >= POSICAO.length - 26) sombra.style.opacity = '0.75'
      sombra.style.transform = `translate3d(${x}px,${l.y}px,0) scale(${(l.u * 0.42).toFixed(3)})`
      if (n >= QUADRO_CARTAO) cartao.current(true)
      if (vs.ended || proximo > 0 || melhor() !== 0) {
        cartao.current(true)
        if (!pronto(laco, 'hero') && proximo < 1 && melhor() === 0) return
        fase = 'laco'
        espera = performance.now()
        assentarEm = true
        if (proximo > 0) return partir(proximo) // tocou no botão antes de ele acabar de entrar
        tocar(laco)
      }
    }

    // ---------- vigia: vídeo que congela (rede, iPhone economizando) não pode prender o mascote numa pose
    let sinal = { t: -1, em: 0, quadro: 0 }
    const congelado = (v: HTMLVideoElement, agora: number, limiteMs: number) => {
      // voltou de outra aba ou app: a contagem recomeça
      if (agora - sinal.quadro > 400 || v.currentTime !== sinal.t) sinal = { t: v.currentTime, em: agora, quadro: agora }
      sinal.quadro = agora
      return agora - sinal.em > limiteMs
    }
    const vigiar = (agora: number) => {
      if (guia.ler() !== 'vivo') return
      if (fase === 'entrada' && !vs.ended && congelado(vs, agora, 700)) {
        // larga a entrada e segue para o laço apontando
        vs.pause()
        cartao.current(true)
        sinal.em = agora
        if (proximo > 0) {
          fase = 'laco'
          atual = 0
          partir(proximo)
        } else comecarEm(0)
      }
    }

    // ---------- ciclo
    const ciclo = (agora: number) => {
      quadro = requestAnimationFrame(ciclo)
      if (document.body.style.position === 'fixed') {
        // painel dos estudos aberto: tudo parado
        for (const v of [va, vb, vs]) if (!v.paused) v.pause()
        return
      }
      vigiar(agora)
      if (fase === 'entrada') entrar()
      else if (fase === 'salto') voar(agora)
      else if (fase === 'laco') repousar(agora)
    }
    const desistir = () => {
      if (guia.ler() === 'parado') return
      guia.mudar('parado')
      delete cm.dataset.vivo
      delete cm.dataset.voando
      cartao.current(true)
      vs.pause()
      ultimo = vestido = ''
      comecarEm(melhorDeTodos())
    }
    const melhorDeTodos = () => {
      const f = lugares.map((_, i) => visivel(i))
      return Math.max(...f) > 0.2 ? f.indexOf(Math.max(...f)) : atual
    }
    /** entra direto no laço de um lugar, sem salto */
    const comecarEm = (k: number) => {
      atual = k
      fase = 'laco'
      assentarEm = true
      espera = 0
      void por(laco, LUGARES[k])
    }

    // ---------- quem manda: botões e rolagem
    let marca = scrollY
    const decidir = () => {
      const s = Math.sign(scrollY - marca)
      if (Math.abs(scrollY - marca) > 90) {
        marca = scrollY
        if (s && s !== direcao && fase === 'laco') {
          direcao = s
          preparar()
        }
      }
      if (guia.rolando || document.body.style.position === 'fixed') return
      if (fase === 'entrada' && guia.ler() === 'espera' && visivel(0) < 0.3) return desistir()
      if (guia.ler() !== 'vivo') {
        // ainda com imagens: quando o vídeo chegar, começa onde a pessoa está
        const k = melhorDeTodos()
        if (fase === 'laco' && k !== atual) comecarEm(k)
        return
      }
      if (fase === 'laco') {
        const k = melhor()
        if (k !== atual) partir(k)
      } else if (fase === 'salto' && !voo.pousou) {
        const f = lugares.map((_, i) => visivel(i))
        const k = f.indexOf(Math.max(...f))
        if (f[k] > 0.7 && k !== voo.para && f[voo.para] < 0.3) partir(k)
      }
    }
    guia.ir = (k) => {
      if (guia.ler() !== 'parado') partir(k)
    }
    guia.aoRolar = decidir
    const refazer = () => {
      medir()
      vestido = ''
      if (fase === 'laco' && guia.ler() === 'vivo') {
        ultimo = ''
        assentarEm = true
      }
      decidir()
    }
    const noToque = () => {
      if (guia.ler() === 'parado' && fase === 'laco') tocar(laco)
    }
    const falhou = (ev: Event) => {
      const v = ev.currentTarget as HTMLVideoElement
      const n = v.dataset.clipe as NomeClipe | undefined
      if (!n || !v.getAttribute('src')) return
      v.dataset.clipe = ''
      if (!semAv1) {
        // o navegador disse que entendia AV1 e não entendeu: H.264 daqui em diante
        semAv1 = true
        guardados.clear()
        void por(v, n)
      } else if (n === 'entrada') desistir()
    }
    const perdeu = (e: Event) => {
      e.preventDefault()
      pintor = null
      desistir()
    }
    const voltou = () => {
      pintor = criarPintor(canvas)
      ultimo = vestido = ''
      assentarEm = true
    }

    medir()
    const inicial = melhorDeTodos()
    const direto = memoria.viu() || inicial !== 0
    let limite = 0
    if (direto) {
      guia.mudar('parado')
      cartao.current(false)
      comecarEm(inicial)
      void adiantar()
    } else {
      guia.mudar('espera')
      fase = 'entrada'
      void por(vs, 'entrada')
      vs.addEventListener('playing', () => {
        memoria.marcar()
        void por(laco, 'hero') // o laço só baixa depois que a entrada começou
        void adiantar()
      }, { once: true })
      limite = window.setTimeout(() => guia.ler() === 'espera' && desistir(), ESPERA_MAXIMA)
    }
    quadro = requestAnimationFrame(ciclo)
    const ro = new ResizeObserver(refazer)
    ro.observe(document.body)
    pousos.forEach((p) => ro.observe(p!))
    addEventListener('resize', refazer)
    addEventListener('scroll', decidir, { passive: true })
    addEventListener('touchend', noToque, { passive: true })
    addEventListener('click', noToque)
    canvas.addEventListener('webglcontextlost', perdeu)
    canvas.addEventListener('webglcontextrestored', voltou)
    for (const v of [va, vb, vs]) v.addEventListener('error', falhou)
    return () => {
      vivo = false
      clearTimeout(limite)
      cancelAnimationFrame(quadro)
      ro.disconnect()
      guia.ir = guia.aoRolar = () => {}
      removeEventListener('resize', refazer)
      removeEventListener('scroll', decidir)
      removeEventListener('touchend', noToque)
      removeEventListener('click', noToque)
      canvas.removeEventListener('webglcontextlost', perdeu)
      canvas.removeEventListener('webglcontextrestored', voltou)
      for (const v of [va, vb, vs]) {
        v.removeEventListener('error', falhou)
        v.removeAttribute('src')
      }
    }
  }, [parado])

  return (
    <div ref={camada} className="guia" aria-hidden>
      <span className="guia-sombra" />
      <span className="guia-onda" />
      <span className="guia-rastro" />
      <div className="guia-corpo">
        <canvas />
        {/* Ficam junto do corpo: o iPhone só toca sozinho o vídeo que considera à mostra */}
        <video muted playsInline preload="auto" tabIndex={-1} />
        <video muted playsInline preload="auto" tabIndex={-1} />
        <video muted playsInline preload="auto" tabIndex={-1} />
      </div>
    </div>
  )
}
