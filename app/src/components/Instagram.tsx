import { LINK_PERFIL } from '../config'
import Icone from './Icones'

export default function Instagram({ className = '' }: { className?: string }) {
  return (
    <a href={LINK_PERFIL} target="_blank" rel="noopener" aria-label="Instagram da 3C" className={`instagram ${className}`}>
      <Icone nome="instagram" />
    </a>
  )
}
