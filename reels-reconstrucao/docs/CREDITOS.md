# Créditos e licenças

## Fotografias de cozinha (Pexels)

As fotos de cozinha vêm do Pexels e estão sob a [Licença Pexels](https://www.pexels.com/license/):
- uso comercial gratuito, com modificação permitida e sem atribuição obrigatória;
- é proibido vender a foto sem alteração e sugerir que as pessoas fotografadas endossam o produto.

São **imagens ilustrativas**: não mostram clientes nem trabalhos reais da Verona Food, e não devem ser apresentadas como tal, nem na legenda do post. O nome do fotógrafo de cada foto está na página dela.

Todas passaram por recorte 9:16 e por uma gradação de cor comum (`tools/preparar_imagens.py`).

| Arquivo no projeto | Uso no vídeo | Pexels |
|---|---|---|
| `cozinha.jpg` | Gancho; fundo da autoridade e da conversão | https://www.pexels.com/photo/6375558/ |
| `temperatura.jpg` | Problema: temperatura | https://www.pexels.com/photo/32673814/ |
| `higiene.jpg` | Problema: higiene | https://www.pexels.com/photo/545013/ |
| `armazenamento.jpg` | Problema: armazenamento | https://www.pexels.com/photo/12193823/ |
| `manipulacao.jpg` | Problema: manipulação | https://www.pexels.com/photo/15476266/ |
| `qualidade.jpg` | Controle de qualidade | https://www.pexels.com/photo/6755611/ |
| `sanitaria.jpg` | Adequação sanitária | https://www.pexels.com/photo/8629127/ |
| `equipe.jpg` | Equipes capacitadas | https://www.pexels.com/photo/28805273/ |

Para regerar as fotos: baixe os originais com o comando abaixo (um arquivo por ID da tabela), salvando como `orig_<id>.jpg` numa pasta, e rode `python3 tools/preparar_imagens.py <pasta>`.

```bash
curl -o orig_<id>.jpg "https://images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg"
```

## Material da Verona Food

- `barbara-pontes.jpg`: a foto real fornecida, com 720×1280 px.
  - `barbara-recorte.png` é o recorte dela, feito com rembg (modelo `u2net_human_seg`). O rosto e a aparência não foram alterados; só o fundo foi removido.
  - Dois resíduos de fundo foram apagados à mão: um ao lado da orelha e outro no braço, no canto inferior.
- Logotipo: `horizontal_cream.svg`, o arquivo oficial de `VeronaFood_Alimentos/01_Logos`, usado sem alteração.

## Tipografia

Montserrat (fonte de referência do guia da marca) e Playfair Display Italic, ambas sob a licença SIL Open Font License (veja `assets/fontes/LICENSE-*.txt`).

## Áudio

- **Trilha e efeitos:** foram sintetizados neste projeto (`audio/trilha.py` e `render/render.js`), sem amostras de terceiros.
- **Narração:** voz neural pt-BR **Francisca**, da Microsoft, gerada com a ferramenta `edge-tts`.
  - É uma voz sintética genérica; não é a voz da Bárbara nem imita a dela.
  - O serviço é gratuito, mas não é uma API oficial com termos de uso comercial publicados. Para veiculação paga, o mais seguro é trocar por locução humana: basta pôr os arquivos em `audio/narracao/NN.wav`.
