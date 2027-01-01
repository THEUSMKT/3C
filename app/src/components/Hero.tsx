import { useEffect, useState } from 'react'
import Abertura from './Abertura'
import type { Cartao } from './Abertura'
import Botao from './Botao'
import { Rolar } from './Caminho'
import Estudos from './Estudos'
import Icone from './Icones'
import Instagram from './Instagram'
import Painel from './Painel'
import Pulsos from './Pulsos'

const Acoes = ({ className }: { className: string }) => (
  <div className={`acoes ${className}`}>
    <Rolar para="passo-1" className="botao botao-desce">
      Saiba mais
      <Icone nome="seta" className="rotate-90" />
    </Rolar>
    <Botao curto className="botao-vazado" />
  </div>
)

export default function Hero({ cartao }: { cartao: Cartao }) {
  const [aberto, setAberto] = useState(false)
  useEffect(() => {
    // recarregou com o painel aberto: a marca no histórico não vale mais
    if (history.state?.painel) history.replaceState({ ...history.state, painel: undefined }, '')
  }, [])
  return (
    <section className="hero">
      <div className="malha" aria-hidden>
        <Pulsos cor="#3997f9" linhas={[[5, 11, 1], [9, 14, 6]]} colunas={[[-2, 12, 3], [3, 15, 8]]} />
      </div>
      <header className="topo">
        <img src="./marca/simbolo.webp" alt="3C" width={256} height={248} />
        <Instagram />
      </header>
      <div className="hero-texto">
        <h1 className="manchete">
          <span className="m1">
            <span>
              <i>Mais</i>
            </span>{' '}
            <span>
              <i>clientes</i>
            </span>
          </span>{' '}
          <span className="m2">
            <span>para a sua empresa</span>
          </span>
        </h1>
        <p className="linha">Sites, redes sociais e marketing<span className="publico"> para pequenas e médias empresas</span>.</p>
        <Acoes className="so-desk" />
      </div>
      <div className="hero-palco">
        <Abertura cartao={cartao} aoAbrir={() => setAberto(true)} />
      </div>
      <Acoes className="hero-base so-cel" />
      {aberto && (
        <Painel titulo="estudos-titulo" aoFechar={() => setAberto(false)}>
          <Estudos />
        </Painel>
      )}
    </section>
  )
}
