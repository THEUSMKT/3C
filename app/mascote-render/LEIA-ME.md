Arquivos para regravar os clipes do mascote. As poses ficam em `loops.js`.

1. Copie `loop.html`, `loops.js`, `motor.js` e `gl2.js` para uma CÓPIA da pasta `4_projeto/web` do Kit Mascote 3C, e os `.py` para a pasta acima dela.
2. Ajuste os caminhos no topo dos `.py` (ou use as variáveis SAIDA, MESTRES e DESTINO).
3. `python3 grava.py` grava os mestres sem perda, recortados justo no personagem.
4. `python3 gera_tudo.py posters` gera as imagens paradas.
5. Vídeos (`codec:tamanho:qualidade`), como publicados: `h264:p:25`, `av1:p:43`, `h264:m:28.5`, `av1:m:45`, `h264:g:27`, `av1:g:45`. Ex.: `python3 gera_tudo.py h264:m:28.5`.

Se mudar recorte, tamanho ou duração, atualize também `src/clipes.ts`.
