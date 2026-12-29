import { useEffect, useRef, useState } from 'react'
import { direto, guia } from '../guia'

/** só na primeira visita, e só quando a página abre no topo */
const mostrar = !direto && !location.hash && scrollY < 10
/** o mascote entra quando a abertura começa a se fechar */
if (mostrar) guia.liberaEm = performance.now() + 2000

/** Abertura em tela cheia: a energia converge, os três C passam e a tela se fecha onde o mascote vai aparecer. */
export default function Intro() {
  const [viva, setViva] = useState(mostrar)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!viva) return
    const portal = document.querySelector('.portal')?.getBoundingClientRect()
    if (portal) {
      ref.current!.style.setProperty('--x', `${portal.left}px`)
      ref.current!.style.setProperty('--y', `${portal.top}px`)
    }
    const id = setTimeout(() => setViva(false), 2500)
    return () => clearTimeout(id)
  }, [viva])

  if (!viva) return null
  const pular = () => {
    guia.liberaEm = 0
    setViva(false)
  }
  return (
    <div ref={ref} className="intro" onPointerDown={pular} aria-hidden>
      <span className="intro-raios" />
      <span className="intro-anel" />
      <span className="intro-anel" />
      <span className="intro-anel" />
      <span className="intro-anel" />
      <img src="./marca/icone.png" alt="" />
      <p className="intro-c">
        <b>Conectar</b>
        <b>Criar</b>
        <b>Converter</b>
      </p>
      <p className="intro-vem">
        Olha quem
        <br />
        vem aí...
      </p>
    </div>
  )
}
