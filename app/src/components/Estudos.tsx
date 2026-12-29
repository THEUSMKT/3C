import { useRef } from 'react'
import type { ReactNode } from 'react'
import { useVisto } from '../movimento'
import Botao from './Botao'
import Carrossel from './Carrossel'

const MARCAS = 100

/** Mostrador de 100 marcas, uma para cada ponto percentual. */
function Mostrador({ valor }: { valor: number }) {
  return (
    <div className="mostrador">
      <svg viewBox="0 0 200 200" aria-hidden>
        {Array.from({ length: MARCAS }, (_, i) => (
          <line
            key={i}
            x1="100"
            y1="5"
            x2="100"
            y2="21"
            transform={`rotate(${(i + 0.5) * 3.6} 100 100)`}
            className={i < valor ? 'acesa' : undefined}
            style={{ '--i': i } as React.CSSProperties}
          />
        ))}
      </svg>
      <strong>
        {valor}
        <small>%</small>
      </strong>
    </div>
  )
}

const Fonte = ({ href, nome, dados }: { href: string; nome: string; dados: string }) => (
  <a className="fonte" href={href} target="_blank" rel="noopener">
    <b>{nome}</b>
    {dados}
  </a>
)

/** Card de um estudo: o gráfico se desenha quando o card entra em vista. */
function Estudo({ eixo, className = '', children }: { eixo: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useVisto(ref, 0.45)
  return (
    <figure ref={ref} className={`estudo ${className}`}>
      <h3>{eixo}</h3>
      {children}
    </figure>
  )
}

/** Participação de cada fator nas vendas geradas pela publicidade, em % (soma 100) */
const FATORES: [string, number][] = [
  ['Criação', 49],
  ['Marca', 21],
  ['Alcance', 14],
  ['Público', 11],
  ['Momento', 5],
]

/**
 * O que as pesquisas mostram, em dois eixos, um card por estudo. Números conferidos na origem em 25/12/2026.
 * NCSolutions: contribuição de cada fator para as vendas incrementais de curto prazo (bens de consumo).
 * Deloitte: 20% de pequenas empresas mais digitais contra as 20% menos digitais (associação, não causa).
 */
export default function Estudos() {
  return (
    <div className="estudos">
      <h2 id="estudos-titulo">O que os estudos mostram.</h2>
      <Carrossel nome="Estudos">
        <Estudo eixo="Marketing bem feito">
          <figcaption>
            <strong className="numerao">
              49<small>%</small>
            </strong>
            <p>das vendas geradas por anúncios vêm da qualidade da criação.</p>
          </figcaption>
          <dl className="fatores">
            {FATORES.map(([nome, v], i) => (
              <div key={nome} style={{ '--v': v / 49, '--i': i } as React.CSSProperties}>
                <dt>{nome}</dt>
                <dd>
                  <i aria-hidden />
                  {v}%
                </dd>
              </div>
            ))}
          </dl>
          <Fonte
            href="https://info.ncsolutions.com/hubfs/2023%20Five%20Keys%20to%20Advertising%20Effectiveness/NCS_Five_Keys_to_Advertising_Effectiveness_E-Book_08-23.pdf"
            nome="NCSolutions, 2023"
            dados="Quase 450 campanhas de bens de consumo"
          />
        </Estudo>
        <Estudo eixo="Presença digital">
          <figcaption>
            <strong className="numerao">
              <small>quase</small> 4x
            </strong>
            <p>o crescimento de receita das pequenas empresas mais digitais frente às menos digitais.</p>
          </figcaption>
          <div className="barras" role="img" aria-label="Comparação: menos digitais, 1. Mais digitais, quase 4 vezes.">
            <span>Mais digitais</span>
            <div className="barra barra-cheia">
              <i />
              <i />
              <i />
              <i />
            </div>
            <span>Menos digitais</span>
            <div className="barra">
              <i />
            </div>
          </div>
          <Fonte
            href="https://www2.deloitte.com/content/dam/Deloitte/us/Documents/technology-media-telecommunications/us-tmt-connected-small-businesses-Jan2018.pdf"
            nome="Deloitte para o Google"
            dados="EUA, pesquisa de 2017"
          />
        </Estudo>
        <Estudo eixo="Presença digital" className="estudo-anel">
          <Mostrador valor={58} />
          <figcaption>
            <p>dos consumidores online já usam redes sociais, como o Instagram, para buscar produtos.</p>
          </figcaption>
          <Fonte
            href="https://www.meioemensagem.com.br/marketing/ia-ja-impacta-consumo-e-maioria-compra-a-noite"
            nome="Octadesk e Opinion Box"
            dados="Brasil, 2025 · mais de 2 mil pessoas"
          />
        </Estudo>
        <Estudo eixo="Presença digital" className="estudo-anel estudo-final">
          <Mostrador valor={73} />
          <figcaption>
            <p>dos pequenos negócios vendem online.</p>
          </figcaption>
          <Fonte
            href="https://agenciasebrae.com.br/dados/whatsapp-se-consolida-nas-vendas-on-line-enquanto-facebook-e-lojas-proprias-perdem-folego/"
            nome="Sebrae"
            dados="Brasil, fev./mar. 2026"
          />
          <Botao />
        </Estudo>
      </Carrossel>
      <p className="nota">Pesquisas de mercado, não resultados da 3C.</p>
    </div>
  )
}
