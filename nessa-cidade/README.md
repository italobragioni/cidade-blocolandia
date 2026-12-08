# Nessa cidade: Shorts de terror em animação 3D estilo Roblox

Postagem: 2 por dia, 09:00 e 18:00 (America/Sao_Paulo), canal Cidade Blocolândia.
Voz FIXA: ElevenLabs "Matheus - Friendly and Energetic" (voice_id 36rVQA1AOIPwpA3Hg1tC), modelo eleven_v4, 1 take.

## Receita de retenção (tirada dos virais "A cidade dos monstros", "Achado não é roubado", "O meu avô")
Meta: assistirem até o fim e o vídeo dar replay (loop). Regras obrigatórias:

1. **Gancho em 1 segundo.** A 1ª frase é "Nessa cidade, <regra absurda e concreta>" (ex.: "todo mundo é monstro... menos eu", "achado não é roubado", "o meu avô tem cem cicatrizes"). A voz começa no 0,0s (o produzir.sh corta o silêncio inicial) e o 1º plano já mostra a coisa estranha em close, com movimento. Nada de plano aberto parado no início.
2. **Mundo com detalhes específicos.** 1–2 detalhes concretos e engraçados do dia a dia da regra (a diretora roxa do tamanho de um armário, o almoço de sexta, a máscara pendurada atrás da porta). Narrador criança, 1ª pessoa, frases curtas e faladas.
3. **Uma virada que muda tudo.** A penúltima frase revela o que estava escondido e muda o sentido da 1ª frase (o monstro era outro, quem parecia vilão protegia, o narrador era o diferente).
4. **Final em loop.** A última frase fica incompleta e emenda na 1ª: "E é por isso que..." → "Nessa cidade, ...". Sem tela preta, sem "se inscreve" falado; o vídeo termina 0,4s depois da última palavra.
5. **Corte a cada ~1,5–2,5s.** Nenhum plano passa de 2,6s (só o da revelação pode ter até 3s). Use splits para abrir planos no meio da frase. Alterne close de rosto/expressão, plano aberto e detalhe.
6. **Legenda palavra por palavra** (automática no timeline.py), no meio da tela.
7. **Duração: 20–30s** (6–9 frases). Quanto mais curto com a mesma história, maior a retenção.
8. **Rostos expressivos**: medo (scared/cry), raiva, sorriso estranho. O monstro aparece de verdade na revelação, grande e perto da câmera.

### Título
Formato dos virais: curto, misterioso, sem entregar a virada, + "| animação roblox". 2–6 palavras + 1 emoji.
Ex.: "Os cachorros sabiam 😱 | animação roblox", "A cidade dos monstros 👹 | animação roblox", "Ninguém dorme aqui 😨 | animação roblox".
Descrição: 1 linha de gancho + "👉 Se inscreve pra ouvir a próxima história de Nessa cidade." + #shorts #terror #historiasdeterror #animacao #roblox #nessacidade

### Capa (capa.mjs) — estilo chamativo, obrigatório
O capa.mjs já aplica: cores fortes, vinheta vermelha, texto GIGANTE (linha 1 branca, linha 2 amarela com brilho vermelho) e, se receber alvo, círculo vermelho + seta no monstro. Modelos: `fila-nessa/2026-12-0*-capa2.jpg`.
1. Escolha o quadro mais forte: monstro GRANDE e de frente (olhos/dentes visíveis), de preferência com o rosto assustado do narrador junto. Use `still.mjs` nos últimos planos para comparar.
2. Texto: 2 linhas, 2–4 palavras no total, curiosidade/proibição sem spoiler ("NÃO MEXA / NOS SAPATOS", "ELE NÃO É / IMAGINÁRIO...", "OS CACHORROS / SABIAM..."). O texto fica no topo; se o rosto do monstro estiver no terço de cima do quadro, use `TEXTO=baixo`.
3. Gere sem alvo: `SHOTS=shotsN.js node capa.mjs <plano> <u> "LINHA 1|LINHA 2" /tmp/capa.jpg - <zoom> <centroX,centroY>` (zoom 1.1–1.2; centro = onde está o monstro no quadro original).
4. Olhe a imagem, meça onde está o ROSTO do monstro na capa (x,y de 0 a 1) e gere de novo passando esse alvo no lugar do "-". Confira que o círculo caiu nos olhos/boca do monstro, que a seta não cobre o texto e que nada importante foi cortado. Corrija até ficar certo.
5. Salve em `fila-nessa/<SLOT>.jpg` e grave no json `capa_params` (plano, u, texto, alvo, texto_pos, zoom, centro).

## Como produzir um vídeo
1. Escreva uma história NOVA seguindo a receita (confira `historias.json` para não repetir premissa nem monstro). Salve em `roteiros/<data>-<HH>.txt` (1 frase por linha, sem tags). No texto mandado ao ElevenLabs pode usar tags como `[whispering]` na revelação.
2. Escreva `motor/shotsN.js` (próximo número livre), 1 plano por trecho, na mesma ordem dos trechos definidos pelas frases + splits. Reaproveite cenários de `motor/sets*.js` (BUILDERS em engine.js); se precisar de cenário novo, crie `motor/setsN.js` e registre em `engine.js` (builders + FILL). Modelo: `shots6.js`.
3. Confira os planos: `cd motor && SHOTS=shotsN.js node still.mjs '[0,1,2,...]' 0.6 /tmp/stills` e olhe as imagens (câmera não pode ficar tapada, personagem cortado nem cena vazia). Corrija e confira de novo.
4. Narração: ElevenLabs creative_generate_speech (voz acima, generations_count 1, UMA chamada), pegue o MP3 com creative_get_generations (full_res_url) e baixe com curl.
5. `./produzir.sh /tmp/prod <shotsN.js> narracao.mp3 roteiros/<...>.txt "<splits>"` → `/tmp/prod/final.mp4`. O script imprime a duração de cada plano: se algum passar de 2,6s, acrescente um split e um plano.
6. Capa: `cd motor && SHOTS=shotsN.js node capa.mjs <plano> <u> "LINHA 1|LINHA 2" ../../fila-nessa/<data>-<HH>.jpg`
7. Copie para `fila-nessa/<data>-<HH>.mp4` e crie `fila-nessa/<data>-<HH>.json` (modelo: 2026-12-05-18.json, status "pronto"); acrescente a história em `historias.json`.

## Dependências
`cd motor && npm ci` (three, playwright, @fontsource/lilita-one), Google Chrome em /usr/bin/google-chrome, ffmpeg, python3 + numpy.
