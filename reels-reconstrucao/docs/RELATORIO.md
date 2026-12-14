# Relatório · Reconstrução do Reels Verona Food

## Resultado

- **Arquivos:**
  - `output/verona-food-reels-25s.mp4`: 1080×1920, 60 fps, 1500 quadros, 25,000 s, H.264 High/yuv420p, AAC 48 kHz, 14 MB.
  - Versão sem áudio: `output/verona-food-reels-25s-sem-audio.mp4`.
- **Original preservado:** o vídeo de 45 s continua em `../reels-institucional/output/`.
- **Comparativo visual:** `docs/quadros/comparativo-original-x-nova.jpg`.

## Diagnóstico do original e o que mudou

| Problema no original | Causa | Na nova versão |
|---|---|---|
| Cara de apresentação | Os três capítulos tinham a mesma estrutura (número 01/02/03, título, ícone desenhado) | Cada serviço tem composição própria: foto sangrada escura (qualidade), divisão clara com painel creme (sanitária) e tríptico em colunas (equipes). Os números foram removidos. |
| Ilustrações com cara de interface | Prancheta, termômetro, selo e cards com check feitos em SVG | Fotografia real de cozinha profissional em todas as cenas de serviço. Nenhum ícone, card ou checklist. |
| Abertura sem impacto, tema tardio | Fundo liso; a pergunta genérica ("Seu negócio está realmente seguro?") entrava depois do símbolo | A cozinha em tela cheia e a pergunta específica ("…preparado para uma **fiscalização?**") estão legíveis no quadro 0. Ninguém espera uma vinheta. |
| Faltava o problema | O roteiro ia direto da pergunta para a apresentação | Nova cena: quatro cortes na batida (temperatura, higiene, armazenamento, manipulação) com "Pequenas falhas. Grandes consequências.", sem números nem alegações. |
| Pouco protagonismo da Bárbara | Foto num círculo pequeno com texto giratório | Recorte da foto real ocupando cerca de 60 % do quadro, em três planos de profundidade (texto de fundo, pessoa, nome), com luz e cor coerentes. Círculos, anéis e molduras saíram. |
| Ritmo lento e previsível | 45 s, pausas longas, entradas iguais em todas as cenas | 25 s, trilha a 120 BPM com todos os cortes na batida, e uma curva de animação para cada função (texto, câmera, transição, saída). |
| Transições de slide | Cortina e troca de fundo | Transições conectadas. Na saída do gancho, a tela se recolhe até virar a janela da cena seguinte. A janela se expande e vira o fundo da Bárbara. Uma faixa rosé cobre o corte. Um painel sobe e empurra a cena. As colunas entram e saem em direções alternadas. |
| Fechamento fraco para conversão | Simulava um clique em "Seguir" | CTA comercial "Agende sua consultoria" em barra creme, logo oficial grande, @ e site. Sem simulação de clique. A seta só acena. |
| Espaços vazios sem função | Cards centralizados com sobras | Grade com margem de 90 px e coluna editorial alinhada à esquerda. Os vazios são intencionais: céu da cozinha no gancho, faixa da interface do Instagram. |

## Direção de arte

- **Grade:**
  - margem lateral de 90 px;
  - texto entre x 90 e 990 (os ícones do Instagram começam em x≈978);
  - texto entre y 250 e 1570;
  - composição assimétrica, ancorada à esquerda.
- **Tipografia:** Montserrat 700/800 (títulos com tracking de −0,035 a −0,05 em) e Playfair Display Italic 600 para a palavra de ênfase de cada cena (fiscalização, consequências, qualidade, sanitária, capacitadas, confiança).
  - Mantive a Montserrat em vez da Manrope sugerida no brief, porque o guia oficial da marca (`VeronaFood_Alimentos/07_Guide`) define a Montserrat como fonte de referência.
  - São duas famílias, como pedido.
- **Cor:**
  - vinho #6E0F2A, creme #F5EDE4 e preto quente #140D0F;
  - rosé #CE8189, o valor do brief. Sobre o vinho, o rosé oficial #B86A7A dá contraste de 3,05:1, no limite do mínimo de 3:1 para texto grande; o #CE8189 dá 4,04:1, e "Mais confiança." é texto sobre vinho.
  - Todas as fotos passam pela mesma gradação: saturação a 78 %, curva em S, sombras puxadas para o vinho e altas luzes para o creme.
- **Movimento:**
  - Usados: revelação de texto por máscara, match cut por máscara (clip-path), wipe, entradas escalonadas, paralaxe (cena 03 e colunas), movimento de câmera (Ken Burns em todas as fotos), soco de câmera em "fiscalização", desfoque de movimento nas colunas, ultrapassagem leve na seta do CTA e grão de filme sutil.
  - Deixados de fora de propósito: morph de formas e track matte em texto. Não acrescentavam informação e disputariam atenção num vídeo de 25 s.

## Áudio

- **Trilha:** original, sintetizada em `audio/trilha.py` (120 BPM, lá menor) e estruturada pelas cenas:
  - pulso e subida no gancho;
  - bateria na cena do problema;
  - recuo para pad e piano na apresentação da Bárbara;
  - groove completo nas soluções;
  - resolução em dó maior no fechamento.
- **Efeitos:** whooshes e impactos discretos nas transições.
- **Narração:** voz neural pt-BR Francisca, a mesma aprovada na versão anterior.
- **Mixagem:** a trilha abaixa sob a voz (ducking) e o volume foi normalizado para −16,3 LUFS integrado, com pico de −4,4 dBFS.
- **Sem som:** todo o texto falado também está na tela, como manchete, então o vídeo se entende mudo.

## Testes executados (evidências)

1. **Checagem técnica do MP4** (`render/qa.py`, saída completa em `docs/qa-render.txt`):
   - codec, pix_fmt, resolução, fps, 1500 quadros, 25,000 s e áudio de 25,000 s: OK;
   - nenhum quadro uniforme (preto ou vazio);
   - os saltos entre quadros foram conferidos um a um: são os cortes secos intencionais (3, 4, 5 e 6 s) e movimentos rápidos de transição.
   - Um salto não intencional em 15,68 s (sombra aparecendo de uma vez) foi encontrado e corrigido.
2. **Volume** (filtro ebur128 do FFmpeg): −16,3 LUFS, LRA 2,1 LU, pico −4,4 dBFS.
3. **Área segura** (`render/areas.js`, posição real de cada texto renderizado): todo texto assentado fica dentro de x 90–990 e y 250–1570 e fora da coluna de ícones. A ferramenta encontrou três problemas, todos corrigidos:
   - a segunda linha da cena 02 e o cargo da Bárbara invadiam a faixa inferior;
   - "fiscalização?" chegava perto dos ícones.
4. **Simulação da interface do Reels** (`docs/quadros/simulacao-interface-reels.jpg`). Ela levou a duas correções:
   - o painel creme da cena "Adequação sanitária" deixava ilegíveis o nome do perfil e a legenda do Instagram; agora ele termina acima dessa faixa;
   - "Pequenas falhas." encostava no primeiro ícone.
5. **Revisão de quadros:** folhas de quadros de todas as cenas e transições, revisadas a cada rodada. Os principais estão em `docs/quadros/`.
   - Corrigidos por essa revisão: quadro 0 preto, faixa de transição presa sobre a tela, foto de higiene deslocada, topo de letra escapando da máscara e logo pequeno demais (o SVG tem 20 % de margem interna).
6. **Ortografia:** todos os textos da tela foram revisados (acentos: fiscalização, consequências, Bárbara, Adequação, sanitária, Documentação, Práticas, negócio).

## Limitações e materiais indisponíveis

- **Fotos de cozinha:** a Verona Food não tem fotos ou vídeos próprios de cozinha no projeto. Usei fotos do Pexels (licença com uso comercial livre), tratadas com cor única. São ilustrativas e não devem ser apresentadas como clientes ou trabalhos da Verona. Com fotos reais, o vídeo ganha credibilidade: é só substituir os arquivos de `assets/fotos/` com os mesmos nomes.
- **Foto da Bárbara:**
  - É uma selfie de 720×1280 px, ampliada cerca de 1,5× no vídeo, então fica um pouco macia em telas grandes.
  - O recorte automático foi bom no rosto e no cabelo. Dois resíduos de fundo foram apagados à mão.
  - O recorte não altera a aparência dela.
  - Uma foto profissional em alta resolução melhoraria muito a cena de autoridade.
- **Sem filmagem:** o brief admitia foto ou filmagem. Usei fotos com movimento de câmera, porque não havia vídeo licenciado acessível neste ambiente.
- **Trilha:** é sintetizada por código. Cumpre ritmo e estrutura, mas não tem a riqueza de uma trilha produzida. Para veicular, vale licenciar uma faixa de biblioteca (Artlist, Epidemic etc.) a 120 BPM. Os cortes já estão nas batidas.
- **Voz:**
  - É sintética, gerada por um serviço da Microsoft sem termos comerciais publicados.
  - Não é a voz da Bárbara e não a imita.
  - Para anúncio pago, recomendo locução humana: grave em `audio/narracao/` e rode `--audio-only`.
- **Avaliação audiovisual:** não consigo assistir nem ouvir o vídeo em tempo real. A fluidez foi verificada pela diferença entre quadros consecutivos e pela revisão de quadros. A sincronia foi verificada pelos tempos de cada palavra que o serviço de voz informa. O áudio foi verificado por medições de volume. A simulação de smartphone foi feita com a sobreposição da interface do Reels, não num aparelho. **Recomendo assistir no celular antes de publicar.**
