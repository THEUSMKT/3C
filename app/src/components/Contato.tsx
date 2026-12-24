import { ARROBA, LINK_PERFIL } from '../config'
import Botao from './Botao'
import Mascote from './Mascote'

export default function Contato() {
  return (
    <section id="contato" className="contato">
      <div className="malha" aria-hidden />
      <div className="contato-texto">
        <h2>Vamos falar da sua empresa?</h2>
        <Botao />
        <a href={LINK_PERFIL} target="_blank" rel="noopener" className="perfil">
          Instagram {ARROBA}
        </a>
      </div>
      <div className="contato-cena">
        <Mascote
          clipe="cta"
          alt="Mascote da 3C apontando para você"
          larguras="(min-aspect-ratio: 1/1) and (min-width: 768px) min(70vh, 43vw), min(44vh, 88vw)"
          className="contato-mascote"
        />
      </div>
      <footer>
        <img src="./marca/simbolo.webp" alt="3C" width={256} height={248} loading="lazy" />
        <p>Eduarda Karloh, Matheus Beck e Gabriel Machado</p>
      </footer>
    </section>
  )
}
