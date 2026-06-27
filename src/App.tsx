import React, { useState, useEffect, useRef } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  UploadCloud, 
  Sparkles, 
  Calculator, 
  ShieldAlert, 
  ArrowRight, 
  History, 
  Plus, 
  Trash2, 
  Loader2, 
  Building2, 
  Info, 
  Percent, 
  BarChart3, 
  PieChart,
  ArrowRightLeft,
  X,
  FileSpreadsheet
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  Cell,
  ReferenceLine
} from "recharts";
import { RelatorioFinanceiro, AnaliseSalva } from "./types";
import { mockValeReport, mockDeltaReport, rawTextSample } from "./mockData";

export default function App() {
  // Saved reports history in localStorage
  const [savedAnalyses, setSavedAnalyses] = useState<AnaliseSalva[]>([]);
  const [activeReport, setActiveReport] = useState<RelatorioFinanceiro | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [fileBase64, setFileBase64] = useState("");
  const [activeTab, setActiveTab] = useState<"resumo" | "balanco" | "indicadores" | "riscos">("resumo");
  
  // Loading and error states
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load history on mount
  useEffect(() => {
    const saved = localStorage.getItem("analista_financeiro_historico");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSavedAnalyses(parsed);
        // Load the first one as default if present
        if (parsed.length > 0) {
          setActiveReport(parsed[0].resultado);
          setCompanyName(parsed[0].nomeEmpresa);
        } else {
          // If no history, load Vale S.A. as default to make the initial experience spectacular
          setActiveReport(mockValeReport);
          setCompanyName("Vale S.A. (Exemplo Saudável)");
        }
      } catch (e) {
        setActiveReport(mockValeReport);
        setCompanyName("Vale S.A. (Exemplo Saudável)");
      }
    } else {
      setActiveReport(mockValeReport);
      setCompanyName("Vale S.A. (Exemplo Saudável)");
    }
  }, []);

  // Save history helper
  const saveToHistory = (newReport: RelatorioFinanceiro, name: string) => {
    const newAnalysis: AnaliseSalva = {
      id: Math.random().toString(36).substring(2, 9),
      nomeEmpresa: name || "Empresa Sem Nome",
      dataAnalise: new Date().toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }),
      resultado: newReport
    };
    
    const updated = [newAnalysis, ...savedAnalyses.filter(item => item.nomeEmpresa !== name)];
    setSavedAnalyses(updated);
    localStorage.setItem("analista_financeiro_historico", JSON.stringify(updated));
  };

  const deleteFromHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedAnalyses.filter(item => item.id !== id);
    setSavedAnalyses(updated);
    localStorage.setItem("analista_financeiro_historico", JSON.stringify(updated));
    
    // If deleted the active one, pick the next or default
    if (updated.length > 0) {
      setActiveReport(updated[0].resultado);
      setCompanyName(updated[0].nomeEmpresa);
    } else {
      setActiveReport(mockValeReport);
      setCompanyName("Vale S.A. (Exemplo Saudável)");
    }
  };

  // Pre-populated selectors
  const handleLoadMock = (type: "vale" | "delta") => {
    if (type === "vale") {
      setActiveReport(mockValeReport);
      setCompanyName("Vale S.A. (Exemplo Saudável)");
    } else {
      setActiveReport(mockDeltaReport);
      setCompanyName("Indústria Metalúrgica Delta S.A. (Crítico)");
    }
    setActiveTab("resumo");
    setError("");
  };

  const handleCopySampleText = () => {
    setPastedText(rawTextSample);
    setError("");
    const element = document.getElementById("past-area-anchor");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Drag and drop event handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (file.type !== "application/pdf") {
      setError("Por favor, envie apenas arquivos no formato PDF.");
      return;
    }
    setUploadedFileName(file.name);
    setError("");

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        const base64 = (event.target.result as string).split(",")[1];
        setFileBase64(base64);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearFile = () => {
    setUploadedFileName("");
    setFileBase64("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Submit and call backend Express api
  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!fileBase64 && !pastedText.trim()) {
      setError("Por favor, faça upload de um arquivo PDF ou cole a demonstração em formato texto para iniciar.");
      return;
    }

    const calculatedCompanyName = companyName.trim() || uploadedFileName.replace(/\.[^/.]+$/, "") || "Análise Avulsa";

    setLoading(true);
    setLoadingStep("1. Lendo os cabeçalhos das demonstrações e isolando os saldos...");
    
    // Simulate minor steps for awesome interactive feel
    const timer1 = setTimeout(() => {
      setLoadingStep("2. Executando validação de consistência (Ativo = Passivo + PL)...");
    }, 1500);

    const timer2 = setTimeout(() => {
      setLoadingStep("3. Calculando índices de liquidez, rentabilidade e estrutura de capital...");
    }, 3200);

    const timer3 = setTimeout(() => {
      setLoadingStep("4. Mapeando riscos estruturais e elaborando parecer de recomendação...");
    }, 5000);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          fileBase64: fileBase64 || undefined,
          fileName: uploadedFileName || undefined,
          textContent: pastedText.trim() || undefined
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Erro de rede: status ${response.status}`);
      }

      const result: RelatorioFinanceiro = await response.json();
      
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);

      setActiveReport(result);
      setCompanyName(calculatedCompanyName);
      saveToHistory(result, calculatedCompanyName);
      setActiveTab("resumo");
      
      // Reset inputs
      setFileBase64("");
      setUploadedFileName("");
      setPastedText("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err: any) {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      setError(err.message || "Houve um erro ao processar a análise com a inteligência artificial do Gemini.");
    } finally {
      setLoading(false);
    }
  };

  // Formatting helpers
  const formatBRL = (value: number) => {
    const absoluteValue = Math.abs(value);
    const formatted = new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0
    }).format(absoluteValue);
    return value < 0 ? `-${formatted}` : formatted;
  };

  const formatPercent = (val: number, showSign: boolean = true) => {
    if (val === 0) return "0,00%";
    const sign = showSign && val > 0 ? "+" : "";
    const localized = val.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${sign}${localized}%`;
  };

  // Prepare chart data for Ativo vs Passivo + PL
  const getBalancoChartData = () => {
    if (!activeReport) return [];
    const bp = activeReport.analise_horizontal_vertical.balanco_patrimonial;
    return [
      {
        name: `Ativo (${bp.anos[0]})`,
        Circulante: bp.ativo_circulante.valores[0],
        "Não Circulante": bp.ativo_nao_circulante.valores[0],
      },
      {
        name: `Ativo (${bp.anos[1]})`,
        Circulante: bp.ativo_circulante.valores[1],
        "Não Circulante": bp.ativo_nao_circulante.valores[1],
      },
      {
        name: `Passivo + PL (${bp.anos[0]})`,
        "Passivo Circulante": bp.passivo_circulante.valores[0],
        "Passivo Não Circulante": bp.passivo_nao_circulante.valores[0],
        "Patrimônio Líquido": bp.patrimonio_liquido.valores[0] < 0 ? 0 : bp.patrimonio_liquido.valores[0],
        "PL Negativo": bp.patrimonio_liquido.valores[0] < 0 ? Math.abs(bp.patrimonio_liquido.valores[0]) : 0,
      },
      {
        name: `Passivo + PL (${bp.anos[1]})`,
        "Passivo Circulante": bp.passivo_circulante.valores[1],
        "Passivo Não Circulante": bp.passivo_nao_circulante.valores[1],
        "Patrimônio Líquido": bp.patrimonio_liquido.valores[1] < 0 ? 0 : bp.patrimonio_liquido.valores[1],
        "PL Negativo": bp.patrimonio_liquido.valores[1] < 0 ? Math.abs(bp.patrimonio_liquido.valores[1]) : 0,
      }
    ];
  };

  // Prepare chart data for DRE (Revenues, Cost, Gross, Profit)
  const getDreChartData = () => {
    if (!activeReport) return [];
    const dre = activeReport.analise_horizontal_vertical.dre;
    return [
      {
        year: dre.anos[0],
        "Receita Líquida": dre.receita_liquida.valores[0],
        "Resultado Bruto": dre.resultado_bruto.valores[0],
        "Resultado Operacional": dre.resultado_operacional.valores[0],
        "Lucro/Prejuízo Líquido": dre.lucro_liquido.valores[0]
      },
      {
        year: dre.anos[1],
        "Receita Líquida": dre.receita_liquida.valores[1],
        "Resultado Bruto": dre.resultado_bruto.valores[1],
        "Resultado Operacional": dre.resultado_operacional.valores[1],
        "Lucro/Prejuízo Líquido": dre.lucro_liquido.valores[1]
      }
    ];
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-slate-200">
      
      {/* HEADER SECTION */}
      <header className="bg-slate-900 text-white border-b border-slate-800 shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-tr from-indigo-500 to-indigo-600 rounded-lg shadow-sm text-white">
              <Building2 className="h-6 w-6" id="app-logo" />
            </div>
            <div>
              <h1 className="text-xl font-display font-bold tracking-tight">
                Analista Financeiro Sênior AI
              </h1>
              <p className="text-[10px] text-slate-400 font-mono tracking-wider">
                DIAGNÓSTICO ESTRATÉGICO • CPC / IFRS
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 font-mono">
              ● ATIVO E ONLINE
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
              GEMINI 3.5 FLASH
            </span>
          </div>
        </div>
      </header>

      {/* CORE FRAMEWORK GRID */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* LEFT COLUMN: CONTROL & INPUT PANEL */}
        <section className="lg:col-span-1 flex flex-col space-y-6">
          
          {/* PASTORAL MODEL COMPARISONS */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-display font-semibold text-slate-800 flex items-center">
                <Sparkles className="h-4 w-4 mr-1.5 text-indigo-500" /> Modelos Rápidos
              </h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Deseja testar sem enviar arquivos? Escolha um caso corporativo estruturado abaixo para popular os relatórios instantaneamente:
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              <button
                id="btn-model-vale"
                onClick={() => handleLoadMock("vale")}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between transition-all ${
                  companyName.includes("Vale")
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800 shadow-sm"
                    : "bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-700"
                }`}
              >
                <div className="flex items-center space-x-2">
                  <span className={`w-2 h-2 rounded-full ${companyName.includes("Vale") ? "bg-emerald-500" : "bg-slate-400"}`}></span>
                  <span>Vale S.A. <span className="text-[10px] opacity-75">(Saudável/Geradora)</span></span>
                </div>
                <ArrowRight className="h-3 w-3 text-slate-400" />
              </button>

              <button
                id="btn-model-delta"
                onClick={() => handleLoadMock("delta")}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between transition-all ${
                  companyName.includes("Delta")
                    ? "bg-rose-50 border-rose-200 text-rose-800 shadow-sm"
                    : "bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-700"
                }`}
              >
                <div className="flex items-center space-x-2">
                  <span className={`w-2 h-2 rounded-full ${companyName.includes("Delta") ? "bg-rose-500" : "bg-slate-400"}`}></span>
                  <span>Metalúrgica Delta <span className="text-[10px] opacity-75">(Insolvente/Crítico)</span></span>
                </div>
                <ArrowRight className="h-3 w-3 text-slate-400" />
              </button>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <button 
                id="btn-copy-sample"
                onClick={handleCopySampleText}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs rounded-lg transition-colors flex items-center justify-center space-x-1.5"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-slate-500" />
                <span>Copiar Balanço de Exemplo</span>
              </button>
            </div>
          </div>

          {/* REAL-TIME AI DIAGNOSTICATOR FORM */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <h3 className="text-sm font-display font-semibold text-slate-800 flex items-center">
              <Calculator className="h-4.5 w-4.5 mr-1.5 text-indigo-500" /> Nova Análise AI
            </h3>
            
            <form onSubmit={handleAnalyze} className="space-y-4">
              
              {/* Company Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 block">Nome da Empresa</label>
                <input
                  id="input-company-name"
                  type="text"
                  placeholder="Ex: Petrobras S.A., Magazine Luiza"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                />
              </div>

              {/* Upload drag drop */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 block">Enviar PDF Contábil</label>
                
                {uploadedFileName ? (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center space-x-2 truncate">
                      <FileText className="h-5 w-5 text-indigo-500 shrink-0" />
                      <div className="text-xs font-medium truncate text-slate-700">
                        {uploadedFileName}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleClearFile}
                      className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-all ${
                      dragActive
                        ? "border-indigo-500 bg-indigo-50/50"
                        : "border-slate-200 hover:border-slate-300 bg-slate-50"
                    }`}
                  >
                    <UploadCloud className="h-8 w-8 text-slate-400 mb-1.5" />
                    <span className="text-[11px] font-semibold text-slate-700 text-center">
                      Arraste o PDF ou clique para enviar
                    </span>
                    <span className="text-[9px] text-slate-400 mt-0.5 text-center">
                      PDFs contendo Balanço e DRE
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf"
                      onChange={handleFileInput}
                      className="hidden"
                    />
                  </div>
                )}
              </div>

              {/* Text pasted fallback */}
              <div className="space-y-1.5" id="past-area-anchor">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600">Ou cole os dados (Texto)</label>
                  {pastedText && (
                    <button
                      type="button"
                      onClick={() => setPastedText("")}
                      className="text-[10px] text-rose-500 hover:underline"
                    >
                      Limpar
                    </button>
                  )}
                </div>
                <textarea
                  id="textarea-pasted"
                  rows={6}
                  placeholder="Cole aqui o texto do Balanço Patrimonial e DRE (ex: do Diário Oficial, site de RI ou Notas)..."
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-[10px] font-mono focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none leading-normal resize-y"
                />
              </div>

              {error && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-800 flex items-start space-x-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs rounded-xl transition-colors shadow-sm flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Processando...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Analisar Demonstração</span>
                  </>
                )}
              </button>

            </form>
          </div>

          {/* ANALYSIS HISTORY */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <h3 className="text-sm font-display font-semibold text-slate-800 flex items-center">
              <History className="h-4.5 w-4.5 mr-1.5 text-indigo-500" /> Histórico ({savedAnalyses.length})
            </h3>
            
            {savedAnalyses.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-4">
                Nenhuma análise salva no cache local ainda.
              </p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {savedAnalyses.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setActiveReport(item.resultado);
                      setCompanyName(item.nomeEmpresa);
                      setActiveTab("resumo");
                    }}
                    className={`p-2.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition-all ${
                      companyName === item.nomeEmpresa
                        ? "bg-indigo-50/50 border-indigo-200 text-indigo-900"
                        : "bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-700"
                    }`}
                  >
                    <div className="truncate pr-2">
                      <div className="font-semibold truncate">{item.nomeEmpresa}</div>
                      <div className="text-[9px] text-slate-400 font-mono mt-0.5">{item.dataAnalise}</div>
                    </div>
                    <button
                      onClick={(e) => deleteFromHistory(item.id, e)}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-white transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </section>

        {/* RIGHT COLUMN: DYNAMIC DATA VISUALIZATION DASHBOARD */}
        <section className="lg:col-span-3 flex flex-col space-y-6">
          
          {/* AI LOADING PROGRESS PANEL */}
          {loading && (
            <div className="bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-xl p-8 flex flex-col items-center justify-center text-center space-y-6 min-h-[400px]">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                <Sparkles className="h-6 w-6 text-indigo-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-display font-bold">Processamento Cognitivo em Andamento</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  A inteligência artificial está consumindo os dados contábeis integrados à luz da legislação CPC e normas internacionais IFRS.
                </p>
              </div>
              <div className="bg-slate-950 px-4 py-3 rounded-xl border border-slate-800/80 w-full max-w-lg">
                <div className="text-xs font-mono text-indigo-400 text-left flex items-center space-x-2">
                  <span className="w-2 h-2 bg-indigo-400 rounded-full animate-ping"></span>
                  <span>{loadingStep}</span>
                </div>
              </div>
            </div>
          )}

          {!loading && activeReport && (
            <>
              {/* CURRENT LOADED TARGET BAR */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center space-x-3.5">
                  <div className={`p-3 rounded-xl ${
                    activeReport.validacao.consistencia_contabil === "OK" 
                      ? "bg-emerald-50 text-emerald-700" 
                      : "bg-amber-50 text-amber-700"
                  }`}>
                    <Building2 className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h2 className="text-lg font-display font-bold text-slate-900">{companyName}</h2>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                        activeReport.validacao.consistencia_contabil === "OK"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200/50"
                          : "bg-rose-50 text-rose-800 border-rose-200/50"
                      }`}>
                        {activeReport.validacao.consistencia_contabil === "OK" ? "CPC/IFRS CONSISTENTE" : "RESSALVA IDENTIFICADA"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {activeReport.validacao.dados_recebidos}
                    </p>
                  </div>
                </div>

                {/* Tab selectors */}
                <div className="flex border-b border-slate-100 w-full md:w-auto overflow-x-auto shrink-0 bg-slate-50 p-1 rounded-xl border border-slate-200">
                  <button
                    onClick={() => setActiveTab("resumo")}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                      activeTab === "resumo"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Diagnóstico Geral
                  </button>
                  <button
                    onClick={() => setActiveTab("balanco")}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                      activeTab === "balanco"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Balanço & DRE
                  </button>
                  <button
                    onClick={() => setActiveTab("indicadores")}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                      activeTab === "indicadores"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Indicadores
                  </button>
                  <button
                    onClick={() => setActiveTab("riscos")}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                      activeTab === "riscos"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Parecer de Risco
                  </button>
                </div>
              </div>

              {/* TAB CONTENT: 1. RESUMO EXECUTIVO & INTEGRIDADE */}
              {activeTab === "resumo" && (
                <div className="space-y-6">
                  
                  {/* Validation Notes Callout */}
                  {activeReport.validacao.ressalva_integridade && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start space-x-3">
                      <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wide font-mono">
                          Nota de Ressalva / Inconsistência Contábil Identificada
                        </h4>
                        <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                          {activeReport.validacao.ressalva_integridade}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Resumo Card */}
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <h3 className="text-md font-display font-bold text-slate-900 flex items-center">
                        <FileText className="h-5 w-5 mr-2 text-indigo-500" /> Diagnóstico Executivo Geral
                      </h3>
                      <span className="text-[10px] bg-slate-100 text-slate-600 font-mono px-2 py-0.5 rounded-md">
                        PARECER EXCLUSIVO
                      </span>
                    </div>

                    <div className="space-y-4">
                      <p className="text-sm text-slate-700 leading-relaxed font-sans first-letter:text-3xl first-letter:font-bold first-letter:text-indigo-600 first-letter:mr-2 first-letter:float-left">
                        {activeReport.resumo_executivo.diagnostico_geral}
                      </p>
                    </div>

                    {/* Quick highlight indicators */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                      <div className="p-3 bg-slate-50 rounded-xl">
                        <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Receita Líquida (Ano Atual)</div>
                        <div className="text-lg font-bold text-slate-800 mt-1">
                          {formatBRL(activeReport.analise_horizontal_vertical.dre.receita_liquida.valores[1])}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5 flex items-center">
                          Variação Horizontal: 
                          <span className={`ml-1 font-semibold ${
                            activeReport.analise_horizontal_vertical.dre.receita_liquida.analise_horizontal_porcentagem >= 0
                              ? "text-emerald-600"
                              : "text-rose-600"
                          }`}>
                            {formatPercent(activeReport.analise_horizontal_vertical.dre.receita_liquida.analise_horizontal_porcentagem)}
                          </span>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-xl">
                        <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Lucro Líquido (Ano Atual)</div>
                        <div className="text-lg font-bold text-slate-800 mt-1">
                          {formatBRL(activeReport.analise_horizontal_vertical.dre.lucro_liquido.valores[1])}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5 flex items-center">
                          Variação Horizontal: 
                          <span className={`ml-1 font-semibold ${
                            activeReport.analise_horizontal_vertical.dre.lucro_liquido.analise_horizontal_porcentagem >= 0
                              ? "text-emerald-600"
                              : "text-rose-600"
                          }`}>
                            {formatPercent(activeReport.analise_horizontal_vertical.dre.lucro_liquido.analise_horizontal_porcentagem)}
                          </span>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-xl">
                        <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Estrutura Patrimonial</div>
                        <div className="text-lg font-bold text-slate-800 mt-1">
                          {formatBRL(activeReport.analise_horizontal_vertical.balanco_patrimonial.patrimonio_liquido.valores[1])}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5 flex items-center">
                          PL em relação ao Ativo: 
                          <span className="ml-1 font-semibold text-slate-700">
                            {formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.patrimonio_liquido.analise_vertical_porcentagem[1], false)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Core structural issue bento block */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-3">
                      <div className="flex items-center space-x-2 text-indigo-600">
                        <ShieldAlert className="h-5 w-5" />
                        <h4 className="text-sm font-display font-bold">Problema Central Estrutural</h4>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {activeReport.conclusao_gerencial.principal_problema_estrutural}
                      </p>
                    </div>

                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-3">
                      <div className="flex items-center space-x-2 text-rose-600">
                        <AlertTriangle className="h-5 w-5" />
                        <h4 className="text-sm font-display font-bold">Principal Risco Iminente</h4>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {activeReport.conclusao_gerencial.principal_risco}
                      </p>
                    </div>

                  </div>
                </div>
              )}

              {/* TAB CONTENT: 2. BALANÇO & DRE (HORIZONTAL & VERTICAL) */}
              {activeTab === "balanco" && (
                <div className="space-y-6">
                  
                  {/* Interactive charts */}
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    
                    {/* BP Chart */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">ESTRUTURA DE ATIVOS E OBRIGAÇÕES (R$)</h4>
                        <p className="text-xs text-slate-600">Comparativo Ativo Circulante/Não Circulante e passivos com PL correspondente</p>
                      </div>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={getBalancoChartData()}
                            margin={{ top: 20, right: 10, left: 10, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                            <YAxis tickFormatter={(val) => `R$ ${(val / 1000000).toFixed(0)}M`} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                            <Tooltip 
                              formatter={(value: any) => [formatBRL(Number(value)), ""]}
                              contentStyle={{ fontSize: 12, borderRadius: 8 }}
                            />
                            <Legend wrapperStyle={{ fontSize: 10 }} />
                            <Bar dataKey="Circulante" stackId="a" fill="#3b82f6" name="Ativo Circulante" />
                            <Bar dataKey="Não Circulante" stackId="a" fill="#1d4ed8" name="Ativo Não Circulante" />
                            <Bar dataKey="Passivo Circulante" stackId="b" fill="#f87171" name="Passivo Circulante" />
                            <Bar dataKey="Passivo Não Circulante" stackId="b" fill="#b91c1c" name="Passivo Não Circulante" />
                            <Bar dataKey="Patrimônio Líquido" stackId="b" fill="#10b981" name="Patrimônio Líquido" />
                            <Bar dataKey="PL Negativo" stackId="b" fill="#000000" name="Passivo a Descoberto" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* DRE Chart */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">PERFORMANCE OPERACIONAL (DRE)</h4>
                        <p className="text-xs text-slate-600">Evolução do faturamento, resultado bruto e margens de lucratividade líquida</p>
                      </div>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={getDreChartData()}
                            margin={{ top: 20, right: 10, left: 10, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="year" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                            <YAxis tickFormatter={(val) => `R$ ${(val / 1000000).toFixed(0)}M`} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                            <Tooltip 
                              formatter={(value: any) => [formatBRL(Number(value)), ""]}
                              contentStyle={{ fontSize: 12, borderRadius: 8 }}
                            />
                            <Legend wrapperStyle={{ fontSize: 10 }} />
                            <ReferenceLine y={0} stroke="#64748b" />
                            <Bar dataKey="Receita Líquida" fill="#6366f1" />
                            <Bar dataKey="Resultado Bruto" fill="#818cf8" />
                            <Bar dataKey="Resultado Operacional" fill="#a5b4fc" />
                            <Bar dataKey="Lucro/Prejuízo Líquido" fill="#10b981">
                              {getDreChartData().map((entry, index) => (
                                <Cell 
                                  key={`cell-${index}`} 
                                  fill={entry["Lucro/Prejuízo Líquido"] >= 0 ? "#10b981" : "#ef4444"} 
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                  </div>

                  {/* BP TABLE */}
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">BALANÇO PATRIMONIAL INTEGRADO</h4>
                      <p className="text-xs text-slate-600 mt-0.5">Visão analítica com análise vertical (AV) e variação horizontal (AH)</p>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold font-mono">
                            <th className="p-4">Conta Patrimonial</th>
                            <th className="p-4 text-right">{activeReport.analise_horizontal_vertical.balanco_patrimonial.anos[0]}</th>
                            <th className="p-4 text-right">AV (A-1)</th>
                            <th className="p-4 text-right">{activeReport.analise_horizontal_vertical.balanco_patrimonial.anos[1]}</th>
                            <th className="p-4 text-right">AV (Atual)</th>
                            <th className="p-4 text-right">Var. AH</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          
                          {/* AC */}
                          <tr>
                            <td className="p-4 font-semibold text-slate-900">ATIVO CIRCULANTE (AC)</td>
                            <td className="p-4 text-right font-mono">{formatBRL(activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_circulante.valores[0])}</td>
                            <td className="p-4 text-right text-slate-500 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_circulante.analise_vertical_porcentagem[0], false)}</td>
                            <td className="p-4 text-right font-semibold font-mono text-slate-900">{formatBRL(activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_circulante.valores[1])}</td>
                            <td className="p-4 text-right text-slate-500 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_circulante.analise_vertical_porcentagem[1], false)}</td>
                            <td className={`p-4 text-right font-semibold font-mono ${activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_circulante.analise_horizontal_porcentagem >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                              {formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_circulante.analise_horizontal_porcentagem)}
                            </td>
                          </tr>

                          {/* ANC */}
                          <tr>
                            <td className="p-4 font-semibold text-slate-900">ATIVO NÃO CIRCULANTE (ANC)</td>
                            <td className="p-4 text-right font-mono">{formatBRL(activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_nao_circulante.valores[0])}</td>
                            <td className="p-4 text-right text-slate-500 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_nao_circulante.analise_vertical_porcentagem[0], false)}</td>
                            <td className="p-4 text-right font-semibold font-mono text-slate-900">{formatBRL(activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_nao_circulante.valores[1])}</td>
                            <td className="p-4 text-right text-slate-500 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_nao_circulante.analise_vertical_porcentagem[1], false)}</td>
                            <td className={`p-4 text-right font-semibold font-mono ${activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_nao_circulante.analise_horizontal_porcentagem >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                              {formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_nao_circulante.analise_horizontal_porcentagem)}
                            </td>
                          </tr>

                          {/* Ativo Total Base Row */}
                          <tr className="bg-slate-50 font-bold text-slate-900">
                            <td className="p-4 uppercase">ATIVO TOTAL</td>
                            <td className="p-4 text-right font-mono">{formatBRL(
                              activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_circulante.valores[0] + 
                              activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_nao_circulante.valores[0]
                            )}</td>
                            <td className="p-4 text-right font-mono">100,00%</td>
                            <td className="p-4 text-right font-mono">{formatBRL(
                              activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_circulante.valores[1] + 
                              activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_nao_circulante.valores[1]
                            )}</td>
                            <td className="p-4 text-right font-mono">100,00%</td>
                            <td className="p-4 text-right font-mono">
                              {formatPercent(
                                ((activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_circulante.valores[1] + activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_nao_circulante.valores[1]) /
                                (activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_circulante.valores[0] + activeReport.analise_horizontal_vertical.balanco_patrimonial.ativo_nao_circulante.valores[0]) - 1) * 100
                              )}
                            </td>
                          </tr>

                          {/* PC */}
                          <tr>
                            <td className="p-4 font-semibold text-slate-900">PASSIVO CIRCULANTE (PC)</td>
                            <td className="p-4 text-right font-mono">{formatBRL(activeReport.analise_horizontal_vertical.balanco_patrimonial.passivo_circulante.valores[0])}</td>
                            <td className="p-4 text-right text-slate-500 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.passivo_circulante.analise_vertical_porcentagem[0], false)}</td>
                            <td className="p-4 text-right font-semibold font-mono text-slate-900">{formatBRL(activeReport.analise_horizontal_vertical.balanco_patrimonial.passivo_circulante.valores[1])}</td>
                            <td className="p-4 text-right text-slate-500 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.passivo_circulante.analise_vertical_porcentagem[1], false)}</td>
                            <td className={`p-4 text-right font-semibold font-mono ${activeReport.analise_horizontal_vertical.balanco_patrimonial.passivo_circulante.analise_horizontal_porcentagem >= 0 ? "text-rose-600" : "text-emerald-600"}`}>
                              {formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.passivo_circulante.analise_horizontal_porcentagem)}
                            </td>
                          </tr>

                          {/* PNC */}
                          <tr>
                            <td className="p-4 font-semibold text-slate-900">PASSIVO NÃO CIRCULANTE (PNC)</td>
                            <td className="p-4 text-right font-mono">{formatBRL(activeReport.analise_horizontal_vertical.balanco_patrimonial.passivo_nao_circulante.valores[0])}</td>
                            <td className="p-4 text-right text-slate-500 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.passivo_nao_circulante.analise_vertical_porcentagem[0], false)}</td>
                            <td className="p-4 text-right font-semibold font-mono text-slate-900">{formatBRL(activeReport.analise_horizontal_vertical.balanco_patrimonial.passivo_nao_circulante.valores[1])}</td>
                            <td className="p-4 text-right text-slate-500 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.passivo_nao_circulante.analise_vertical_porcentagem[1], false)}</td>
                            <td className={`p-4 text-right font-semibold font-mono ${activeReport.analise_horizontal_vertical.balanco_patrimonial.passivo_nao_circulante.analise_horizontal_porcentagem >= 0 ? "text-rose-600" : "text-emerald-600"}`}>
                              {formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.passivo_nao_circulante.analise_horizontal_porcentagem)}
                            </td>
                          </tr>

                          {/* PL */}
                          <tr>
                            <td className="p-4 font-semibold text-slate-900">PATRIMÔNIO LÍQUIDO (PL)</td>
                            <td className={`p-4 text-right font-mono ${activeReport.analise_horizontal_vertical.balanco_patrimonial.patrimonio_liquido.valores[0] < 0 ? "text-rose-600" : ""}`}>
                              {formatBRL(activeReport.analise_horizontal_vertical.balanco_patrimonial.patrimonio_liquido.valores[0])}
                            </td>
                            <td className="p-4 text-right text-slate-500 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.patrimonio_liquido.analise_vertical_porcentagem[0], false)}</td>
                            <td className={`p-4 text-right font-semibold font-mono ${activeReport.analise_horizontal_vertical.balanco_patrimonial.patrimonio_liquido.valores[1] < 0 ? "text-rose-600" : "text-slate-900"}`}>
                              {formatBRL(activeReport.analise_horizontal_vertical.balanco_patrimonial.patrimonio_liquido.valores[1])}
                            </td>
                            <td className="p-4 text-right text-slate-500 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.patrimonio_liquido.analise_vertical_porcentagem[1], false)}</td>
                            <td className={`p-4 text-right font-semibold font-mono ${activeReport.analise_horizontal_vertical.balanco_patrimonial.patrimonio_liquido.analise_horizontal_porcentagem >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                              {formatPercent(activeReport.analise_horizontal_vertical.balanco_patrimonial.patrimonio_liquido.analise_horizontal_porcentagem)}
                            </td>
                          </tr>

                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* DRE TABLE */}
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">DEMONSTRAÇÃO DO RESULTADO DO EXERCÍCIO (DRE)</h4>
                      <p className="text-xs text-slate-600 mt-0.5">Análise das margens de rentabilidade e desempenho operacional acumulado</p>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold font-mono">
                            <th className="p-4">Linha da DRE</th>
                            <th className="p-4 text-right">{activeReport.analise_horizontal_vertical.dre.anos[0]}</th>
                            <th className="p-4 text-right">AV (A-1)</th>
                            <th className="p-4 text-right">{activeReport.analise_horizontal_vertical.dre.anos[1]}</th>
                            <th className="p-4 text-right">AV (Atual)</th>
                            <th className="p-4 text-right">Var. AH</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          
                          {/* Receita */}
                          <tr>
                            <td className="p-4 font-semibold text-slate-900">RECEITA OPERACIONAL LÍQUIDA</td>
                            <td className="p-4 text-right font-mono">{formatBRL(activeReport.analise_horizontal_vertical.dre.receita_liquida.valores[0])}</td>
                            <td className="p-4 text-right text-slate-500 font-mono">100,00%</td>
                            <td className="p-4 text-right font-semibold font-mono text-slate-900">{formatBRL(activeReport.analise_horizontal_vertical.dre.receita_liquida.valores[1])}</td>
                            <td className="p-4 text-right text-slate-500 font-mono">100,00%</td>
                            <td className={`p-4 text-right font-semibold font-mono ${activeReport.analise_horizontal_vertical.dre.receita_liquida.analise_horizontal_porcentagem >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                              {formatPercent(activeReport.analise_horizontal_vertical.dre.receita_liquida.analise_horizontal_porcentagem)}
                            </td>
                          </tr>

                          {/* Custos */}
                          <tr>
                            <td className="p-4 pl-6 text-slate-500">(-) Custos de Vendas (CPV/CSP)</td>
                            <td className="p-4 text-right font-mono">{formatBRL(activeReport.analise_horizontal_vertical.dre.custos.valores[0])}</td>
                            <td className="p-4 text-right text-slate-400 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.dre.custos.analise_vertical_porcentagem[0], false)}</td>
                            <td className="p-4 text-right font-mono">{formatBRL(activeReport.analise_horizontal_vertical.dre.custos.valores[1])}</td>
                            <td className="p-4 text-right text-slate-400 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.dre.custos.analise_vertical_porcentagem[1], false)}</td>
                            <td className={`p-4 text-right font-mono ${activeReport.analise_horizontal_vertical.dre.custos.valores[1] <= activeReport.analise_horizontal_vertical.dre.custos.valores[0] ? "text-rose-600" : "text-emerald-600"}`}>
                              {formatPercent(activeReport.analise_horizontal_vertical.dre.custos.analise_horizontal_porcentagem)}
                            </td>
                          </tr>

                          {/* Margem Bruta */}
                          <tr className="bg-slate-50 font-semibold text-slate-900">
                            <td className="p-4">(=) RESULTADO BRUTO</td>
                            <td className="p-4 text-right font-mono">{formatBRL(activeReport.analise_horizontal_vertical.dre.resultado_bruto.valores[0])}</td>
                            <td className="p-4 text-right text-slate-500 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.dre.resultado_bruto.analise_vertical_porcentagem[0], false)}</td>
                            <td className="p-4 text-right font-semibold font-mono">{formatBRL(activeReport.analise_horizontal_vertical.dre.resultado_bruto.valores[1])}</td>
                            <td className="p-4 text-right text-slate-500 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.dre.resultado_bruto.analise_vertical_porcentagem[1], false)}</td>
                            <td className={`p-4 text-right font-semibold font-mono ${activeReport.analise_horizontal_vertical.dre.resultado_bruto.analise_horizontal_porcentagem >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                              {formatPercent(activeReport.analise_horizontal_vertical.dre.resultado_bruto.analise_horizontal_porcentagem)}
                            </td>
                          </tr>

                          {/* Despesas */}
                          <tr>
                            <td className="p-4 pl-6 text-slate-500">(-) Despesas Administrativas / Vendas / Gerais</td>
                            <td className="p-4 text-right font-mono">{formatBRL(activeReport.analise_horizontal_vertical.dre.despesas_operacionais.valores[0])}</td>
                            <td className="p-4 text-right text-slate-400 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.dre.despesas_operacionais.analise_vertical_porcentagem[0], false)}</td>
                            <td className="p-4 text-right font-mono">{formatBRL(activeReport.analise_horizontal_vertical.dre.despesas_operacionais.valores[1])}</td>
                            <td className="p-4 text-right text-slate-400 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.dre.despesas_operacionais.analise_vertical_porcentagem[1], false)}</td>
                            <td className={`p-4 text-right font-mono ${activeReport.analise_horizontal_vertical.dre.despesas_operacionais.valores[1] <= activeReport.analise_horizontal_vertical.dre.despesas_operacionais.valores[0] ? "text-rose-600" : "text-emerald-600"}`}>
                              {formatPercent(activeReport.analise_horizontal_vertical.dre.despesas_operacionais.analise_horizontal_porcentagem)}
                            </td>
                          </tr>

                          {/* Resultado Operacional */}
                          <tr className="bg-slate-50 font-semibold text-slate-900">
                            <td className="p-4">(=) RESULTADO OPERACIONAL (EBIT)</td>
                            <td className="p-4 text-right font-mono">{formatBRL(activeReport.analise_horizontal_vertical.dre.resultado_operacional.valores[0])}</td>
                            <td className="p-4 text-right text-slate-500 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.dre.resultado_operacional.analise_vertical_porcentagem[0], false)}</td>
                            <td className="p-4 text-right font-semibold font-mono">{formatBRL(activeReport.analise_horizontal_vertical.dre.resultado_operacional.valores[1])}</td>
                            <td className="p-4 text-right text-slate-500 font-mono">{formatPercent(activeReport.analise_horizontal_vertical.dre.resultado_operacional.analise_vertical_porcentagem[1], false)}</td>
                            <td className={`p-4 text-right font-semibold font-mono ${activeReport.analise_horizontal_vertical.dre.resultado_operacional.analise_horizontal_porcentagem >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                              {formatPercent(activeReport.analise_horizontal_vertical.dre.resultado_operacional.analise_horizontal_porcentagem)}
                            </td>
                          </tr>

                          {/* Lucro Liquido */}
                          <tr className="bg-indigo-50 font-bold text-indigo-950">
                            <td className="p-4 uppercase">LUCRO / (PREJUÍZO) LÍQUIDO DO EXERCÍCIO</td>
                            <td className="p-4 text-right font-mono">{formatBRL(activeReport.analise_horizontal_vertical.dre.lucro_liquido.valores[0])}</td>
                            <td className="p-4 text-right font-mono">{formatPercent(activeReport.analise_horizontal_vertical.dre.lucro_liquido.analise_vertical_porcentagem[0], false)}</td>
                            <td className="p-4 text-right font-mono">{formatBRL(activeReport.analise_horizontal_vertical.dre.lucro_liquido.valores[1])}</td>
                            <td className="p-4 text-right font-mono">{formatPercent(activeReport.analise_horizontal_vertical.dre.lucro_liquido.analise_vertical_porcentagem[1], false)}</td>
                            <td className={`p-4 text-right font-mono ${activeReport.analise_horizontal_vertical.dre.lucro_liquido.analise_horizontal_porcentagem >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                              {formatPercent(activeReport.analise_horizontal_vertical.dre.lucro_liquido.analise_horizontal_porcentagem)}
                            </td>
                          </tr>

                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              )}

              {/* TAB CONTENT: 3. INDICADORES FINANCEIROS */}
              {activeTab === "indicadores" && (
                <div className="space-y-6">
                  
                  {/* Indicators Grid */}
                  <div className="grid grid-cols-1 gap-6">
                    {activeReport.indicadores_financeiros.map((ind, index) => {
                      const isGrowing = ind.resultado_ano_atual >= ind.resultado_ano_anterior;
                      // Handle custom color for Leverage (lower endividamento is usually better)
                      const isPositiveChange = ind.categoria === "Estrutura de Capital" 
                        ? !isGrowing 
                        : isGrowing;

                      return (
                        <div key={index} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
                          
                          {/* Top bar indicator */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                            <div className="flex items-center space-x-2">
                              <span className="text-[10px] bg-slate-100 text-slate-700 font-mono px-2.5 py-0.5 rounded-full uppercase tracking-wider font-semibold">
                                {ind.categoria}
                              </span>
                              <h4 className="text-md font-display font-bold text-slate-900">{ind.nome}</h4>
                            </div>
                            
                            <div className="flex items-center space-x-4">
                              <div className="text-right">
                                <div className="text-[9px] text-slate-400 font-mono">ANO ANTERIOR</div>
                                <div className="text-sm font-bold text-slate-600 font-mono">{ind.resultado_ano_anterior.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}</div>
                              </div>
                              <ArrowRightLeft className="h-4 w-4 text-slate-300" />
                              <div className="text-right">
                                <div className="text-[9px] text-slate-400 font-mono">ANO ATUAL</div>
                                <div className="text-sm font-bold text-slate-900 font-mono flex items-center justify-end space-x-1">
                                  <span>{ind.resultado_ano_atual.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}</span>
                                  {ind.resultado_ano_atual !== ind.resultado_ano_anterior && (
                                    <span>
                                      {isPositiveChange ? (
                                        <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                                      ) : (
                                        <TrendingDown className="h-3.5 w-3.5 text-rose-500" />
                                      )}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Analytical Formulas Math Callout */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                            
                            {/* Equation and calculations */}
                            <div className="md:col-span-1 p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                              <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                                <span>FÓRMULA</span>
                                <span>{ind.formula}</span>
                              </div>
                              
                              {/* Subs */}
                              <div className="space-y-1">
                                <div className="flex items-center justify-between text-[10px] text-slate-500">
                                  <span>Substituição (A-1):</span>
                                  <span className="font-mono">{ind.substituicao_numerica_ano_anterior}</span>
                                </div>
                                <div className="flex items-center justify-between text-[10px] text-slate-500">
                                  <span>Substituição (Atual):</span>
                                  <span className="font-mono">{ind.substituicao_numerica_ano_atual}</span>
                                </div>
                              </div>
                            </div>

                            {/* Qualitative CPC evaluation */}
                            <div className="md:col-span-2 text-xs text-slate-600 leading-relaxed pl-0 md:pl-2">
                              <div className="font-semibold text-slate-800 flex items-center mb-1">
                                <Info className="h-3.5 w-3.5 mr-1 text-indigo-500" /> Análise do Especialista CPC:
                              </div>
                              {ind.interpretacao}
                            </div>

                          </div>

                          {/* Graphical comparison bar */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono">
                              <span>EVOLUÇÃO GRAFICA DO ÍNDICE</span>
                              <span>Var: {formatPercent(((ind.resultado_ano_atual / (ind.resultado_ano_anterior || 1)) - 1) * 100)}</span>
                            </div>
                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden relative">
                              <div 
                                className={`h-full rounded-full transition-all duration-1000 ${
                                  isPositiveChange ? "bg-emerald-500" : "bg-rose-500"
                                }`}
                                style={{ 
                                  width: `${Math.min(100, Math.max(10, (ind.resultado_ano_atual / (Math.max(ind.resultado_ano_anterior, ind.resultado_ano_atual, 1) || 1)) * 100))}%` 
                                }}
                              />
                            </div>
                          </div>

                        </div>
                      );
                    })}
                  </div>

                </div>
              )}

              {/* TAB CONTENT: 4. PARECER DE RISCO, ANOMALIAS E PLANO DE AÇÃO */}
              {activeTab === "riscos" && (
                <div className="space-y-6">
                  
                  {/* Anomalies section */}
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
                    <h3 className="text-md font-display font-bold text-slate-900 flex items-center">
                      <ShieldAlert className="h-5 w-5 mr-2 text-rose-500" /> Anomalias e Padrões Contábeis Detectados
                    </h3>
                    <p className="text-xs text-slate-500">
                      Varredura automatizada efetuada na base de dados para identificar quebras estruturais ou anomalias contábeis graves:
                    </p>

                    <div className="space-y-4">
                      {activeReport.mapa_riscos_anomalias.anomalias_detectadas.map((anom, idx) => (
                        <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold text-slate-900 flex items-center">
                              <span className="w-2 h-2 rounded-full bg-indigo-500 mr-2 animate-pulse"></span>
                              {anom.tipo}
                            </h4>
                            <span className="text-[9px] font-mono font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md">
                              IDENTIFICADO
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {anom.causas_provaveis}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Classification of risks bento row */}
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
                    <h3 className="text-md font-display font-bold text-slate-900 flex items-center">
                      <AlertTriangle className="h-5 w-5 mr-2 text-amber-500" /> Grade de Riscos Corporativos
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {activeReport.mapa_riscos_anomalias.classificacao_riscos.map((risk, idx) => {
                        const isCritical = risk.grau === "Crítico";
                        const isRelevante = risk.grau === "Relevante";
                        const isModerado = risk.grau === "Moderado";

                        return (
                          <div 
                            key={idx} 
                            className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                              isCritical 
                                ? "bg-rose-50/50 border-rose-200 text-rose-950 shadow-sm" 
                                : isRelevante
                                ? "bg-amber-50/40 border-amber-200 text-amber-950"
                                : isModerado
                                ? "bg-blue-50/40 border-blue-200 text-blue-950"
                                : "bg-slate-50 border-slate-200 text-slate-950"
                            }`}
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] uppercase font-mono font-bold tracking-wider opacity-60">RISCO CATEGORIA</span>
                                <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-bold border ${
                                  isCritical 
                                    ? "bg-rose-500 text-white border-rose-600" 
                                    : isRelevante
                                    ? "bg-amber-500 text-white border-amber-600"
                                    : "bg-blue-500 text-white border-blue-600"
                                }`}>
                                  {risk.grau.toUpperCase()}
                                </span>
                              </div>
                              <h4 className="text-xs font-bold font-display">{risk.categoria}</h4>
                            </div>
                            
                            <p className="text-xs opacity-80 leading-relaxed font-sans">
                              {risk.impacto_potencial}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Core strategist recommendations - tactical plan */}
                  <div className="bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-lg p-6 space-y-5">
                    <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
                      <Sparkles className="h-5 w-5 text-indigo-400" />
                      <h3 className="text-md font-display font-bold">Plano de Mitigação & Trajetória estratégica</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-mono text-indigo-400 uppercase font-bold tracking-wide">PLANO DE REESTRUTURAÇÃO SUGERIDO</div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {activeReport.conclusao_gerencial.prioridade_de_correcao}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <div className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-wide">TRAJETÓRIA E ESTIMATIVA FUTURA</div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {activeReport.conclusao_gerencial.trajetoria_futura}
                        </p>
                      </div>
                    </div>
                  </div>

                </div>
              )}

            </>
          )}

          {/* INITIAL SCREEN WHEN NO REPORT OR HISTORY */}
          {!loading && !activeReport && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 text-center flex flex-col items-center justify-center space-y-4 py-16">
              <div className="p-4 bg-slate-50 text-slate-400 rounded-full">
                <FileText className="h-10 w-10" />
              </div>
              <h3 className="text-md font-display font-bold text-slate-800">Pronto para diagnóstico financeiro</h3>
              <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                Faça o upload de um arquivo contábil em formato PDF ou cole os balanços corporativos no formulário à esquerda para gerar o parecer.
              </p>
            </div>
          )}

        </section>

      </main>

      {/* FOOTER SECTION */}
      <footer className="bg-slate-900 text-white border-t border-slate-800 py-6 text-xs text-center mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p className="text-slate-400 font-display">
            Analista Financeiro Sênior AI — Desenvolvido em conformidade com as diretrizes do Comitê de Pronunciamentos Contábeis (CPC) e IFRS.
          </p>
          <p className="text-slate-500 text-[10px] font-mono">
            Este relatório automatizado serve como diagnóstico de suporte estratégico e não substitui auditorias formais independentes.
          </p>
        </div>
      </footer>

    </div>
  );
}
