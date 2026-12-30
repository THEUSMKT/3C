import { useEffect, useRef, useState } from 'react'
import { direto, guia } from '../guia'

/** onde a mão dele acena na entrada, em fração da caixa da abertura */
const MAO = { x: 0.425, y: 0.3 }
/** instante do clipe de entrada em que a mão já está no lugar */
const PEGA = 0.4
const VOO = 1500
/** só na primeira visita, e só quando a página abre no topo */
const mostrar = !direto && !location.hash && scrollY < 10
if (mostrar) guia.liberaEm = performance.now() + 1100

const bezier = (a: number, b: number, c: number, d: number, t: number) => {
  const u = 1 - t
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d
}

/** O símbolo da 3C sobrevoa a página até a mão do mascote, que o agarra ao surgir. */
export default function Isca() {
  const [viva, setViva] = useState(mostrar)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!viva) return
    const el = ref.current!
    const inicio = performance.now()
    let quadro = 0
    let pegou = 0
    let fim = 0
    const passo = (agora: number) => {
      const caixa = document.querySelector('.abertura')?.getBoundingClientRect()
      if (!caixa || scrollY > 40) return setViva(false) // a pessoa já seguiu em frente
      const x1 = caixa.left + caixa.width * MAO.x
      const y1 = caixa.top + caixa.height * MAO.y
      const t = Math.min(1, (agora - inicio) / VOO)
      const s = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
      const w = innerWidth
      let x = bezier(w + 60, -w * 0.15, w * 1.05, x1, s)
      let y = bezier(y1 * 0.5, y1 * 0.02, y1 * 0.9, y1, s)
      // chegou e ele ainda não: fica flutuando no canto, esperando
      if (t === 1 && !pegou) y += Math.sin(agora / 150) * 6
      el.style.transform = `translate(${x}px, ${y}px)`
      const agarrar = (t === 1 && guia.entrada >= PEGA) || guia.ler() === 'parado' || agora - inicio > 5200
      if (agarrar && !pegou) {
        pegou = agora
        el.dataset.pegou = ''
        fim = window.setTimeout(() => setViva(false), 700)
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
      <img src="./marca/simbolo.webp" alt="" />
      <i className="isca-onda" />
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} className="isca-faisca" style={{ rotate: `${i * 36}deg` }} />
      ))}
    </div>
  )
}
