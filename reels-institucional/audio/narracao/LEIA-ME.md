# Gravação final da narração

Coloque aqui um arquivo WAV por fala, com o número do trecho: `01.wav`, `02.wav` … `11.wav`.
Quando um arquivo existe aqui, ele substitui a locução guia (`audio/guia/`) na prévia e no render.

Depois de copiar os arquivos, refaça só o áudio (não precisa renderizar o vídeo de novo):

```bash
node render/render.js --audio-only
```

O script lista cada fala e avisa se alguma passa do tempo disponível.

## Como gravar

- Um arquivo por fala, sem silêncio no começo (corte rente ao início da voz) e com no máximo 0,2 s no fim.
- WAV mono ou estéreo, 44,1 ou 48 kHz, 24 ou 16 bits. Ambiente silencioso, sem música.
- Cada fala tem uma janela de tempo (coluna "máx."): ela precisa caber ali. Fale num ritmo natural; se sobrar tempo, não tem problema.

| Nº | Texto | máx. |
|---|---|---|
| 01 | Seu negócio está realmente seguro? | 3,1 s |
| 02 | Conheça Bárbara Pontes, nutricionista e consultora em segurança dos alimentos. | 6,9 s |
| 03 | Segurança dos alimentos é coisa séria. | 3,5 s |
| 04 | Controle de qualidade. | 1,8 s |
| 05 | Checklists, temperatura e inspeção, para processos mais seguros. | 5,8 s |
| 06 | Adequação sanitária. | 2,0 s |
| 07 | Documentação e Manual de Boas Práticas: seu negócio preparado. | 5,2 s |
| 08 | Equipes capacitadas. | 1,7 s |
| 09 | Higiene, uniforme e procedimentos: conhecimento na prática. | 5,3 s |
| 10 | Mais segurança. Mais confiança. | 3,1 s |
| 11 | VeronaFood Consultoria. Proteja o seu negócio. | 4,1 s |

Se a própria Bárbara gravar, o trecho 02 pode ir em primeira pessoa: "Eu sou a Bárbara Pontes, nutricionista e consultora em segurança dos alimentos."

Para mudar um tempo, edite `inicio` e `fim` em `audio/roteiro.js`: a animação acompanha automaticamente. As `marcas` do roteiro dizem em que segundo de cada fala entra cada palavra-chave; com uma gravação real, ajuste-as se o ritmo for diferente e renderize o vídeo de novo.
