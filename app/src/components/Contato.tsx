import Botao from './Botao'
import Instagram from './Instagram'
import Pouso from './Pouso'

export default function Contato() {
  return (
    <section id="contato" className="contato">
      <div className="malha" aria-hidden />
      <div className="contato-texto">
        <h2>Vamos falar da sua empresa?</h2>
        <p className="contato-linha">Conta onde você quer chegar. A gente mostra o caminho.</p>
        <Botao />
        <Instagram />
      </div>
      <div className="contato-cena">
        <Pouso
          lugar={5}
          clipe="cta"
          alt="Mascote da 3C apontando para você"
          larguras="(min-aspect-ratio: 1/1) and (min-width: 768px) min(70vh, 43vw), min(44vh, 88vw)"
          className="contato-mascote"
        />
      </div>
      <footer>
        <img src="./marca/simbolo.webp" alt="3C" width={256} height={248} loading="lazy" />
        <p>Conectar. Criar. Converter.</p>
      </footer>
    </section>
  )
}
