import { useRef } from 'react'
import { useVisto } from '../movimento'

/** O que está incluso. O prazo de 24 horas é só da página; posts e redes não têm prazo prometido. */
export default function Entrega() {
  const ref = useRef<HTMLElement>(null)
  useVisto(ref, 0.3)
  return (
    <section ref={ref} className="entrega">
      <h2>O que você recebe.</h2>
      <div className="entrega-grade">
        <div className="entrega-pagina">
          <div>
            <h3>Página própria e profissional para a sua empresa.</h3>
            <p>Entregue em até 24 horas depois de fechar.</p>
          </div>
          <div className="relogio" aria-hidden>
            <svg viewBox="0 0 200 200">
              {Array.from({ length: 24 }, (_, i) => (
                <line key={i} x1="100" y1="6" x2="100" y2="26" transform={`rotate(${(i + 0.5) * 15} 100 100)`} style={{ '--i': i } as React.CSSProperties} />
              ))}
            </svg>
            <strong>
              <small>até</small>
              24h
            </strong>
          </div>
        </div>
        <ul>
          <li>Captação de conteúdo para o mês inteiro das redes da sua empresa.</li>
          <li>Caminho direto até o seu WhatsApp.</li>
        </ul>
      </div>
    </section>
  )
}
