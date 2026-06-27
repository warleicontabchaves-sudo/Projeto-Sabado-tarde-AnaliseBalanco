export interface Validacao {
  dados_recebidos: string;
  consistencia_contabil: string; // "OK" | "Inconsistente"
  ressalva_integridade: string;
}

export interface ResumoExecutivo {
  diagnostico_geral: string;
}

export interface BalancoItem {
  valores: [number, number]; // [Ano Anterior, Ano Atual]
  analise_vertical_porcentagem: [number, number];
  analise_horizontal_porcentagem: number;
}

export interface AnaliseHorizontalVertical {
  balanco_patrimonial: {
    anos: [string, string];
    ativo_circulante: BalancoItem;
    ativo_nao_circulante: BalancoItem;
    passivo_circulante: BalancoItem;
    passivo_nao_circulante: BalancoItem;
    patrimonio_liquido: BalancoItem;
  };
  dre: {
    anos: [string, string];
    receita_liquida: BalancoItem;
    custos: BalancoItem;
    resultado_bruto: BalancoItem;
    despesas_operacionais: BalancoItem;
    resultado_operacional: BalancoItem;
    lucro_liquido: BalancoItem;
  };
}

export interface IndicadorFinanceiro {
  categoria: string;
  nome: string;
  formula: string;
  substituicao_numerica_ano_anterior: string;
  substituicao_numerica_ano_atual: string;
  resultado_ano_anterior: number;
  resultado_ano_atual: number;
  interpretacao: string;
}

export interface Anomalia {
  tipo: string;
  identificado: boolean;
  causas_provaveis: string;
}

export interface Risco {
  categoria: string;
  grau: 'Crítico' | 'Relevante' | 'Moderado' | 'Baixo';
  impacto_potencial: string;
}

export interface MapaRiscosAnomalias {
  anomalias_detectadas: Anomalia[];
  classificacao_riscos: Risco[];
}

export interface ConclusaoGerencial {
  principal_problema_estrutural: string;
  principal_risco: string;
  prioridade_de_correcao: string;
  trajetoria_futura: string;
}

export interface RelatorioFinanceiro {
  validacao: Validacao;
  resumo_executivo: ResumoExecutivo;
  analise_horizontal_vertical: AnaliseHorizontalVertical;
  indicadores_financeiros: IndicadorFinanceiro[];
  mapa_riscos_anomalias: MapaRiscosAnomalias;
  conclusao_gerencial: ConclusaoGerencial;
}

export interface AnaliseSalva {
  id: string;
  nomeEmpresa: string;
  dataAnalise: string;
  resultado: RelatorioFinanceiro;
}
