/* Roteiro da narração. Fonte única dos tempos: a animação e a mixagem leem este arquivo. */
window.ROTEIRO = {
  "duracao": 45,
  "nota": "inicio = segundo em que a fala começa (a animação se sincroniza a ele); fim = limite para a fala terminar. texto = o que deve ser dito; texto_fala = grafia usada pela voz sintética. voz/velocidade: narração sintética (Kokoro). marcas = segundos, a partir do início da fala, em que cada palavra começa (preenchidas pelo gerador da voz sintética; ajuste à mão para uma gravação real).",
  "segmentos": [
    {
      "id": "01",
      "inicio": 0.9,
      "fim": 4.0,
      "texto": "Seu negócio está realmente seguro?",
      "texto_fala": "Seu negócio está realmente seguro?"
    },
    {
      "id": "02",
      "inicio": 4.7,
      "fim": 11.6,
      "texto": "Conheça Bárbara Pontes, nutricionista e consultora em segurança dos alimentos.",
      "texto_fala": "Conheça Bárbara Pontes, nutricionista e consultora em segurança dos alimentos.",
      "marcas": {
        "Bárbara": 0.38,
        "nutricionista": 1.58,
        "segurança": 3.53
      }
    },
    {
      "id": "03",
      "inicio": 11.65,
      "fim": 15.15,
      "texto": "Segurança dos alimentos é coisa séria.",
      "texto_fala": "Segurança dos alimentos é coisa séria."
    },
    {
      "id": "04",
      "inicio": 15.2,
      "fim": 17.05,
      "texto": "Controle de qualidade.",
      "texto_fala": "Controle de qualidade."
    },
    {
      "id": "05",
      "inicio": 17.1,
      "fim": 22.95,
      "texto": "Checklists, temperatura e inspeção, para processos mais seguros.",
      "texto_fala": "Tchéquilists, temperatura e inspeção, para processos mais seguros.",
      "marcas": {
        "temperatura": 0.88,
        "inspeção": 1.93,
        "para": 2.83
      }
    },
    {
      "id": "06",
      "inicio": 23.0,
      "fim": 25.05,
      "texto": "Adequação sanitária.",
      "texto_fala": "Adequação sanitária."
    },
    {
      "id": "07",
      "inicio": 25.1,
      "fim": 30.3,
      "texto": "Documentação e Manual de Boas Práticas: seu negócio preparado.",
      "texto_fala": "Documentação e Manual de Boas Práticas: seu negócio preparado.",
      "marcas": {
        "Manual": 0.95,
        "seu": 2.82,
        "preparado": 3.59
      }
    },
    {
      "id": "08",
      "inicio": 30.35,
      "fim": 32.1,
      "texto": "Equipes capacitadas.",
      "texto_fala": "Equipes capacitadas."
    },
    {
      "id": "09",
      "inicio": 32.15,
      "fim": 37.45,
      "texto": "Higiene, uniforme e procedimentos: conhecimento na prática.",
      "texto_fala": "Higiene, uniforme e procedimentos: conhecimento na prática.",
      "marcas": {
        "uniforme": 0.85,
        "procedimentos": 1.62,
        "conhecimento": 2.77
      }
    },
    {
      "id": "10",
      "inicio": 37.5,
      "fim": 40.65,
      "texto": "Mais segurança. Mais confiança.",
      "texto_fala": "Mais segurança. Mais confiança.",
      "marcas": {
        "Mais confiança": 1.33
      }
    },
    {
      "id": "11",
      "inicio": 40.7,
      "fim": 44.8,
      "texto": "VeronaFood Consultoria. Proteja o seu negócio.",
      "texto_fala": "VeronaFood Consultoria. Proteja o seu negócio.",
      "marcas": {
        "Proteja": 2.11
      }
    }
  ],
  "voz": "pt-BR-ThalitaMultilingualNeural",
  "velocidade": "-5%"
};
