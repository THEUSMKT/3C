import type { Ref } from 'react'
import Icone from './Icones'
import type { NomeIcone } from './Icones'

type Linha = { faz: string; icone: NomeIcone; chega: string; onde: string; sinal: NomeIcone }

const LINHAS: Linha[] = [
  { faz: 'Site próprio', icone: 'site', chega: 'Nova visita', onde: 'no seu site', sinal: 'visita' },
  { faz: 'Redes sociais', icone: 'redes', chega: 'Nova mensagem', onde: 'no seu WhatsApp', sinal: 'mensagem' },
  { faz: 'Marketing', icone: 'marketing', chega: 'Novo cliente', onde: 'na sua empresa', sinal: 'cliente' },
]

/**
 * O que a 3C faz (esquerda) vira o que chega para a empresa (direita), linha por linha.
 * As luzes seguem o relógio de 10 s do mascote, que apresenta um lado e depois o outro.
 */
export default function Sistema({ className = '', ref }: { className?: string; ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={`sistema ${className}`}>
      <div className="sistema-topo titulo">
        <p>A gente faz</p>
        <p>Você recebe</p>
      </div>
      <ul>
        {LINHAS.map((l, i) => (
          <li key={l.faz} style={{ '--i': i } as React.CSSProperties}>
            <div className="modulo">
              <Icone nome={l.icone} />
              <span>{l.faz}</span>
            </div>
            <span className="fio" aria-hidden>
              <i />
            </span>
            <div className="aviso camadas">
              <span className="aviso-icone">
                <Icone nome={l.sinal} />
              </span>
              <span className="aviso-texto">
                <b>{l.chega}</b> <small>{l.onde}</small>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
