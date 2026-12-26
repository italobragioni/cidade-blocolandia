# E se fosse assim? (@esenaoe): Shorts diários

Canal do Italo Bragioni no YouTube (channel ID `UCz8Gn_RSFvBNfg_bEBMpkFg`). 1 Short por dia, público às 10:00 (America/Sao_Paulo).
Pastas: `fila/` (vídeo, capa e json de cada Short), `temas.json` (ordem dos temas), `motor/` (animação), `motor/ep/02.js` + `motor/audio/02.py` (episódio modelo completo).
Repositório público: nunca grave tokens, senhas ou links assinados. Só a branch `e-se-fosse-assim`; nunca `main` nem `videos-diarios`.

## Regras do Italo
- Só os temas de `temas.json`, na ordem (são os temas do canal que ele escolheu como modelo). Não inventar tema.
- Roteiro, cenas e personagens são NOSSOS: não copiar roteiro, boneco, cenas nem áudio de outro canal; nenhum personagem ou marca conhecidos.
- Tudo com cara de Brasil (padaria, feira, caramelo, vó, laje, chinelo). Humor universal, que funcione dublado.
- Sem legenda e sem palavras na tela: só números e ícones. Nada de nota/logotipo real.
- Voz: ElevenLabs, voice_id `36rVQA1AOIPwpA3Hg1tC` (Matheus), `eleven_v4`, `generations_count: 1`. UMA geração por vídeo (~850 créditos). Voz por código é só guia de sincronia.
- Zero créditos de vidIQ. Imagem, música e efeitos: tudo por código.
- Sem violência, sangue, susto pesado, romance entre menores ou coisa perigosa fácil de imitar.

## Receita (40 a 50 s)
1. Primeira frase: "E se ...?" com ação forte já no quadro 0. 750 a 870 caracteres no total; frases curtas; tags em inglês só de emoção: `[excited]`, `[softly]`, `[mischievously]`.
2. Três situações que pioram, cada uma com piada visual concreta e números. Contraste (enorme e minúsculo, rápido e lento).
3. Aos ~65%, virada de carinho (normalmente com a vó).
4. Última frase incompleta que emenda na primeira ("Só que... E você pensa..."): loop.
5. ~25 planos, corte a cada 1 a 3 s. Cada plano mostra exatamente o que a frase diz. Troque pelo menos 2 cenários por vídeo; crie cenário ou objeto novo quando o tema pedir (mar, laje, sala etc.) em `set.js`/`lib.js`, no mesmo traço.

## Passo a passo
```
./motor/instalar.sh                       # sessão nova (~1 min)
mkdir -p motor/out/NN; motor/out/NN/roteiro.txt   # as mesmas palavras da narração, UMA frase por linha, sem tags
# gere a voz (creative_generate_speech), pegue o link com creative_get_generations
./motor/narracao.sh NN "URL_DO_MP3"      # imprime início e fim de cada frase; use esses tempos
# escreva motor/ep/NN.js (copie a estrutura de 02.js: C, D, capa, CAPA) e motor/audio/NN.py
node motor/run.mjs NN still mid .6       # 1 quadro por plano em /tmp/still; monte uma folha com montage e OLHE
node motor/run.mjs NN still 3.2,9.6      # tempos avulsos
./motor/montar.sh NN                     # ~10 min: motor/out/NN/final.mp4 e capa.jpg
```
Comandos longos: rode em segundo plano se passar de 10 min. Vídeo final: 1080×1920, 30 fps, até ~95 MB (limite do GitHub: 100 MB).

## Motor
- Plano: `{t, set, cam, d(t,p,Q,z)}`. `mv:1` = câmera 3D anda (1 fundo por quadro, ~1 s cada; use em 6 a 8 planos). `zm:[1,1.12]` = zoom barato. `blur:[8,.012]` velocidade. `ref:1` reflexo (d devolve o y do pé). `quente`, `foco`, `cl`.
- `Q.at(x,z,altura)` dá {x,y,s} de um personagem no chão; `Q.pj(x,y,z)` projeta um ponto 3D na tela.
- Cenários: `bairro`, `feira`, `quarto`, `escola`. Câmeras prontas: `RUA(z,d)`, `PAD`, `PORTAO`, `CAMA`, `CAM2` (mostra o criado-mudo), `ESCO`.
- Elenco: `eu` (o menino do "?"), `vo`, `padeiro`, `colega[]`, `caramelo({deita:1})`. Expressões: `e`: '' | feliz | sust | meio | dorme; `m`: meio | ri | o | reta; `br` sobrancelha; `face` −1 a 1; `look:[x,y]`; `back:1` de costas. Mãos: `hl`, `hr`. `par(a,b)` = mãos dadas. Movimento: `corre(t,v)`, `anda(t,v)`.
- Efeitos: linhas, po, fumaca, chama, estrela, gota, coracao. `botao` é do tema velocidade, não repita.

## Erros que já aconteceram (confira sempre)
- Objeto fora do quadro ou cortado; braço tapando o que importa; mãos dadas que não se tocam; cor clara estourada; cenário acabando na borda de baixo; personagem atrás do balcão baixo demais.
- Olhe também uma folha do vídeo pronto (`fps=1.5`) e quadros seguidos dos movimentos rápidos.
- Capa: rosto grande e expressivo, um objeto/numero gigante no topo, cores fortes, sem palavras.

## JSON da fila (`fila/NN-slug.json`)
tema, slug, data (dia da postagem), status (`pronto` | `agendado` | `pausado`), titulo (pergunta "E se...?" + 1 emoji, até 70 caracteres), descricao (gancho, pergunta para comentar, convite para se inscrever, 5 hashtags com #shorts), tags, video, capa, youtube_id.
