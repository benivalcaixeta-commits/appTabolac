import React from 'react';
import { Production, Outflow, CheeseType, Client } from '../types';
import { Milk, Package, AlertTriangle, ChevronRight, TrendingUp, Calendar, ArrowUpRight, ArrowDownRight, Users } from 'lucide-react';

interface DashboardTabProps {
  productions: Production[];
  outflows: Outflow[];
  cheeseTypes: CheeseType[];
  clients: Client[];
  setActiveTab: (tab: string) => void;
  openNewProductionModal: () => void;
  openNewOutflowModal: () => void;
}

export default function DashboardTab({
  productions,
  outflows,
  cheeseTypes,
  clients,
  setActiveTab,
  openNewProductionModal,
  openNewOutflowModal
}: DashboardTabProps) {

  // 1. Calcular estoque atual para cada tipo de queijo
  const getCheeseStock = (typeId: string) => {
    const producedPieces = productions
      .filter(p => p.cheeseTypeId === typeId)
      .reduce((sum, p) => sum + p.piecesQuantity, 0);

    const producedWeight = productions
      .filter(p => p.cheeseTypeId === typeId)
      .reduce((sum, p) => sum + p.weightKg, 0);

    const exitedPieces = outflows
      .filter(o => o.cheeseTypeId === typeId)
      .reduce((sum, o) => sum + o.piecesQuantity, 0);

    const exitedWeight = outflows
      .filter(o => o.cheeseTypeId === typeId)
      .reduce((sum, o) => sum + o.weightKg, 0);

    return {
      pieces: Math.max(0, producedPieces - exitedPieces),
      weight: Math.max(0, parseFloat((producedWeight - exitedWeight).toFixed(2)))
    };
  };

  // 2. Identificar queijos abaixo do estoque mínimo
  const lowStockCheeses = cheeseTypes.map(type => {
    const stock = getCheeseStock(type.id);
    return {
      ...type,
      currentPieces: stock.pieces,
      currentWeight: stock.weight,
      isLow: stock.pieces < type.minStock
    };
  }).filter(c => c.isLow);

  // 3. Resumo Geral de Produção (Métricas Totais)
  // Somar o leite de lotes diferentes se encontrar dois lançamentos de lotes iguais so soma um valor
  const seenBatchesForTotal = new Set<string>();
  const totalMilk = productions.reduce((sum, p) => {
    const batchKey = p.batch ? p.batch.trim().toUpperCase() : '';
    if (batchKey) {
      if (seenBatchesForTotal.has(batchKey)) {
        return sum;
      }
      seenBatchesForTotal.add(batchKey);
    }
    return sum + p.milkQuantity;
  }, 0);
  const totalPieces = productions.reduce((sum, p) => sum + p.piecesQuantity, 0);
  const totalWeightProduced = productions.reduce((sum, p) => sum + p.weightKg, 0);
  
  // Rendimento médio global: Litros de leite por kg de queijo produzido
  const globalYield = totalWeightProduced > 0 ? (totalMilk / totalWeightProduced).toFixed(1) : '0';
  // Rendimento médio global: Litros de leite por peça de queijo produzida
  const globalPiecesYield = totalPieces > 0 ? (totalMilk / totalPieces).toFixed(1) : '0';

  // 4. Agrupamento por data para o Relatório de Rendimento Diário
  const getDailyReport = () => {
    const dailyData: { [date: string]: { milk: number; pieces: number; weight: number; count: number } } = {};
    const seenBatchesForDaily = new Set<string>();
    
    // Agrupa produções por data
    productions.forEach(p => {
      if (!dailyData[p.date]) {
        dailyData[p.date] = { milk: 0, pieces: 0, weight: 0, count: 0 };
      }
      const batchKey = p.batch ? p.batch.trim().toUpperCase() : '';
      let shouldAddMilk = true;
      if (batchKey) {
        if (seenBatchesForDaily.has(batchKey)) {
          shouldAddMilk = false;
        } else {
          seenBatchesForDaily.add(batchKey);
        }
      }

      if (shouldAddMilk) {
        dailyData[p.date].milk += p.milkQuantity;
      }
      dailyData[p.date].pieces += p.piecesQuantity;
      dailyData[p.date].weight += p.weightKg;
      dailyData[p.date].count += 1;
    });

    // Converte para array e ordena decrescente por data (mais recente primeiro)
    return Object.entries(dailyData)
      .map(([date, data]) => {
        const yieldPerPiece = data.pieces > 0 ? (data.milk / data.pieces).toFixed(1) : '0';
        const yieldPerKg = data.weight > 0 ? (data.milk / data.weight).toFixed(1) : '0';
        return {
          date,
          milk: data.milk,
          pieces: data.pieces,
          weight: data.weight,
          yieldPerPiece,
          yieldPerKg,
          batchesCount: data.count
        };
      })
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5); // exibe os últimos 5 dias com atividade
  };

  const dailyReports = getDailyReport();

  // Formatar data para exibição brasileira (DD/MM)
  const formatShortDate = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}`;
    }
    return dateStr;
  };

  // Encontrar o maior volume de leite diário para escala do gráfico SVG
  const maxDailyMilk = dailyReports.length > 0 ? Math.max(...dailyReports.map(d => d.milk)) : 100;

  return (
    <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6 bg-slate-50/50 no-scrollbar">
      
      {/* Mensagem de Boas-vindas / Cabeçalho Rápido */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-bold text-brand-600 block mb-0.5 tracking-wider">Painel Geral</span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Queijo Tabolac</h1>
        </div>
        <div className="bg-brand-50 px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-brand-100/60 shadow-sm">
          <Calendar className="w-3.5 h-3.5 text-brand-600 animate-pulse" />
          <span className="text-[10px] font-bold text-brand-800">Hoje: {formatShortDate('2026-06-29')}</span>
        </div>
      </div>

      {/* Alertas de Estoque Mínimo (Sleek Theme Overlay) */}
      {lowStockCheeses.length > 0 && (
        <div id="min-stock-alerts-box" className="bg-rose-50 border-l-4 border-rose-500 rounded-r-2xl p-4 shadow-sm space-y-2">
          <div className="flex items-center gap-2 text-rose-800">
            <AlertTriangle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
            <h3 className="font-extrabold text-xs uppercase tracking-wider">Alerta de Estoque Crítico ({lowStockCheeses.length})</h3>
          </div>
          <p className="text-[11px] text-rose-700/90 leading-relaxed">
            Os seguintes itens estão abaixo do estoque de segurança estipulado:
          </p>
          <div className="space-y-1.5 pt-1 max-h-36 overflow-y-auto pr-1 no-scrollbar">
            {lowStockCheeses.map(cheese => (
              <div 
                key={cheese.id} 
                onClick={() => setActiveTab('estoque')}
                className="flex items-center justify-between text-xs bg-white p-2.5 rounded-xl border border-rose-100 hover:border-rose-200 active:bg-rose-100/40 transition-all cursor-pointer"
              >
                <span className="font-bold text-slate-800">{cheese.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 text-[10px]">Min: {cheese.minStock} pçs</span>
                  <span className="px-2 py-0.5 bg-rose-100 text-rose-700 rounded-full font-extrabold text-[9px]">
                    Atual: {cheese.currentPieces} pçs
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Atalhos de Ação Rápida */}
      <div id="quick-actions" className="grid grid-cols-2 gap-3.5">
        <button
          id="btn-quick-production"
          onClick={openNewProductionModal}
          className="flex flex-col items-start p-4 bg-brand-600 text-white rounded-2xl shadow-sm hover:bg-brand-700 active:scale-95 transition-all text-left group"
        >
          <div className="p-2 bg-white/10 rounded-xl mb-3 group-hover:bg-white/20 transition-all">
            <ArrowUpRight className="w-5 h-5 text-white" />
          </div>
          <span className="font-extrabold text-sm leading-tight tracking-tight">Nova Produção</span>
          <span className="text-[10px] text-brand-100/80 mt-1 leading-normal">Registrar lote fabricado</span>
        </button>

        <button
          id="btn-quick-outflow"
          onClick={openNewOutflowModal}
          className="flex flex-col items-start p-4 bg-slate-900 text-white rounded-2xl shadow-sm hover:bg-slate-800 active:scale-95 transition-all text-left group"
        >
          <div className="p-2 bg-white/10 rounded-xl mb-3 group-hover:bg-white/20 transition-all">
            <ArrowDownRight className="w-5 h-5 text-brand-400" />
          </div>
          <span className="font-extrabold text-sm leading-tight tracking-tight">Dar Saída</span>
          <span className="text-[10px] text-slate-300 mt-1 leading-normal">Venda / Retirada rápida</span>
        </button>
      </div>

      {/* Cards de Métricas Principais */}
      <div id="metric-cards" className="grid grid-cols-2 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3.5">
          <div className="p-3 bg-brand-50 text-brand-600 rounded-xl">
            <Milk className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none block mb-1">Total Leite</span>
            <span className="text-base font-black text-slate-900">{totalMilk} L</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3.5">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none block mb-1">Total Peças</span>
            <span className="text-base font-black text-slate-900">{totalPieces} pçs</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3.5 col-span-2">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="flex-1 flex justify-between items-center">
            <div>
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none block mb-1">Rendimento Médio de Leite (Peso)</span>
              <span className="text-sm font-black text-brand-600 block">
                {globalYield} Litros por Quilo (L/kg)
              </span>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-slate-400 block mb-0.5">Por Peça (pç)</span>
              <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                {globalPiecesYield} L/pç
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Gráfico Visual de Volume de Leite Diário */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">Volume de Leite Diário (Litros)</h3>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Últimos dias</span>
        </div>

        {dailyReports.length === 0 ? (
          <div className="h-28 flex items-center justify-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            Sem dados de produção disponíveis.
          </div>
        ) : (
          <div className="space-y-3.5">
            {dailyReports.map((report) => {
              const pct = (report.milk / maxDailyMilk) * 100;
              return (
                <div key={report.date} className="space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-700 font-semibold">
                    <span>{formatShortDate(report.date)}</span>
                    <span className="font-extrabold text-brand-600">{report.milk} L</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-brand-500 to-brand-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(5, pct)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Relatório de Rendimento Diário Automático */}
      <div id="daily-yield-report-section" className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">Eficiência de Conversão</h3>
            <p className="text-[10px] text-slate-400">Rendimento de leite em queijo pronto</p>
          </div>
          <button 
            onClick={() => setActiveTab('producao')} 
            className="text-xs text-brand-600 font-extrabold hover:underline flex items-center gap-0.5"
          >
            Ver Todas
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {dailyReports.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            Ainda não há registros de produção para gerar relatórios.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {dailyReports.map((report) => {
              const yieldNum = parseFloat(report.yieldPerPiece);
              let efficiencyLabel = 'Excelente conversão';
              let efficiencyColor = 'text-emerald-700 bg-emerald-50 border-emerald-100/60';
              
              if (yieldNum > 10.0) {
                efficiencyLabel = 'Rendimento típico (Queijo Maduro)';
                efficiencyColor = 'text-brand-700 bg-brand-50 border-brand-100/60';
              } else if (yieldNum > 7.0) {
                efficiencyLabel = 'Conversão regular';
                efficiencyColor = 'text-amber-700 bg-amber-50 border-amber-100/60';
              }

              return (
                <div key={report.date} className="py-3.5 first:pt-0 last:pb-0 space-y-2.5">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 bg-brand-600 rounded-full"></div>
                      <span className="text-xs font-bold text-slate-800">
                        {formatShortDate(report.date)}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        ({report.batchesCount} {report.batchesCount === 1 ? 'lote' : 'lotes'})
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-black text-slate-850 block">
                        {report.pieces} peças
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Total {report.weight.toFixed(1)} kg
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                      <span>Usou {report.milk}L de leite</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-400">Rendimento:</span>
                      <span className="text-xs font-extrabold text-brand-600">
                        {report.yieldPerKg} L/kg
                      </span>
                    </div>
                  </div>

                  <div className={`text-[10px] font-bold px-3 py-1.5 rounded-xl border ${efficiencyColor} flex justify-between`}>
                    <span>{efficiencyLabel}</span>
                    <span className="font-mono">~ {report.yieldPerPiece} L/peça</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Estatísticas Rápidas de Clientes */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-slate-50 text-slate-600 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-slate-800">Clientes Ativos</h4>
            <span className="text-[10px] text-slate-400">{clients.length} parceiros cadastrados</span>
          </div>
        </div>
        <button 
          onClick={() => setActiveTab('clientes')}
          className="text-[11px] font-extrabold text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 active:scale-95 px-3.5 py-2 rounded-xl transition-all shadow-sm"
        >
          Gerenciar
        </button>
      </div>

    </div>
  );
}
