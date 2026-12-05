# Nessa cidade — Shorts de terror (25s) em animação 3D estilo Roblox

Postagem: 2 por dia, 09:00 e 18:00 (America/Sao_Paulo), canal Cidade Blocolândia.
Voz FIXA: ElevenLabs "Matheus - Friendly and Energetic" (voice_id 36rVQA1AOIPwpA3Hg1tC), modelo eleven_v4, 1 take.

## Como produzir um vídeo
1. Escreva uma história NOVA (confira `historias.json` para não repetir): 6–8 frases curtas, gancho "Nessa cidade, ...", reviravolta no fim. Narração de ~18–22s. Salve como `roteiros/<data>-<HH>.txt` (1 frase por linha). A última frase pode começar com `[whispering]` só no texto enviado ao ElevenLabs — no roteiro.txt fica sem a tag.
2. Escreva `motor/shotsN.js` (próximo número livre): 1 plano por frase (ou divida frases longas via splits). Reaproveite cenários de `motor/sets*.js` (BUILDERS em engine.js); se precisar de cenário novo, crie em `motor/setsN.js` e registre em `engine.js` (builders + FILL). Use `shots5.js` como modelo (helpers dolly/orbit/place). O último plano pode retornar um valor 0–1 para escurecer no fim.
3. Confira os planos: `cd motor && SHOTS=shotsN.js node still.mjs '[0,1,2,...]' 0.6 /tmp/stills` e olhe as imagens (câmera não pode ficar tapada).
4. Narração: ElevenLabs creative_generate_speech (voz acima, generations_count 1), pegue o MP3 com creative_get_generations (full_res_url) e baixe com curl.
5. `./produzir.sh /tmp/prod <shotsN.js> narracao.mp3 roteiros/<...>.txt [splits]` → `/tmp/prod/final.mp4` (25s).
6. Capa: `cd motor && SHOTS=shotsN.js node capa.mjs <plano> <u> "LINHA 1|LINHA 2" ../../fila-nessa/<data>-<HH>.jpg`
7. Copie para `fila-nessa/<data>-<HH>.mp4` e crie `fila-nessa/<data>-<HH>.json` (modelo: 2026-12-05-18.json, status "pronto"); acrescente a história em `historias.json`.

## Dependências
`cd motor && npm ci` (three, playwright, @fontsource/lilita-one), Google Chrome em /usr/bin/google-chrome, ffmpeg, python3 + numpy.
