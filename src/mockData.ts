import { RelatorioFinanceiro } from "./types";

// Example 1: Healthy and robust company (Vale S.A. Analogue)
export const mockValeReport: RelatorioFinanceiro = {
  validacao: {
    dados_recebidos: "Identificados períodos de 2024 (Ano Anterior) e 2025 (Ano Atual). Leitura de Ativo Total (R$ 307.0M), Receita Líquida (R$ 195.0M) e Lucro Líquido (R$ 36.0M).",
    consistencia_contabil: "OK",
    ressalva_integridade: ""
  },
  resumo_executivo: {
    diagnostico_geral: "A companhia apresenta excelente saúde financeira no encerramento de 2025, caracterizada por forte geração de valor, margens operacionais robustas e liquidez confortável. O crescimento de 8,3% na Receita Líquida foi acompanhado por uma expansão de 12,5% no Lucro Líquido, evidenciando ganho de eficiência operacional e alavancagem operacional favorável. A estrutura de capital é equilibrada, com endividamento sob controle e baixo risco de solvência no curto e médio prazo."
  },
  analise_horizontal_vertical: {
    balanco_patrimonial: {
      anos: ["2024", "2025"],
      ativo_circulante: {
        valores: [85000000.0, 92000000.0],
        analise_vertical_porcentagem: [28.81, 29.97],
        analise_horizontal_porcentagem: 8.24
      },
      ativo_nao_circulante: {
        valores: [210000000.0, 215000000.0],
        analise_vertical_porcentagem: [71.19, 70.03],
        analise_horizontal_porcentagem: 2.38
      },
      passivo_circulante: {
        valores: [42000000.0, 45000000.0],
        analise_vertical_porcentagem: [14.24, 14.66],
        analise_horizontal_porcentagem: 7.14
      },
      passivo_nao_circulante: {
        valores: [98000000.0, 102000000.0],
        analise_vertical_porcentagem: [33.22, 33.22],
        analise_horizontal_porcentagem: 4.08
      },
      patrimonio_liquido: {
        valores: [155000000.0, 160000000.0],
        analise_vertical_porcentagem: [52.54, 52.12],
        analise_horizontal_porcentagem: 3.23
      }
    },
    dre: {
      anos: ["2024", "2025"],
      receita_liquida: {
        valores: [180000000.0, 195000000.0],
        analise_vertical_porcentagem: [100.0, 100.0],
        analise_horizontal_porcentagem: 8.33
      },
      custos: {
        valores: [-110000000.0, -118000000.0],
        analise_vertical_porcentagem: [-61.11, -60.51],
        analise_horizontal_porcentagem: 7.27
      },
      resultado_bruto: {
        valores: [70000000.0, 77000000.0],
        analise_vertical_porcentagem: [38.89, 39.49],
        analise_horizontal_porcentagem: 10.0
      },
      despesas_operacionais: {
        valores: [-25000000.0, -27000000.0],
        analise_vertical_porcentagem: [-13.89, -13.85],
        analise_horizontal_porcentagem: 8.0
      },
      resultado_operacional: {
        valores: [45000000.0, 50000000.0],
        analise_vertical_porcentagem: [25.0, 25.64],
        analise_horizontal_porcentagem: 11.11
      },
      lucro_liquido: {
        valores: [32000000.0, 36000000.0],
        analise_vertical_porcentagem: [17.78, 18.46],
        analise_horizontal_porcentagem: 12.5
      }
    }
  },
  indicadores_financeiros: [
    {
      categoria: "Liquidez",
      nome: "Liquidez Corrente",
      formula: "AC / PC",
      substituicao_numerica_ano_anterior: "85.000.000 / 42.000.000",
      substituicao_numerica_ano_atual: "92.000.000 / 45.000.000",
      resultado_ano_anterior: 2.02,
      resultado_ano_atual: 2.04,
      interpretacao: "A folga de liquidez da empresa é excelente. Para cada R$ 1,00 de dívida de curto prazo, a companhia dispõe de R$ 2,04 em ativos conversíveis em dinheiro no mesmo período, minimizando pressões sobre o capital de giro."
    },
    {
      categoria: "Liquidez",
      nome: "Liquidez Seca",
      formula: "(AC - Estoques) / PC",
      substituicao_numerica_ano_anterior: "(85.000.000 - 15.000.000) / 42.000.000",
      substituicao_numerica_ano_atual: "(92.000.000 - 17.000.000) / 45.000.000",
      resultado_ano_anterior: 1.67,
      resultado_ano_atual: 1.67,
      interpretacao: "Mesmo excluindo os estoques do cálculo, a empresa mantém um índice confortável de 1,67, o que indica que as operações não dependem da liquidação forçada de estoques para honrar suas obrigações imediatas."
    },
    {
      categoria: "Estrutura de Capital",
      nome: "Endividamento Geral",
      formula: "Passivo Total / Ativo Total",
      substituicao_numerica_ano_anterior: "(42.000.000 + 98.000.000) / 295.000.000",
      substituicao_numerica_ano_atual: "(45.000.000 + 102.000.000) / 307.000.000",
      resultado_ano_anterior: 0.47,
      resultado_ano_atual: 0.48,
      interpretacao: "O endividamento de 48% indica uma estrutura equilibrada. Mais da metade dos ativos da companhia são financiados por recursos próprios (52%), conferindo excelente margem de segurança contra choques de mercado."
    },
    {
      categoria: "Rentabilidade",
      nome: "Margem Líquida",
      formula: "Lucro Líquido / Receita Líquida",
      substituicao_numerica_ano_anterior: "32.000.000 / 180.000.000",
      substituicao_numerica_ano_atual: "36.000.000 / 195.000.000",
      resultado_ano_anterior: 17.78,
      resultado_ano_atual: 18.46,
      interpretacao: "A margem líquida expandiu de 17,78% para 18,46%, revelando alto valor agregado no portfólio de produtos e controle apurado sobre custos de produção e despesas administrativas."
    },
    {
      categoria: "Rentabilidade",
      nome: "ROE (Retorno sobre PL)",
      formula: "Lucro Líquido / Patrimônio Líquido",
      substituicao_numerica_ano_anterior: "32.000.000 / 155.000.000",
      substituicao_numerica_ano_atual: "36.000.000 / 160.000.000",
      resultado_ano_anterior: 20.65,
      resultado_ano_atual: 22.5,
      interpretacao: "O ROE de 22,50% reflete uma excelente atratividade para o acionista, superando amplamente as taxas de juros de referência do mercado brasileiro (Selic), gerando valor econômico real (EVA)."
    }
  ],
  mapa_riscos_anomalias: {
    anomalias_detectadas: [
      {
        tipo: "Expansão de Investimentos com Baixa Alavancagem",
        identificado: true,
        causas_provaveis: "O Ativo Não Circulante subiu R$ 5,0M (2.38%), enquanto o passivo não circulante subiu de forma mais lenta (4.08%), indicando forte reinvestimento alimentado por retenção de lucros próprios (autofinanciamento)."
      }
    ],
    classificacao_riscos: [
      {
        categoria: "Liquidez",
        grau: "Baixo",
        impacto_potencial: "Baixíssimo risco de liquidez. O fluxo de caixa operacional é robusto o suficiente para dar suporte aos vencimentos ordinários sem necessidade de captações adicionais."
      },
      {
        categoria: "Endividamento",
        grau: "Baixo",
        impacto_potencial: "Baixo custo ponderado de capital (WACC), com boa avaliação pelas agências de rating, permitindo captações baratas caso decida fazer emissões futuras."
      },
      {
        categoria: "Operacional",
        grau: "Moderado",
        impacto_potencial: "Risco limitado a oscilações em commodities de insumos ou flutuações cambiais, sob controle através de hedges estruturados descritos nas Notas Explicativas."
      }
    ]
  },
  conclusao_gerencial: {
    principal_problema_estrutural: "Nenhum problema estrutural grave identificado. Registra-se apenas uma leve pressão de alta nos custos operacionais absolutos (+7.27%), embora inferior ao ritmo de faturamento (+8.33%).",
    principal_risco: "Exposição sistêmica de mercado nacional, volatilidade de demanda global e câmbio, dada a maturidade das linhas de produto.",
    prioridade_de_correcao: "Focar em eficiência operacional contínua e alongamento pontual de dívidas do passivo circulante para otimizar ainda mais o custo de capital.",
    trajetoria_futura: "Estimativa de alta resiliência e sustentabilidade. Com margens elevadas e caixa robusto, a companhia está posicionada de forma excelente para manter o pagamento de dividendos e financiar novos planos de expansão organicamente."
  }
};

// Example 2: Critical company with heavy leverage, cost pressure, and minor accounting note
export const mockDeltaReport: RelatorioFinanceiro = {
  validacao: {
    dados_recebidos: "Identificados períodos de 2024 e 2025. Leitura de Ativo Total (R$ 82.0M em 2025), Receita Líquida (R$ 64.0M) e Prejuízo Líquido de R$ -11.5M no período atual.",
    consistencia_contabil: "Inconsistente",
    ressalva_integridade: "Nota-se um descompasso contábil material: a soma do Passivo Circulante (R$ 55.0M) + Passivo Não Circulante (R$ 38.0M) + Patrimônio Líquido (R$ -11.0M - Passivo a Descoberto) resulta em R$ 82.0M, o que iguala o Ativo Total. Todavia, há indícios de contingências trabalhistas não provisionadas no passivo estimadas em R$ 4.5M reportadas apenas em notas explicativas, o que agravaria ainda mais a situação do Passivo a Descoberto."
  },
  resumo_executivo: {
    diagnostico_geral: "A Indústria Metalúrgica Delta S.A. enfrenta uma crise de solvência gravíssima no encerramento de 2025. A empresa apresenta destruição contínua de valor, com reversão de Lucro Líquido para um severo Prejuízo Líquido de R$ 11,5M, o que consumiu as reservas e levou o Patrimônio Líquido ao estado de 'Passivo a Descoberto' (PL negativo de R$ -11,0M). A liquidez corrente é extremamente crítica (0,51), indicando iminente estrangulamento de caixa e forte risco de descontinuidade operacional (Going Concern)."
  },
  analise_horizontal_vertical: {
    balanco_patrimonial: {
      anos: ["2024", "2025"],
      ativo_circulante: {
        valores: [38000000.0, 28000000.0],
        analise_vertical_porcentagem: [43.68, 34.15],
        analise_horizontal_porcentagem: -26.32
      },
      ativo_nao_circulante: {
        valores: [49000000.0, 54000000.0],
        analise_vertical_porcentagem: [56.32, 65.85],
        analise_horizontal_porcentagem: 10.2
      },
      passivo_circulante: {
        valores: [45000000.0, 55000000.0],
        analise_vertical_porcentagem: [51.72, 67.07],
        analise_horizontal_porcentagem: 22.22
      },
      passivo_nao_circulante: {
        valores: [40000000.0, 38000000.0],
        analise_vertical_porcentagem: [45.98, 46.34],
        analise_horizontal_porcentagem: -5.0
      },
      patrimonio_liquido: {
        valores: [2000000.0, -11000000.0],
        analise_vertical_porcentagem: [2.3, -13.41],
        analise_horizontal_porcentagem: -650.0
      }
    },
    dre: {
      anos: ["2024", "2025"],
      receita_liquida: {
        valores: [72000000.0, 64000000.0],
        analise_vertical_porcentagem: [100.0, 100.0],
        analise_horizontal_porcentagem: -11.11
      },
      custos: {
        valores: [-52000000.0, -58000000.0],
        analise_vertical_porcentagem: [-72.22, -90.63],
        analise_horizontal_porcentagem: 11.54
      },
      resultado_bruto: {
        valores: [20000000.0, 6000000.0],
        analise_vertical_porcentagem: [27.78, 9.38],
        analise_horizontal_porcentagem: -70.0
      },
      despesas_operacionais: {
        valores: [-16000000.0, -14500000.0],
        analise_vertical_porcentagem: [-22.22, -22.66],
        analise_horizontal_porcentagem: -9.38
      },
      resultado_operacional: {
        valores: [4000000.0, -8500000.0],
        analise_vertical_porcentagem: [5.56, -13.28],
        analise_horizontal_porcentagem: -312.5
      },
      lucro_liquido: {
        valores: [1200000.0, -11500000.0],
        analise_vertical_porcentagem: [1.67, -17.97],
        analise_horizontal_porcentagem: -1058.33
      }
    }
  },
  indicadores_financeiros: [
    {
      categoria: "Liquidez",
      nome: "Liquidez Corrente",
      formula: "AC / PC",
      substituicao_numerica_ano_anterior: "38.000.000 / 45.000.000",
      substituicao_numerica_ano_atual: "28.000.000 / 55.000.000",
      resultado_ano_anterior: 0.84,
      resultado_ano_atual: 0.51,
      interpretacao: "Índice extremamente preocupante. A empresa dispõe de apenas R$ 0,51 de recursos de curto prazo para saldar cada R$ 1,00 de passivo circulante, o que indica dependência contínua de empréstimos emergenciais ou atrasos a fornecedores."
    },
    {
      categoria: "Liquidez",
      nome: "Liquidez Seca",
      formula: "(AC - Estoques) / PC",
      substituicao_numerica_ano_anterior: "(38.000.000 - 18.000.000) / 45.000.000",
      substituicao_numerica_ano_atual: "(28.000.000 - 16.000.000) / 55.000.000",
      resultado_ano_anterior: 0.44,
      resultado_ano_atual: 0.22,
      interpretacao: "A liquidez seca despencou para 0,22. Isso significa que, excluindo os estoques (que têm baixa rotação e venda incerta neste cenário), a empresa cobre apenas 22% do seu passivo circulante com ativos de liquidez imediata e duplicatas."
    },
    {
      categoria: "Estrutura de Capital",
      nome: "Endividamento Geral",
      formula: "Passivo Total / Ativo Total",
      substituicao_numerica_ano_anterior: "(45.000.000 + 40.000.000) / 87.000.000",
      substituicao_numerica_ano_atual: "(55.000.000 + 38.000.000) / 82.000.000",
      resultado_ano_anterior: 0.98,
      resultado_ano_atual: 1.13,
      interpretacao: "O índice ultrapassou 1.0 (113%), significando que o total de obrigações com terceiros supera o ativo total da empresa. A empresa opera totalmente com capital de terceiros, caracterizando insolvência patrimonial clássica."
    },
    {
      categoria: "Rentabilidade",
      nome: "Margem Líquida",
      formula: "Lucro Líquido / Receita Líquida",
      substituicao_numerica_ano_anterior: "1.200.000 / 72.000.000",
      substituicao_numerica_ano_atual: "-11.500.000 / 64.000.000",
      resultado_ano_anterior: 1.67,
      resultado_ano_atual: -17.97,
      interpretacao: "A empresa perde R$ 17,97 para cada R$ 100,00 faturados. Há uma severa ineficiência operacional decorrente do aumento de 11,54% nos custos em pleno cenário de queda de faturamento de 11.11%."
    },
    {
      categoria: "Rentabilidade",
      nome: "ROE (Retorno sobre PL)",
      formula: "Lucro Líquido / Patrimônio Líquido",
      substituicao_numerica_ano_anterior: "1.200.000 / 2.000.000",
      substituicao_numerica_ano_atual: "-11.500.000 / -11.000.000",
      resultado_ano_anterior: 60.0,
      resultado_ano_atual: 104.55,
      interpretacao: "Apesar de matematicamente positivo (104,55%) devido à divisão de dois números negativos (Prejuízo / PL Negativo), o ROE neste caso é espúrio e reflete a pior situação possível: desintegração patrimonial severa."
    }
  ],
  mapa_riscos_anomalias: {
    anomalias_detectadas: [
      {
        tipo: "Inversão Crítica de Curva de Custos",
        identificado: true,
        causas_provaveis: "A receita caiu 11,11% enquanto os custos industriais aumentaram 11,54%, indicando completa perda de poder de barganha com fornecedores, ociosidade de planta industrial instalada ou contratos de suprimento inflacionados."
      },
      {
        tipo: "Estrangulamento Extremo de Capital de Giro",
        identificado: true,
        causas_provaveis: "O Ativo Circulante contraiu 26,32% paralelamente à elevação de 22,22% no Passivo Circulante, gerando um Capital de Giro Líquido negativo em R$ -27.0M."
      }
    ],
    classificacao_riscos: [
      {
        categoria: "Liquidez",
        grau: "Crítico",
        impacto_potencial: "Impossibilidade de honrar folha de pagamentos, tributos e duplicatas a vencer nos próximos 30 dias, sujeitando a empresa a protestos e pedidos judiciais de falência."
      },
      {
        categoria: "Endividamento",
        grau: "Crítico",
        impacto_potencial: "A totalidade das garantias reais já está comprometida com credores financeiros, eliminando qualquer capacidade de captação de novos recursos no mercado tradicional."
      },
      {
        categoria: "Operacional",
        grau: "Crítico",
        impacto_potencial: "Paralisação das linhas de fabricação por recusa de entrega de insumos por fornecedores devido a histórico de atrasos de pagamento."
      }
    ]
  },
  conclusao_gerencial: {
    principal_problema_estrutural: "Severo descasamento de liquidez e destruição operacional de margens. A operação não cobre seus custos diretos de fabricação (Margem Bruta de apenas 9,38%), gerando queima acelerada de caixa operacional.",
    principal_risco: "Decretação de falência judicial por incapacidade de honrar obrigações correntes ou execução de garantias reais por bancos.",
    prioridade_de_correcao: "Entrar imediatamente com pedido de Recuperação Judicial para suspender execuções e ganhar prazo para renegociação global da dívida com deságio severo.",
    trajetoria_futura: "Caso não haja aporte massivo e imediato de capital de investidores externos (Private Equity) ou aprovação célere de plano de reestruturação de dívida, a companhia caminha de forma iminente para a insolvência e encerramento definitivo das atividades."
  }
};

// Ready-to-copy text example for the AI parse playground
export const rawTextSample = `BALANÇO PATRIMONIAL - INDÚSTRIA METALÚRGICA DELTA S.A.
Exercícios encerrados em 31 de Dezembro (Valores em R$ Reais)

ATIVO TOTAL:
2024: 87.000.000,00
2025: 82.000.000,00

ATIVO CIRCULANTE:
2024: 38.000.000,00
- Caixa e Equivalentes: 2.000.000,00 (2024) | 500.000,00 (2025)
- Estoques: 18.000.000,00 (2024) | 16.000.000,00 (2025)
- Contas a Receber: 18.000.000,00 (2024) | 11.500.000,00 (2025)
2025: 28.000.000,00

ATIVO NÃO CIRCULANTE:
2024: 49.000.000,00
2025: 54.000.000,00

PASSIVO TOTAL E PATRIMÔNIO LÍQUIDO:
2024: 87.000.000,00
2025: 82.000.000,00

PASSIVO CIRCULANTE (Dívidas de curto prazo):
2024: 45.000.000,00
2025: 55.000.000,00
- Empréstimos e Financiamentos: 25.000.000,00 (2024) | 35.000.000,00 (2025)
- Fornecedores: 15.000.000,00 (2024) | 16.000.000,00 (2025)
- Obrigações Trabalhistas: 5.000.000,00 (2024) | 4.000.000,00 (2025)

PASSIVO NÃO CIRCULANTE (Exigível a longo prazo):
2024: 40.000.000,00
2025: 38.000.000,00

PATRIMÔNIO LÍQUIDO (Capital Próprio):
2024: 2.000.000,00
2025: -11.000.000,00 (Passivo a Descoberto)

--------------------------------------------------
DEMONSTRAÇÃO DO RESULTADO DO EXERCÍCIO (DRE)
Períodos encerrados em 31 de Dezembro (Em R$)

RECEITA OPERACIONAL LÍQUIDA:
2024: 72.000.000,00
2025: 64.000.000,00

CUSTOS DOS PRODUTOS VENDIDOS (CPV):
2024: -52.000.000,00
2025: -58.000.000,00

RESULTADO BRUTO (Lucro Bruto):
2024: 20.000.000,00
2025: 6.000.000,00

DESPESAS OPERACIONAIS (Vendas, Administrativas, Gerais):
2024: -16.000.000,00
2025: -14.500.000,00

RESULTADO OPERACIONAL ANTES DO RESULTADO FINANCEIRO (EBIT):
2024: 4.000.000,00
2025: -8.500.000,00

LUCRO / (PREJUÍZO) LÍQUIDO DO EXERCÍCIO:
2024: 1.200.000,00
2025: -11.500.000,00`;
