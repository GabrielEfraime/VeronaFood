/* Roteiro da narração: fonte única de tempo para a animação, o render e o gerador de voz.
   inicio: segundo em que a fala começa no vídeo. marcas: segundo (dentro da fala) em que a palavra começa,
   preenchidas por audio/locucao.py. */
window.ROTEIRO = {
  "duracao": 25,
  "bpm": 120,
  "voz": "pt-BR-FranciscaNeural",
  "segmentos": [
    {
      "id": "01",
      "inicio": 0.25,
      "velocidade": "+10%",
      "texto_fala": "Seu restaurante está preparado para uma fiscalização?",
      "marcas": {
        "fiscalização": 1.74
      }
    },
    {
      "id": "02",
      "inicio": 3.3,
      "velocidade": "+0%",
      "texto_fala": "Pequenas falhas. Grandes consequências.",
      "marcas": {
        "Grandes": 1.2
      }
    },
    {
      "id": "03",
      "inicio": 7.35,
      "velocidade": "+4%",
      "texto_fala": "Conheça Bárbara Pontes, nutricionista e consultora.",
      "marcas": {
        "Bárbara": 0.32,
        "nutricionista": 1.38
      }
    },
    {
      "id": "04",
      "inicio": 11.2,
      "velocidade": "-6%",
      "texto_fala": "Controle de qualidade."
    },
    {
      "id": "05",
      "inicio": 13.7,
      "velocidade": "-6%",
      "texto_fala": "Adequação sanitária."
    },
    {
      "id": "06",
      "inicio": 16.2,
      "velocidade": "-6%",
      "texto_fala": "Equipes capacitadas."
    },
    {
      "id": "07",
      "inicio": 19.15,
      "velocidade": "+6%",
      "texto_fala": "Mais segurança. Mais confiança.",
      "marcas": {
        "confiança": 1.33
      }
    },
    {
      "id": "08",
      "inicio": 21.45,
      "velocidade": "+4%",
      "texto_fala": "Agende sua consultoria com a Verona Food.",
      "marcas": {
        "Verona": 1.51
      }
    }
  ]
};
