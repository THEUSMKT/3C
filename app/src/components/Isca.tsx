import { useEffect, useRef, useState } from 'react'
import { direto, guia } from '../guia'

/** onde o punho dele acerta, em fração da caixa da abertura */
const ALVO = { x: 0.435, y: 0.277 }
/** instante do clipe do soco em que o braço chega na frente */
const IMPACTO = 0.74
/** só na primeira visita, e só quando a página abre no topo */
const mostrar = !direto && !location.hash && scrollY < 10

const bezier = (a: number, b: number, c: number, d: number, t: number) => {
  const u = 1 - t
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d
}

/** A logo da 3C risca a página e o mascote acerta um soco nela. */
export default function Isca() {
  const [viva, setViva] = useState(mostrar)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!viva) return
    const el = ref.current!
    const rastro = el.querySelector<HTMLElement>('.isca-rastro')!
    const inicio = performance.now()
    let quadro = 0
    let t = 0
    let antes = inicio
    let ponto = { x: 0, y: 0 }
    let pegou = false
    let fim = 0
    const passo = (agora: number) => {
      const caixa = document.querySelector('.abertura')?.getBoundingClientRect()
      if (!caixa || scrollY > 40 || guia.ler() === 'parado' || agora - inicio > 5000) return setViva(false)
      const x1 = caixa.left + caixa.width * ALVO.x + 24
      const y1 = caixa.top + caixa.height * ALVO.y
      // o relógio é o do vídeo; entre um quadro e outro, o da página
      const v = guia.entrada
      t = v > 0 ? Math.max(v, Math.min(t + (agora - antes) / 1000, v + 0.045)) : 0
      antes = agora
      const s = Math.min(1, t / IMPACTO) ** 1.25
      const w = innerWidth
      const x = pegou ? x1 : bezier(w + 50, x1 + (w - x1) * 0.7, x1 + (w - x1) * 0.35, x1, s)
      const y = pegou ? y1 : bezier(y1 + 46, y1 - 34, y1 + 12, y1, s)
      el.style.transform = `translate(${x}px, ${y}px)`
      el.style.opacity = t > 0 ? '1' : '0'
      if (!pegou) {
        el.querySelector('img')!.style.transform = `rotate(${-s * 540}deg) scale(${1.1 - 0.2 * s})`
        const ang = Math.atan2(ponto.y - y, ponto.x - x)
        rastro.style.transform = `rotate(${ang}rad) scaleX(${Math.min(1.3, Math.hypot(x - ponto.x, y - ponto.y) / 18)})`
        ponto = { x, y }
      }
      if (t >= IMPACTO && !pegou) {
        pegou = true
        el.querySelector('img')!.style.transform = ''
        el.dataset.pegou = ''
        navigator.vibrate?.(35)
        fim = window.setTimeout(() => setViva(false), 800)
      }
      quadro = requestAnimationFrame(passo)
    }
    quadro = requestAnimationFrame(passo)
    return () => {
      cancelAnimationFrame(quadro)
      clearTimeout(fim)
    }
  }, [viva])

  if (!viva) return null
  return (
    <div ref={ref} className="isca" aria-hidden>
      <span className="isca-rastro" />
      <i className="isca-clarao" />
      <i className="isca-onda" />
      <i className="isca-onda" />
      <img src="./marca/simbolo.webp" alt="" />
      {Array.from({ length: 12 }, (_, i) => (
        <i key={i} className="isca-faisca" style={{ rotate: `${i * 30}deg` }} />
      ))}
    </div>
  )
}
