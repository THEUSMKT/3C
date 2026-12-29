import { LINK_CONTATO } from '../config'
import Icone from './Icones'

export default function Botao({ className = '' }: { className?: string }) {
  return (
    <a href={LINK_CONTATO} target="_blank" rel="noopener" className={`botao ${className}`}>
      Quero um diagnóstico grátis
      <Icone nome="seta" />
    </a>
  )
}
