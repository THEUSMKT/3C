import { useEffect, useRef } from 'react'
import { useMenosMovimento } from '../movimento'

/** Páginas de exemplo da 3C, tiradas do vídeo "Scroll de Sites" e endireitadas (app/sites-render). Largura 680. */
const PAGINAS = ['pizza', 'casa', 'clinica', 'academia']
/** Vão entre as páginas e velocidade, em larguras de página (por segundo) */
const VAO = 0.045
const VELOCIDADE = 0.3
// Mesma câmera do vídeo: plano inclinado e girado, colunas alternando para cima e para baixo
const RAD = Math.PI / 180
const [INCLINA, GIRA] = [-37 * RAD, -27 * RAD]
const FOCO = 2.1

const VERTICE = `attribute vec2 p;uniform vec4 q;uniform vec2 tela;uniform float esc;varying vec2 uv;
void main(){uv=p;vec2 a=(q.xy+p*q.zw)*esc;
float cg=cos(${GIRA.toFixed(5)}),sg=sin(${GIRA.toFixed(5)}),ci=cos(${INCLINA.toFixed(5)}),si=sin(${INCLINA.toFixed(5)});
vec2 b=vec2(cg*a.x-sg*a.y,sg*a.x+cg*a.y);
float y=ci*b.y,z=si*b.y;float w=1.+z/(${FOCO.toFixed(2)}*tela.y);
gl_Position=vec4(b.x*2./tela.x,-y*2./tela.y,0.,w);}`
const FRAGMENTO = `precision mediump float;uniform sampler2D t;uniform float alt;varying vec2 uv;
void main(){vec2 d=abs(vec2(uv.x-.5,(uv.y-.5)*alt))-vec2(.5,.5*alt)+.02;
float a=1.-smoothstep(.017,.02,length(max(d,0.)));gl_FragColor=vec4(texture2D(t,uv).rgb*a,a);}`

/** CRIAR: parede de sites rolando sem fim atrás do mascote. Desenhada na resolução exata da tela. */
export default function Vitrine() {
  const ref = useRef<HTMLCanvasElement>(null)
  const parado = useMenosMovimento()

  useEffect(() => {
    const c = ref.current
    if (!c) return
    let gl: WebGL2RenderingContext | null = null
    let uni: Record<string, WebGLUniformLocation | null> = {}
    let aniso: EXT_texture_filter_anisotropic | null = null
    const figuras: { im: HTMLImageElement; tex: WebGLTexture | null; alt: number }[] = []
    let visivel = false
    let quadro = 0
    let antes = 0
    let andou = 1.35
    let impulso = 0
    let rolagem = scrollY

    const preparar = () => {
      if (!gl) return
      const prog = gl.createProgram()!
      for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]] as const) {
        const s = gl.createShader(tipo)!
        gl.shaderSource(s, fonte)
        gl.compileShader(s)
        gl.attachShader(prog, s)
      }
      gl.bindAttribLocation(prog, 0, 'p')
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return void (gl = null)
      gl.useProgram(prog)
      uni = Object.fromEntries(['q', 'tela', 'esc', 'alt'].map((n) => [n, gl!.getUniformLocation(prog, n)]))
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
      gl.enableVertexAttribArray(0)
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      aniso = gl.getExtension('EXT_texture_filter_anisotropic')
      figuras.forEach((f) => (f.tex = null))
    }
    const enviar = (f: (typeof figuras)[number]) => {
      if (!gl) return
      f.tex = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, f.tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, f.im)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8)
    }

    const desenhar = () => {
      if (!gl || gl.isContextLost() || figuras.length < PAGINAS.length || !c.width) return
      const falta = figuras.find((f) => !f.tex)
      if (falta) enviar(falta) // uma por quadro, para não engasgar
      if (figuras.some((f) => !f.tex)) return
      const W = c.width
      const H = c.height
      const d = devicePixelRatio || 1
      // largura de cada site na tela: sempre perto do tamanho real da imagem, nunca esticada
      const pagina = Math.min(700, Math.max(W * 0.5, 185 * d, Math.min(W * 0.2, 400 * d)) * (W > H ? 0.52 : 1.06))
      gl.viewport(0, 0, W, H)
      gl.clearColor(2 / 255, 4 / 255, 24 / 255, 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(uni.tela, W, H)
      gl.uniform1f(uni.esc, pagina)
      const alcance = (Math.hypot(W, H * 1.5) / pagina) * 0.72
      const passo = 1 + VAO
      const total = figuras.reduce((s, f) => s + f.alt + VAO, 0)
      const colunas = Math.ceil(alcance / passo) + 1
      for (let i = -colunas; i <= colunas; i++) {
        const par = ((i % 2) + 2) % 2
        // cada coluna começa em outro site e anda no sentido contrário da vizinha
        let y = ((((par ? -1 : 1) * andou + i * 0.9 + par * total * 0.52) % total) + total) % total
        y -= total * Math.ceil((y + alcance) / total)
        for (let k = 0; y < alcance; k++) {
          const f = figuras[k % figuras.length]
          if (y + f.alt > -alcance) {
            gl.bindTexture(gl.TEXTURE_2D, f.tex)
            gl.uniform4f(uni.q, i * passo - 0.5, y, 1, f.alt)
            gl.uniform1f(uni.alt, f.alt)
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
          }
          y += f.alt + VAO
        }
      }
      c.style.opacity = '1'
    }

    const ciclo = (agora: number) => {
      quadro = 0
      if (!visivel) return
      if (agora - antes > 13) {
        const dt = Math.min(0.05, (agora - antes) / 1000)
        antes = agora
        // rolar a página acelera os sites por um instante
        impulso += (Math.min(1.6, Math.abs(scrollY - rolagem) * 0.03) - impulso) * Math.min(1, dt * 5)
        rolagem = scrollY
        if (!parado) andou += (VELOCIDADE + impulso) * dt
        desenhar()
      }
      if (!parado || figuras.some((f) => !f.tex) || figuras.length < PAGINAS.length) quadro = requestAnimationFrame(ciclo)
    }
    const acordar = () => {
      if (visivel && !quadro) {
        antes = performance.now() - 16
        rolagem = scrollY
        quadro = requestAnimationFrame(ciclo)
      }
    }
    const medir = () => {
      const d = Math.min(devicePixelRatio || 1, 3)
      c.width = Math.round(c.clientWidth * d)
      c.height = Math.round(c.clientHeight * d)
      desenhar()
    }
    const carregar = () => {
      if (gl) return
      gl = c.getContext('webgl2', { alpha: false, antialias: true, depth: false })
      if (!gl) return // fica a imagem parada
      preparar()
      void Promise.all(
        PAGINAS.map(async (n) => {
          const im = new Image()
          im.src = `./sites/${n}.webp`
          await im.decode()
          return { im, tex: null, alt: im.naturalHeight / im.naturalWidth }
        }),
      ).then((l) => {
        figuras.push(...l)
        acordar()
      }, () => {})
    }
    const perto = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      perto.disconnect()
      carregar()
    }, { rootMargin: '80% 0px' })
    const naTela = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting
      acordar()
    })
    const perdeu = (e: Event) => {
      e.preventDefault()
      c.style.opacity = '0'
    }
    const voltou = () => {
      preparar()
      acordar()
    }
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(c)
    perto.observe(c)
    naTela.observe(c)
    c.addEventListener('webglcontextlost', perdeu)
    c.addEventListener('webglcontextrestored', voltou)
    return () => {
      ro.disconnect()
      perto.disconnect()
      naTela.disconnect()
      cancelAnimationFrame(quadro)
      c.removeEventListener('webglcontextlost', perdeu)
      c.removeEventListener('webglcontextrestored', voltou)
    }
  }, [parado])

  return (
    <div className="vitrine" aria-hidden>
      <picture>
        <source media="(min-aspect-ratio: 1/1)" srcSet="./sites/parada-larga.webp" />
        <img src="./sites/parada.webp" alt="" loading="lazy" decoding="async" />
      </picture>
      <canvas ref={ref} />
    </div>
  )
}
