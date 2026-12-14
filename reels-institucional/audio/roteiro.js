/* Roteiro da narração. Fonte única dos tempos: a animação e a mixagem leem este arquivo. */
window.ROTEIRO = {
  "duracao": 45,
  "nota": "inicio = segundo em que a fala começa (a animação se sincroniza a ele); fim = limite para a fala terminar. texto = o que deve ser dito; texto_fala = grafia usada pela voz sintética. voz/velocidade: narração sintética (Kokoro). marcas = segundos, a partir do início da fala, em que cada palavra começa (preenchidas pelo gerador da voz sintética; ajuste à mão para uma gravação real).",
  "segmentos": [
    {
      "id": "01",
      "inicio": 0.9,
      "fim": 4.45,
      "texto": "Seu negócio está realmente seguro?",
      "texto_fala": "Seu negócio está realmente seguro?",
      "velocidade": "+6%"
    },
    {
      "id": "02",
      "inicio": 4.5,
      "fim": 9.55,
      "texto": "Conheça Bárbara Pontes, nutricionista e consultora em segurança dos alimentos.",
      "texto_fala": "Conheça Bárbara Pontes, nutricionista e consultora em segurança dos alimentos.",
      "marcas": {
        "Bárbara": 0.33,
        "nutricionista": 1.48,
        "segurança": 3.06
      },
      "velocidade": "+6%"
    },
    {
      "id": "03",
      "inicio": 9.6,
      "fim": 13.15,
      "texto": "Segurança dos alimentos é coisa séria.",
      "texto_fala": "Segurança dos alimentos é coisa séria.",
      "velocidade": "+6%"
    },
    {
      "id": "04",
      "inicio": 13.2,
      "fim": 15.15,
      "texto": "Controle de qualidade.",
      "texto_fala": "Controle de qualidade.",
      "velocidade": "-10%"
    },
    {
      "id": "05",
      "inicio": 15.2,
      "fim": 21.35,
      "texto": "Checklists, temperatura e inspeção, para processos mais seguros.",
      "texto_fala": "Tchéquilists, temperatura e inspeção, para processos mais seguros.",
      "marcas": {
        "temperatura": 0.69,
        "inspeção": 1.63,
        "para": 2.55
      },
      "velocidade": "-20%"
    },
    {
      "id": "06",
      "inicio": 21.4,
      "fim": 23.4,
      "texto": "Adequação sanitária.",
      "texto_fala": "Adequação sanitária.",
      "velocidade": "-10%"
    },
    {
      "id": "07",
      "inicio": 23.45,
      "fim": 29.75,
      "texto": "Documentação e Manual de Boas Práticas: seu negócio preparado.",
      "texto_fala": "Documentação e Manual de Boas Práticas: seu negócio preparado.",
      "marcas": {
        "Manual": 1.01,
        "seu": 3.21,
        "preparado": 3.99
      },
      "velocidade": "-20%"
    },
    {
      "id": "08",
      "inicio": 29.8,
      "fim": 31.9,
      "texto": "Equipes capacitadas.",
      "texto_fala": "Equipes capacitadas.",
      "velocidade": "-10%"
    },
    {
      "id": "09",
      "inicio": 31.95,
      "fim": 37.65,
      "texto": "Higiene, uniforme e procedimentos: conhecimento na prática.",
      "texto_fala": "Higiene, uniforme e procedimentos: conhecimento na prática.",
      "marcas": {
        "uniforme": 0.64,
        "procedimentos": 1.42,
        "conhecimento": 2.63
      },
      "velocidade": "-20%"
    },
    {
      "id": "10",
      "inicio": 37.7,
      "fim": 40.35,
      "texto": "Mais segurança. Mais confiança.",
      "texto_fala": "Mais segurança. Mais confiança.",
      "marcas": {
        "Mais confiança": 1.04
      },
      "velocidade": "+6%"
    },
    {
      "id": "11",
      "inicio": 40.4,
      "fim": 44.8,
      "texto": "VeronaFood Consultoria. Proteja o seu negócio.",
      "texto_fala": "VeronaFood Consultoria. Proteja o seu negócio.",
      "marcas": {
        "Proteja": 1.72
      },
      "velocidade": "+6%"
    }
  ],
  "voz": "pt-BR-FranciscaNeural",
  "velocidade": "+0%"
};
