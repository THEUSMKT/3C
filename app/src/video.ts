// Desenho do vídeo com transparência: funciona igual no iPhone, no Android e no computador.
// Cada quadro do arquivo tem dois blocos lado a lado: COR | faixa de 16 px | TRANSPARÊNCIA.

const CALHA = 16

const VERTICE = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
// Catmull-Rom: o desenho sai no tamanho exato dos pixels da tela, sem o borrão da ampliação comum.
const FRAGMENTO = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D t;uniform vec2 bloco,tela,quadro,desloca,borda;uniform float margem,raio,sombra;
vec4 le(vec2 p){
 vec2 c=floor(p-.5)+.5,f=p-c;
 vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2;
 vec2 q=(c+w2/w)/quadro,a=(c-1.)/quadro,b=(c+2.)/quadro;
 vec4 s=texture2D(t,vec2(q.x,a.y))*w.x*w0.y+texture2D(t,vec2(a.x,q.y))*w0.x*w.y+texture2D(t,q)*w.x*w.y+texture2D(t,vec2(b.x,q.y))*w3.x*w.y+texture2D(t,vec2(q.x,b.y))*w.x*w3.y;
 return s/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y);}
bool dentro(vec2 p){return p.x>=.5&&p.y>=.5&&p.x<=bloco.x-.5&&p.y<=bloco.y-.5;}
float mancha(vec2 p){return dentro(p)?texture2D(t,(p+vec2(bloco.x+${CALHA}.,0.))/quadro).g:0.;}
void main(){
 vec2 k=bloco/(tela-2.*margem),p=(vec2(gl_FragCoord.x,tela.y-gl_FragCoord.y)-margem)*k;
 vec3 c=vec3(0.);float a=0.;
 if(dentro(p)){c=clamp(le(p).rgb,0.,1.);a=clamp((le(p+vec2(bloco.x+${CALHA}.,0.)).g-.02)*1.042,0.,1.);}
 float s=0.;
 if(sombra>0.&&a<.99){vec2 q=p-desloca*k;float r=raio*k.x;
  for(int i=0;i<12;i++){float n=float(i),d=sqrt((n+.5)/12.)*r;s+=mancha(q+vec2(cos(n*2.4),sin(n*2.4))*d);}
  s*=sombra/12.*(1.-a);}
 float v=borda.y>borda.x?smoothstep(borda.x,borda.y,gl_FragCoord.x):1.;
 gl_FragColor=vec4(c*a+vec3(.004,.008,.04)*s,a+s)*v;}`

/** Tudo em pixels do canvas. A sombra é a silhueta do próprio mascote, projetada na página embaixo dele. */
export type Efeito = { margem: number; sombra: number; dx: number; dy: number; raio: number; borda: [number, number] }
export type Pintor = (v: HTMLVideoElement, e: Efeito) => boolean

export function criarPintor(canvas: HTMLCanvasElement): Pintor | null {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false })
  if (!gl) return null
  const prog = gl.createProgram()!
  for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]] as const) {
    const s = gl.createShader(tipo)!
    gl.shaderSource(s, fonte)
    gl.compileShader(s)
    gl.attachShader(prog, s)
  }
  gl.bindAttribLocation(prog, 0, 'p')
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  // Duas texturas em duas unidades, em rodízio: ao copiar um vídeo, o WebKit pode deixar outra unidade ativa sem avisar, e aí
  // o mascote (e as paredes de sites e conversas) ficaria com a textura trocada. Alternar obriga a acertar a cada quadro.
  const texturas = [0, 1].map(() => {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)
    return t
  })
  const amostra = gl.getUniformLocation(prog, 't')
  let vez = 0
  const u = Object.fromEntries(['bloco', 'tela', 'quadro', 'desloca', 'borda', 'margem', 'raio', 'sombra'].map((n) => [n, gl.getUniformLocation(prog, n)]))
  return (v, e) => {
    const w = v.videoWidth
    const h = v.videoHeight
    if (!w || gl.isContextLost()) return false
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(u.bloco, (w - CALHA) / 2, h)
    gl.uniform2f(u.tela, canvas.width, canvas.height)
    gl.uniform2f(u.quadro, w, h)
    gl.uniform2f(u.desloca, e.dx, e.dy)
    gl.uniform2f(u.borda, ...e.borda)
    gl.uniform1f(u.margem, e.margem)
    gl.uniform1f(u.raio, e.raio)
    gl.uniform1f(u.sombra, e.sombra)
    vez = 1 - vez
    gl.uniform1i(amostra, vez)
    gl.activeTexture(gl.TEXTURE0 + vez)
    gl.bindTexture(gl.TEXTURE_2D, texturas[vez])
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    return true
  }
}

/**
 * AV1 tem metade do peso com a mesma nitidez. No computador, vale sempre que o navegador entende.
 * No celular, só quando há chip para isso (não gasta bateria nem engasga); senão, H.264, que todo aparelho toca.
 */
let av1: Promise<boolean> | null = null
export function prefereAv1() {
  av1 ??= (async () => {
    const tipo = 'video/mp4; codecs="av01.0.12M.10"'
    if (document.createElement('video').canPlayType(tipo) !== 'probably') return false
    try {
      const r = await navigator.mediaCapabilities.decodingInfo({
        type: 'file',
        video: { contentType: tipo, width: 2192, height: 1328, bitrate: 1_500_000, framerate: 30 },
      })
      const celular = matchMedia('(pointer: coarse)').matches
      return r.supported && r.smooth && (r.powerEfficient || !celular)
    } catch {
      return false
    }
  })()
  return av1
}
