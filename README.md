# Vídeos diários — Cidade Blocolândia

Branch só da automação de Shorts ("X vs Y" na escada). Não mexe no site (branch `main`).

- `gerador/gerar.py [AAAA-MM-DD]` — gera o vídeo do dia (padrão: amanhã) em `fila/`.
- `gerador/temas.json` — lista de duelos (perde / vence / frase). Edite à vontade.
- `gerador/estado.json` — próximo tema a usar.
- `fila/AAAA-MM-DD.mp4|json` — vídeo e metadados; `status` vira `publicado` após o post das 9h.

Dependências: `pip install pycairo numpy`, `ffmpeg`, fonte Montserrat.
