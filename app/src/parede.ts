// Plano inclinado, desenhado ao vivo na resolução exata da tela, atrás do mascote (sites no Criar, conversas no Converter).
// Cuida do que é comum às duas paredes: câmera, carregamento perto da tela, pausa fora dela e perda da memória de vídeo.

// Mesma câmera do vídeo "Scroll de Sites": colunas inclinadas e giradas
const RAD = Math.PI / 180
const [INCLINA, GIRA] = [-37 * RAD, -27 * RAD]
const FOCO = 2.1

const VERTICE = `attribute vec2 p;uniform vec4 q;uniform vec2 tela;uniform float esc;varying vec2 uv;varying float py;
void main(){uv=p;vec2 a=q.xy+p*q.zw;py=a.y;a*=esc;
float cg=cos(${GIRA.toFixed(5)}),sg=sin(${GIRA.toFixed(5)}),ci=cos(${INCLINA.toFixed(5)}),si=sin(${INCLINA.toFixed(5)});
vec2 b=vec2(cg*a.x-sg*a.y,sg*a.x+cg*a.y);
float y=ci*b.y,z=si*b.y;float w=1.+z/(${FOCO.toFixed(2)}*tela.y);
gl_Position=vec4(b.x*2./tela.x,-y*2./tela.y,0.,w);}`

export type Figura = { im: TexImageSource; tex: WebGLTexture | null; larg: number; alt: number }

export type Cena = {
  gl: WebGL2RenderingContext
  W: number
  H: number
  /** largura da coluna na tela, em pixels físicos */
  coluna: number
  /** meia extensão visível do plano, em larguras de coluna */
  alcance: number
  /** desenha uma figura: canto e tamanho em larguras de coluna */
  figura: (f: Figura, x: number, y: number, l: number, a: number) => void
  uniforme: (nome: string) => WebGLUniformLocation | null
}

type Opcoes = {
  fragmento: string
  parado: boolean
  /** largura da coluna para uma tela de W x H pixels físicos */
  coluna: (W: number, H: number, dpr: number) => number
  /** prepara as figuras; roda de novo se a largura da coluna mudar e `refaz` for verdadeiro */
  figuras: (coluna: number) => Promise<Figura[]>
  refaz?: boolean
  desenhar: (cena: Cena, tempo: number) => void
  /** quanto a rolagem da página acelera o relógio da parede */
  impulso?: number
  inicio?: number
}

export function criarParede(c: HTMLCanvasElement, o: Opcoes) {
  let gl: WebGL2RenderingContext | null = null
  let uni = new Map<string, WebGLUniformLocation | null>()
  let prog: WebGLProgram | null = null
  let aniso: EXT_texture_filter_anisotropic | null = null
  let figuras: Figura[] = []
  let feitaPara = 0
  let visivel = false
  let quadro = 0
  let antes = 0
  let tempo = o.inicio ?? 0
  let impulso = 0
  let rolagem = scrollY
  let vivo = true

  const uniforme = (n: string) => {
    if (!uni.has(n)) uni.set(n, gl!.getUniformLocation(prog!, n))
    return uni.get(n)!
  }
  const preparar = () => {
    if (!gl) return
    uni = new Map()
    prog = gl.createProgram()!
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, o.fragmento]] as const) {
      const s = gl.createShader(tipo)!
      gl.shaderSource(s, fonte)
      gl.compileShader(s)
      gl.attachShader(prog, s)
    }
    gl.bindAttribLocation(prog, 0, 'p')
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return void (gl = null)
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    aniso = gl.getExtension('EXT_texture_filter_anisotropic')
    figuras.forEach((f) => (f.tex = null))
  }
  const enviar = (f: Figura) => {
    if (!gl) return
    f.tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, f.tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f.im)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8)
  }
  const larguraColuna = () => o.coluna(c.width, c.height, devicePixelRatio || 1)
  const pronta = () => figuras.length > 0 && figuras.every((f) => f.tex)

  const desenhar = () => {
    if (!gl || gl.isContextLost() || !figuras.length || !c.width) return
    const ate = performance.now() + 4 // poucas por quadro, para não engasgar
    for (const f of figuras) {
      if (f.tex) continue
      enviar(f)
      if (performance.now() > ate) break
    }
    if (!pronta()) return
    const [W, H] = [c.width, c.height]
    const coluna = larguraColuna()
    gl.viewport(0, 0, W, H)
    gl.clearColor(2 / 255, 4 / 255, 24 / 255, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(uniforme('tela'), W, H)
    gl.uniform1f(uniforme('esc'), coluna)
    const g = gl
    let ligada: WebGLTexture | null = null
    o.desenhar(
      {
        gl,
        W,
        H,
        coluna,
        alcance: (Math.hypot(W, H * 1.5) / coluna) * 0.72,
        uniforme,
        figura: (f, x, y, l, a) => {
          if (f.tex !== ligada) g.bindTexture(g.TEXTURE_2D, (ligada = f.tex))
          g.uniform4f(uniforme('q'), x, y, l, a)
          g.drawArrays(g.TRIANGLE_STRIP, 0, 4)
        },
      },
      tempo,
    )
    c.style.opacity = '1'
  }

  const ciclo = (agora: number) => {
    quadro = 0
    if (!visivel) return
    if (agora - antes > 13) {
      const dt = Math.min(0.05, (agora - antes) / 1000)
      antes = agora
      impulso += (Math.min(5.4, Math.abs(scrollY - rolagem) * 0.1) * (o.impulso ?? 0) - impulso) * Math.min(1, dt * 5)
      rolagem = scrollY
      if (!o.parado) tempo += (1 + impulso) * dt
      desenhar()
    }
    if (!o.parado || !pronta()) quadro = requestAnimationFrame(ciclo)
  }
  const acordar = () => {
    if (visivel && !quadro) {
      antes = performance.now() - 16
      rolagem = scrollY
      quadro = requestAnimationFrame(ciclo)
    }
  }
  const montar = () => {
    if (!gl || !c.width) return
    const alvo = Math.round(larguraColuna())
    if (feitaPara && (!o.refaz || Math.abs(alvo - feitaPara) < 8)) return
    feitaPara = alvo
    o.figuras(alvo).then(
      (l) => {
        if (!vivo || feitaPara !== alvo) return
        figuras.forEach((f) => f.tex && gl?.deleteTexture(f.tex))
        figuras = l
        acordar()
      },
      () => {},
    )
  }
  const medir = () => {
    const d = Math.min(devicePixelRatio || 1, 3)
    const [w, h] = [Math.round(c.clientWidth * d), Math.round(c.clientHeight * d)]
    if (c.width === w && c.height === h) return
    c.width = w
    c.height = h
    montar()
    desenhar()
  }
  const perto = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return
      perto.disconnect()
      gl = c.getContext('webgl2', { alpha: false, antialias: true, depth: false })
      preparar()
      montar()
    },
    { rootMargin: '80% 0px' },
  )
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
    vivo = false
    ro.disconnect()
    perto.disconnect()
    naTela.disconnect()
    cancelAnimationFrame(quadro)
    c.removeEventListener('webglcontextlost', perdeu)
    c.removeEventListener('webglcontextrestored', voltou)
  }
}
