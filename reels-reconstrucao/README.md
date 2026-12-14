# Verona Food · Reels reconstruído (25 s)

É uma peça publicitária vertical para o Instagram Reels, feita em HTML, CSS e GSAP e renderizada quadro a quadro em MP4.

- **Vídeo final:** `output/verona-food-reels-25s.mp4`, em 1080×1920, 60 fps, H.264 com áudio AAC, 25,000 s.
- **Versão sem áudio:** `output/verona-food-reels-25s-sem-audio.mp4`.
- **Vídeo anterior:** a versão de 45 s continua intacta em `../reels-institucional/`, para comparação.

Documentação:
- [`docs/STORYBOARD.md`](docs/STORYBOARD.md): cena a cena, com tempo, composição, texto, narração, movimento e som.
- [`docs/RELATORIO.md`](docs/RELATORIO.md): o que mudou e por quê, os testes feitos e as limitações.
- [`docs/CREDITOS.md`](docs/CREDITOS.md): origem e licença de cada imagem, fonte e áudio.
- `docs/quadros/`: quadros principais, simulação da interface do Reels e o comparativo entre a versão antiga e a nova.

## Estrutura

```
index.html            cenas e camadas
style.css             grade (margem 90 px), tipografia e composições
animation.js          timeline GSAP única e determinística; prévia com controles
audio/roteiro.js      falas e marcas de palavra: fonte única de tempo
audio/locucao.py      gera a narração (edge-tts, voz Francisca) e as marcas
audio/trilha.py       trilha original sintetizada, 120 BPM
audio/voz/            narração gerada; audio/narracao/NN.wav, se existir, tem prioridade
assets/fotos/         fotos já tratadas e o recorte da Bárbara
tools/                preparo das imagens, folhas de quadros e comparativo
render/render.js      render quadro a quadro (Playwright → FFmpeg) e mixagem
render/qa.py          checagem técnica do MP4
render/areas.js       checa se o texto fica na área segura e fora dos ícones do Instagram
```

## Uso

```bash
npm install
```

```bash
node render/render.js
```

`render/render.js` gera o vídeo completo e a versão sem áudio, em cerca de 4 minutos. Outros comandos:

```bash
node render/render.js --stills 150,600,1499
```

```bash
node render/render.js --stills 150 --query "render&ig"
```

```bash
node render/render.js --audio-only
```

```bash
python3 render/qa.py output/verona-food-reels-25s.mp4 25
```

```bash
node render/areas.js 150,600,900,1499
```

Na ordem:
1. exporta quadros em PNG;
2. exporta o quadro com a interface do Reels simulada;
3. refaz só o áudio, por exemplo depois de gravar uma narração humana;
4. faz a checagem técnica;
5. confere a área segura.

**Prévia:** abra `index.html` num servidor local, por exemplo `npx http-server`. Ela tem os botões Reproduzir/Pausar e Reiniciar, uma barra de tempo, as setas do teclado (← → avançam um quadro; com Shift, 1 s) e opções para mostrar as áreas de segurança e a interface do Reels. Os controles nunca aparecem no MP4, porque o render usa `?render`.

**Para trocar a narração:**
1. Edite os textos em `audio/roteiro.js`.
2. Rode `python3 audio/locucao.py`; ele mede cada fala e regrava as marcas de palavra.
3. Rode `node render/render.js`.

Para usar uma locução humana, grave `audio/narracao/01.wav` … `08.wav`, com os mesmos textos e tempos de entrada, e rode `--audio-only`.
