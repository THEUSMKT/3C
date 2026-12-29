import { LINK_CONTATO } from '../config'
import Icone from './Icones'

export default function Botao({ className = '', curto = false }: { className?: string; curto?: boolean }) {
  return (
    <a href={LINK_CONTATO} target="_blank" rel="noopener" className={`botao ${className}`}>
      {curto ? 'Diagnóstico grátis' : 'Quero um diagnóstico grátis'}
      {!curto && <Icone nome="seta" />}
    </a>
  )
}
