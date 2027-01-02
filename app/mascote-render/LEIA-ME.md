Arquivos para regravar os clipes do mascote. As poses ficam em `loops.js`.

1. Copie `loop.html`, `loops.js`, `motor.js` e `gl2.js` para uma CÓPIA da pasta `4_projeto/web` do Kit Mascote 3C, e os `.py` para a pasta acima dela.
2. Ajuste os caminhos no topo dos `.py` (ou use as variáveis SAIDA, MESTRES e DESTINO).
3. `python3 grava.py` grava os mestres sem perda, recortados justo no personagem.
4. `python3 gera_tudo.py posters` gera as imagens paradas.
5. Vídeos (`codec:tamanho:qualidade`), como publicados: `h264:p:25`, `av1:p:43`, `h264:m:28.5`, `av1:m:45`, `h264:g:27`, `av1:g:45`. Ex.: `python3 gera_tudo.py h264:m:28.5`.

Se mudar recorte, tamanho ou duração, atualize também `src/clipes.ts`.

HERO: `entrada` (toca uma vez) e `hero` (laço) saem da mesma cena, nos tamanhos 800, 1200 e 1600: `h264:m:28`, `av1:m:45`, `h264:p:25`, `av1:p:43`, `h264:g:27`, `av1:g:45`.
Se mexer na caminhada (PX, T0, T1 ou `root` em loops.js), gere de novo a lista POSICAO de `src/components/Abertura.tsx` com `posX(quadro/30)`.

SALTOS: `salto-hero`, `salto-conectar`, `salto-criar`, `salto-converter`, `salto-junto` e `salto-cta` têm 45 quadros (agacha até 0,18 s, no ar até 0,92 s, pousa e assenta) e usam a câmera do laço de destino. A página cuida do trajeto. Se mudar recorte ou câmera, atualize `src/clipes.ts`; se mudar a entrada, atualize `POSICAO` em `Guia.tsx`. Eles, `entrada`, `junto` e `cta` usam: `h264:p:26`, `h264:m:29`, `h264:g:28.5`, `av1:p:44`, `av1:m:46`, `av1:g:46`.

## Pose pendurada (hero)
O `rig.js` do kit (fora do repositório) ganhou duas opções de pose: `q.ext` estica os braços (escala de L1/L2, da mão e das malhas em Y) e `q.nk` afunda a cabeça.
Os dedos que passam por cima do botão são `public/mascote/hero-maos.webp` (quadro 120 do hero, lado 1200, só os 12 dedos: `CENA.so`).
