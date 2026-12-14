# VeronaFood — Reels institucional

Vídeo de apresentação da VeronaFood Consultoria para Instagram Reels, feito em HTML, CSS e GSAP e renderizado quadro a quadro.

**Arquivo final:** [`output/verona-food-reels.mp4`](output/verona-food-reels.mp4)

| | |
|---|---|
| Resolução | 1080 × 1920 (9:16) |
| Duração | 15,000 s, 900 quadros |
| Taxa de quadros | 60 fps |
| Vídeo | H.264 High 4.2, yuv420p, CRF 16 |
| Áudio | AAC 48 kHz, −16 LUFS integrado, pico −1,2 dBFS |

Também há `output/verona-food-reels-sem-audio.mp4`, sem faixa de áudio, para postar com uma música da biblioteca do Instagram.

---

## Roteiro

| Tempo | Cena | O que acontece |
|---|---|---|
| 0–2 s | Pergunta | Uma linha atravessa a tela, vira cápsula e se transforma no arco do símbolo; talheres e folha completam a marca. "Seu negócio está realmente *seguro?*" |
| 2–5 s | Bárbara | Cortina vinho, íris revela a foto, anel QUALIDADE • SEGURANÇA • CONFIANÇA gira; nome, cargo e "Segurança dos alimentos é *coisa séria.*" |
| 5–7 s | 01 | A íris da foto fecha e a cena 01 abre do mesmo ponto. Prancheta com checklist, lupa de inspeção e termômetro subindo até a faixa de controle. |
| 7–9 s | 02 | Documentos em leque, itens conferidos, Manual de Boas Práticas e selo de verificação. |
| 9–11 s | 03 | Higiene das mãos, uniforme e touca, procedimentos padrão, conferidos um a um. |
| 11–15 s | Assinatura | Íris vinho, foto, "Mais *segurança*. Mais *confiança*.", logotipo, perfil, botão Seguir → Seguindo, "Proteja o seu *negócio.*" Logotipo na tela desde 12,5 s; composição completa de 14,1 s ao fim. |

O número 01 → 02 → 03 é um único elemento que conta para cima entre as cenas.

---

## Estrutura

```
index.html            cenas e marcação
style.css             identidade, tipografia e layout
animation.js          timeline GSAP de 15 s e controles de prévia
assets/fotos/         foto da Bárbara (original, sem edição)
assets/logos/         logos do pacote VeronaFood_Alimentos (versão champagne)
assets/fonts/         Montserrat e Playfair Display Italic (SIL OFL) em woff2
vendor/gsap/          GSAP 3.15.1, CustomEase, DrawSVG e MorphSVG, locais
render/render.js      renderização (Playwright) e codificação (FFmpeg)
render/qa.py          controle de qualidade do MP4
output/               vídeos finais
```

## Pré-visualizar

Abra `index.html` no Chrome. Não precisa de servidor.

- **Reproduzir / Pausar / Reiniciar** e a barra de tempo controlam a timeline.
- Espaço reproduz e pausa; ← e → andam um quadro; com Shift, um segundo.
- **Áreas de segurança** mostra as margens do Reels (100 px à esquerda, 180 px à direita, 250 px no topo, 400 px na base).
- **Interface do Reels** sobrepõe uma simulação dos botões e da legenda do Instagram.
- `index.html?f=600&ig` abre direto no quadro 600 com a simulação ligada.

Os controles e as sobreposições não entram no vídeo exportado.

## Renderizar

Requer Node 18+, FFmpeg no PATH e o Chromium do Playwright.

```bash
npm install
npx playwright-core install chromium
npm run render
```

Leva cerca de 3 minutos. Gera os dois MP4 em `output/`. Outras opções:

```bash
node render/render.js --stills 0,300,899          # PNGs de quadros específicos em output/stills/
node render/render.js --stills 600 --query "render&safe&ig"   # quadro com as áreas de segurança
node render/render.js --audio-only                # refaz só o áudio sobre o vídeo já renderizado
python3 render/qa.py output/verona-food-reels.mp4 # confere especificação e gera output/qa/contato.png
```

## Editar

- **Textos:** direto no `index.html`. As palavras em itálico serifado estão em `<em class="serif">`.
- **Tempos:** cada chamada da timeline em `animation.js` termina com o segundo em que começa. A duração total é travada em 15 s pela última linha (`tl.set({}, {}, DURATION)`).
- **Cores:** variáveis no topo do `style.css`, tiradas do guia em `VeronaFood_Alimentos/07_Guide`.
- **Foto:** troque `assets/fotos/barbara-pontes.jpg`. O recorte circular está em `.photo-circle img` no `style.css` e assume uma foto de 720 × 1280; com outra proporção, ajuste `left`, `top` e `width` ali.
- **Efeitos sonoros:** as marcações são criadas na timeline com `cue("tipo", segundo, volume)`, então continuam sincronizadas se os tempos mudarem. Os sons são sintetizados pelo FFmpeg em `render/render.js` (`SOUNDS`).

## Decisões e pendências

- **Sem monograma V.** O briefing pedia que a linha formasse a letra V, mas o guia da marca proíbe monograma V (item 05). A linha se transforma no arco do símbolo oficial.
- **Grafia "VeronaFood".** O logotipo e o site escrevem a marca junta. Por isso o encerramento mostra o logotipo, e não o texto "Verona Food Consultoria" ao lado dele, o que deixaria duas grafias na mesma tela.
- **"Bárbara", com acento**, como no site atual.
- **Música:** não há trilha licenciada no projeto. O áudio tem só efeitos e uma base discreta, sintetizados no próprio FFmpeg, sem material de terceiros. Para música, use a versão sem áudio e escolha uma faixa da biblioteca do Instagram, ou substitua a base por uma faixa licenciada.
- **Fontes.** Montserrat é a referência do guia. Playfair Display Italic foi escolhida para os destaques serifados, porque o guia não define uma serifada. Ambas são SIL OFL.
- **Conteúdo.** Não há números, certificações, prazos ou resultados no vídeo. O selo da cena 02 é só uma marca de verificação, sem texto, e o termômetro não tem valores.
- **Capa.** O quadro 0 é escuro, porque a linha ainda está entrando. Ao publicar, escolha como capa um quadro a partir de 1,5 s ou o encerramento.
