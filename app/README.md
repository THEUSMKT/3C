# Site da 3C (código-fonte)

A raiz do repositório contém o site pronto (`index.html`, `assets/`, `mascote/`, `marca/`), servido pelo GitHub Pages.
Esta pasta contém o código. Não edite os arquivos da raiz à mão: eles são gerados.

    cd app
    npm install
    npm run dev      # ver no computador
    npm run build    # gera e copia o site pronto para a raiz

- **Destino dos botões** (Instagram, WhatsApp...): `src/config.ts`, constante `LINK_CONTATO`.
- **Fonte dos títulos**: `index.html` carrega a Bamboly Demo; sem ela, entra a Bowlby One (livre, local). Para usar só a Bowlby, apague a linha `db.onlinewebfonts.com`.
- **Mascote**: `public/mascote/*.mp4` (cor em cima, transparência embaixo), desenhado por `src/components/Mascote.tsx`. `mascote-render/` guarda as poses e a adaptação do kit usadas para gerar os clipes.
