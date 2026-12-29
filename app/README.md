# Site da 3C (código-fonte)

A raiz do repositório contém o site pronto (`index.html`, `assets/`, `mascote/`, `marca/`), servido pelo GitHub Pages.
Esta pasta contém o código. Não edite os arquivos da raiz à mão: eles são gerados.

    cd app
    npm install
    npm run dev      # ver no computador
    npm run build    # gera e copia o site pronto para a raiz

- **Destino dos botões** (WhatsApp): `src/config.ts`, constante `LINK_CONTATO`. Instagram: `LINK_PERFIL`.
- **Fonte**: Sora (livre, licença OFL), servida pelo próprio site.
- **Abertura**: `src/components/Abertura.tsx`. O mascote entra uma vez por visita (clipe `entrada`), aponta para o cartão e fica no laço (`hero`). O cartão abre os estudos em `Painel.tsx`.
- **Mascote-guia**: `src/components/Guia.tsx`. Um só mascote, num só canvas, numa camada por cima da página. Ele salta entre os lugares marcados com `Pouso.tsx` (0 abertura, 1 a 4 passos, 5 contato); cada destino tem um clipe `salto-*` que termina na pose em que o laço do destino começa. `src/guia.ts` liga botões, cenas e guia. Com movimento reduzido, sem vídeo ou sem WebGL, cada lugar mostra a imagem parada.
- **Passos**: `src/components/Caminho.tsx` (barra de progresso, "Próximo") e `Significado.tsx` (conteúdo dos quatro passos).
- **Mascote**: `public/mascote/` tem cada clipe em 3 tamanhos, em H.264 e AV1 (cor à esquerda, transparência à direita). `src/clipes.ts` escolhe o tamanho pelos pixels reais da tela. Para regravar, ver `mascote-render/`.
- **Animação da marca**: `src/components/Simbolo.tsx`, feita em código com o desenho oficial recortado em vetor (`marca-recorte/`).
- **Parede de sites (Criar)**: `src/components/Vitrine.tsx` com as páginas de `public/sites/`. Ver `sites-render/`.
- **Parede de conversas (Converter)**: `src/components/Conversas.tsx`; as falas ficam na lista CONVERSAS. As duas paredes usam o motor `src/parede.ts`.
- **Estudos (painel da abertura)**: `src/components/Estudos.tsx`, com fonte, ano e link de cada número, dentro do carrossel `Carrossel.tsx`.
- **Sócios**: `src/components/Equipe.tsx` com as fotos de `public/equipe/` (3:4, sem metadados). Os originais não ficam aqui: o repositório é público.
