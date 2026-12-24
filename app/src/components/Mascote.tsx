import { useEffect, useRef } from 'react'
import { useMenosMovimento } from '../movimento'

const VERTICE = `attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`
// Vídeo com a cor em cima e a transparência (alfa) embaixo: funciona igual no iPhone, no Android e no computador.
const FRAGMENTO = `precision mediump float;varying vec2 u;uniform sampler2D t;
void main(){vec3 c=texture2D(t,vec2(u.x,.5+u.y*.5)).rgb;float a=smoothstep(.03,.97,texture2D(t,vec2(u.x,u.y*.5)).g);gl_FragColor=vec4(min(c,vec3(a)),a);}`

function criarPintor(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return null
  const prog = gl.createProgram()!
  for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]] as const) {
    const s = gl.createShader(tipo)!
    gl.shaderSource(s, fonte)
    gl.compileShader(s)
    gl.attachShader(prog, s)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(prog, 0, 'p')
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  return (v: HTMLVideoElement) => {
    const w = v.videoWidth
    const h = v.videoHeight / 2
    if (!w || gl.isContextLost()) return false
    if (canvas.width !== w) {
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    return true
  }
}

type Props = { clipe: string; alt: string; className?: string; style?: React.CSSProperties; prioridade?: boolean }

/** Mascote animado com fundo transparente. Sem autoplay ou com "reduzir movimento", fica a imagem parada. */
export default function Mascote({ clipe, alt, className = '', style, prioridade = false }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const imagem = useRef<HTMLImageElement>(null)
  const parado = useMenosMovimento()

  useEffect(() => {
    const v = video.current
    const c = canvas.current
    const img = imagem.current
    if (parado || !v || !c || !img) return
    let pintar: ReturnType<typeof criarPintor> = null
    let visivel = false
    let quadro = 0
    let ultimo = -1
    let liberado = false // o navegador já deixou tocar uma vez

    // Painel já coberto pelo seguinte: não gasta bateria tocando escondido
    const seguinte = c.closest('.painel')?.nextElementSibling
    const coberto = () => !!seguinte && seguinte.getBoundingClientRect().top < innerHeight * 0.06

    const ciclo = () => {
      quadro = 0
      if (!visivel) return
      if (coberto()) {
        if (!v.paused) v.pause()
      } else if (v.paused && liberado) tocar()
      if (v.readyState >= 2 && v.currentTime !== ultimo) {
        ultimo = v.currentTime
        const ok = pintar?.(v) ?? false
        c.style.opacity = ok ? '1' : '0'
        img.style.opacity = ok ? '0' : '1'
      }
      quadro = requestAnimationFrame(ciclo)
    }
    const tocar = () => {
      if (!visivel) return
      // se for bloqueado (ex.: modo de pouca energia), tenta de novo no próximo toque
      v.play().then(() => (liberado = true), () => (liberado = false))
    }
    const perto = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || v.src) return
        v.src = `./mascote/${clipe}${matchMedia('(max-width: 767px)').matches ? '-m' : ''}.mp4`
        pintar = criarPintor(c)
      },
      { rootMargin: '80% 0px' },
    )
    const naTela = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting
      if (visivel) {
        tocar()
        if (!quadro) quadro = requestAnimationFrame(ciclo)
      } else v.pause()
    })
    perto.observe(c)
    naTela.observe(c)
    v.addEventListener('canplay', tocar)
    const noToque = () => v.paused && tocar()
    addEventListener('touchend', noToque, { passive: true })
    addEventListener('click', noToque)
    return () => {
      perto.disconnect()
      naTela.disconnect()
      cancelAnimationFrame(quadro)
      v.removeEventListener('canplay', tocar)
      removeEventListener('touchend', noToque)
      removeEventListener('click', noToque)
      v.removeAttribute('src')
    }
  }, [clipe, parado])

  return (
    <div className={`pointer-events-none aspect-square ${className}`} style={style}>
      <img
        ref={imagem}
        src={`./mascote/${clipe}.webp`}
        alt={alt}
        width={900}
        height={900}
        loading={prioridade ? 'eager' : 'lazy'}
        fetchPriority={prioridade ? 'high' : 'auto'}
        className="absolute inset-0 h-full w-full"
      />
      <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full opacity-0" />
      <video ref={video} aria-hidden muted loop playsInline preload="auto" tabIndex={-1} className="absolute bottom-0 left-1/2 h-px w-px opacity-0" />
    </div>
  )
}
