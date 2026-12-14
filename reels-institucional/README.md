# VeronaFood — Reels institucional

Vídeo de apresentação da VeronaFood Consultoria para Instagram Reels, com narração, feito em HTML, CSS e GSAP e renderizado quadro a quadro.

**Arquivo final:** [`output/verona-food-reels-45s.mp4`](output/verona-food-reels-45s.mp4)

> **A narração é sintética** (voz neural Francisca). Veja [Narração](#narração) para trocar por uma gravação real.

| | |
|---|---|
| Resolução | 1080 × 1920 (9:16) |
| Duração | 45,000 s, 2.700 quadros |
| Taxa de quadros | 60 fps |
| Vídeo | H.264 High 4.2, yuv420p, CRF 16 |
| Áudio | AAC 48 kHz: narração, base discreta com ducking e efeitos; normalizado a −16 LUFS |

Também há `output/verona-food-reels-45s-sem-audio.mp4`, sem faixa de áudio. A primeira versão, de 15 s sem narração, está em `output/versao-15s/`.

---

## Roteiro

| Tempo | Cena | Narração | Na tela |
|---|---|---|---|
| 0–4 s | Pergunta | "Seu negócio está realmente seguro?" | Linha → cápsula → símbolo; a pergunta, com *seguro?* em itálico. |
| 4–14,5 s | Bárbara | "Conheça Bárbara Pontes, nutricionista e consultora em segurança dos alimentos." "Segurança dos alimentos é coisa séria." | Íris revela a foto, anel QUALIDADE • SEGURANÇA • CONFIANÇA; nome, cargo e frase entram quando são ditos. |
| 14,5–22,5 s | 01 | "Controle de qualidade." "Checklists, temperatura e inspeção, para processos mais seguros." | Checklist marcado em "checklists", termômetro sobe em "temperatura", lupa percorre os itens em "inspeção". |
| 22,5–29,9 s | 02 | "Adequação sanitária." "Documentação e Manual de Boas Práticas: seu negócio preparado." | Documentos em leque e conferidos, manual entra em "Boas Práticas", selo em "preparado". |
| 29,9–36,9 s | 03 | "Equipes capacitadas." "Higiene, uniforme e procedimentos: conhecimento na prática." | Cada item entra e é marcado quando é falado. |
| 36,9–45 s | Assinatura | "Mais segurança. Mais confiança." "VeronaFood Consultoria. Proteja o seu negócio." | Foto, frases, logotipo, perfil, Seguir → Seguindo, "Proteja o seu *negócio.*" |

Nos capítulos, a linha abaixo do título mostra a palavra que está sendo falada (Checklists → Temperatura → Inspeção → Processos mais *seguros.*), para o vídeo funcionar também sem som.

O número 01 → 02 → 03 é um único elemento que conta para cima entre as cenas.

---

## Estrutura

```
index.html            cenas e marcação
style.css             identidade, tipografia e layout
animation.js          timeline GSAP de 45 s e controles de prévia
audio/roteiro.js      textos e tempos da narração (fonte única dos tempos)
audio/guia/           locução guia sintética, um WAV por fala
audio/narracao/       onde entra a gravação final (instruções no LEIA-ME)
audio/locucao_edge.py gera a narração (Francisca); locucao_google.py e locucao_guia.py são alternativas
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
- A prévia toca a narração junto (gravação final, se houver; senão, a guia).

Os controles e as sobreposições não entram no vídeo exportado.

## Renderizar

Requer Node 18+, FFmpeg no PATH e o Chromium do Playwright.

```bash
npm install
npx playwright-core install chromium
npm run render
```

Leva cerca de 8 minutos. Gera os dois MP4 em `output/`. Outras opções:

```bash
node render/render.js --stills 0,900,2699         # PNGs de quadros específicos em output/stills/
node render/render.js --stills 600 --query "render&safe&ig"   # quadro com as áreas de segurança
node render/render.js --audio-only                # refaz só o áudio sobre o vídeo já renderizado
node render/render.js --audio-only --sem-narracao # só trilha e efeitos
python3 render/qa.py output/verona-food-reels-45s.mp4 45   # confere especificação e gera output/qa/contato.png
```

## Editar

- **Textos:** direto no `index.html`. As palavras em itálico serifado estão em `<em class="serif">`.
- **Tempos:** as cenas se ancoram no início de cada fala (`N("05")` em `animation.js` = início da fala 05 em `audio/roteiro.js`). Mudou o tempo de uma fala, a animação acompanha. A duração total vem de `duracao` no roteiro.
- **Cores:** variáveis no topo do `style.css`, tiradas do guia em `VeronaFood_Alimentos/07_Guide`.
- **Foto:** troque `assets/fotos/barbara-pontes.jpg`. O recorte circular está em `.photo-circle img` no `style.css` e assume uma foto de 720 × 1280; com outra proporção, ajuste `left`, `top` e `width` ali.
- **Efeitos sonoros:** as marcações são criadas na timeline com `cue("tipo", segundo, volume)`, então continuam sincronizadas se os tempos mudarem. Os sons são sintetizados pelo FFmpeg em `render/render.js` (`SOUNDS`).

## Narração

A voz do vídeo é sintética: **Francisca** (`pt-BR-FranciscaNeural`), voz neural da Microsoft, em velocidade normal. A Thalita (multilíngue) foi descartada porque lia "Verona" e "Consultoria" em inglês. "Checklists" está escrito como "Tchéquilists" em `texto_fala` para sair em português. Foi gerada com `edge-tts`, que usa o serviço de leitura em voz alta do navegador Edge. Ele é gratuito e não pede chave, mas não é uma API oficial com garantia: o áudio já gerado fica em `audio/guia/` e não depende do serviço.

Para regenerar depois de mudar o texto: `pip install edge-tts soundfile` e `python3 audio/locucao_edge.py [voz] [velocidade]`. O script grava `audio/guia/NN.wav`, avisa se alguma fala passa da janela e regrava em `audio/roteiro.js` as **marcas** (o segundo em que cada palavra-chave é dita). A animação usa essas marcas, então depois de regenerar é preciso renderizar o vídeo de novo.

Alternativas no mesmo formato: `audio/locucao_google.py` (Google Cloud TTS, exige chave de API) e `audio/locucao_guia.py` (Kokoro, modelo aberto, roda offline, menos natural).

Para usar uma gravação real (o ideal é a própria Bárbara), coloque as 11 falas em `audio/narracao/` (textos e tempos em [`audio/narracao/LEIA-ME.md`](audio/narracao/LEIA-ME.md)) e rode `node render/render.js --audio-only`. Com voz gravada, confira se as palavras-chave continuam caindo junto das animações; se não, ajuste as `marcas` no roteiro e renderize de novo.

## Decisões e pendências

- **Sem monograma V.** O briefing pedia que a linha formasse a letra V, mas o guia da marca proíbe monograma V (item 05). A linha se transforma no arco do símbolo oficial.
- **Grafia "VeronaFood".** O logotipo e o site escrevem a marca junta. Por isso o encerramento mostra o logotipo, e não o texto "Verona Food Consultoria" ao lado dele, o que deixaria duas grafias na mesma tela.
- **"Bárbara", com acento**, como no site atual.
- **Música:** não há trilha licenciada no projeto. A base e os efeitos são sintetizados no próprio FFmpeg, sem material de terceiros, e a base abaixa automaticamente sob a voz. Uma música da biblioteca do Instagram pode ser somada na publicação, em volume baixo.
- **Fontes.** Montserrat é a referência do guia. Playfair Display Italic foi escolhida para os destaques serifados, porque o guia não define uma serifada. Ambas são SIL OFL.
- **Conteúdo.** Não há números, certificações, prazos ou resultados no vídeo. O selo da cena 02 é só uma marca de verificação, sem texto, e o termômetro não tem valores.
- **Capa.** O quadro 0 é escuro, porque a linha ainda está entrando. Ao publicar, escolha como capa um quadro a partir de 3 s ou o encerramento.
- **Texto da narração.** Os serviços citados (checklists, controle de temperatura, Manual de Boas Práticas, treinamento) constam nos textos do site neste repositório. Nada de números, prazos ou garantias.
