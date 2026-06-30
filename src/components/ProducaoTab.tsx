import React, { useState } from 'react';
import { Production, CheeseType } from '../types';
import { Plus, Search, Filter, Calendar, Award, Droplet, Layers, Archive, X, Settings, Trash2 } from 'lucide-react';

interface ProducaoTabProps {
  productions: Production[];
  cheeseTypes: CheeseType[];
  onAddProduction: (production: Omit<Production, 'id'>) => void;
  onUpdateProduction: (id: string, production: Omit<Production, 'id'>) => void;
  onDeleteProduction: (id: string) => void;
  showNewProductionForm: boolean;
  setShowNewProductionForm: (show: boolean) => void;
}

export default function ProducaoTab({
  productions,
  cheeseTypes,
  onAddProduction,
  onUpdateProduction,
  onDeleteProduction,
  showNewProductionForm,
  setShowNewProductionForm
}: ProducaoTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState('all');

  // Estados do formulário de cadastro
  const [date, setDate] = useState('2026-06-29'); // Inicializar com a data de hoje simulada
  const [batch, setBatch] = useState('');
  const [cheeseTypeId, setCheeseTypeId] = useState('');
  const [milkQuantity, setMilkQuantity] = useState('');
  const [piecesQuantity, setPiecesQuantity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [notes, setNotes] = useState('');

  // Estados extras de controle de CRUD
  const [editingProduction, setEditingProduction] = useState<Production | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Auto-gerar sugestão de lote ao alterar data ou tipo de queijo
  const handleDateOrTypeChange = (newDate: string, newTypeId: string) => {
    if (!newDate || editingProduction) return; // Não autogerar se estiver editando
    const cleanDate = newDate.replace(/-/g, '').substring(2); // ex: 2026-06-29 -> 260629
    
    // Contar quantas produções já existem nessa data para determinar sufixo (A, B, C...)
    const productionsOnDay = productions.filter(p => p.date === newDate).length;
    const suffix = String.fromCharCode(65 + productionsOnDay); // 65 é 'A'
    
    setBatch(`L${cleanDate}-${suffix}`);
    
    // Sugerir peso estimado se o tipo de queijo for alterado e piecesQuantity estiver preenchida
    if (newTypeId) {
      const selectedType = cheeseTypes.find(t => t.id === newTypeId);
      if (selectedType && piecesQuantity) {
        const estWeight = parseFloat((selectedType.avgWeight * Number(piecesQuantity)).toFixed(2));
        setWeightKg(String(estWeight));
      }
    }
  };

  // Atualizar peso estimado ao alterar a quantidade de peças
  const handlePiecesChange = (val: string) => {
    setPiecesQuantity(val);
    const numPieces = Number(val);
    if (!isNaN(numPieces) && cheeseTypeId) {
      const selectedType = cheeseTypes.find(t => t.id === cheeseTypeId);
      if (selectedType) {
        const estWeight = parseFloat((selectedType.avgWeight * numPieces).toFixed(2));
        setWeightKg(String(estWeight));
      }
    }
  };

  const handleStartEdit = (prod: Production) => {
    setEditingProduction(prod);
    setDate(prod.date);
    setBatch(prod.batch);
    setCheeseTypeId(prod.cheeseTypeId);
    setMilkQuantity(String(prod.milkQuantity));
    setPiecesQuantity(String(prod.piecesQuantity));
    setWeightKg(String(prod.weightKg));
    setNotes(prod.notes || '');
    setValidationError(null);
    setShowNewProductionForm(true);
  };

  const handleCloseModal = () => {
    setEditingProduction(null);
    setBatch('');
    setCheeseTypeId('');
    setMilkQuantity('');
    setPiecesQuantity('');
    setWeightKg('');
    setNotes('');
    setValidationError(null);
    setShowNewProductionForm(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!date || !batch || !cheeseTypeId || !milkQuantity || !piecesQuantity || !weightKg) {
      setValidationError('Por favor, preencha todos os campos obrigatórios!');
      return;
    }

    const productionData = {
      date,
      batch: batch.trim().toUpperCase(),
      cheeseTypeId,
      milkQuantity: Number(milkQuantity),
      piecesQuantity: Number(piecesQuantity),
      weightKg: Number(weightKg),
      notes: notes.trim()
    };

    if (editingProduction) {
      onUpdateProduction(editingProduction.id, productionData);
    } else {
      onAddProduction(productionData);
    }

    handleCloseModal();
  };

  // Filtrar produções
  const filteredProductions = productions.filter(p => {
    const cheeseType = cheeseTypes.find(t => t.id === p.cheeseTypeId);
    const matchesSearch = 
      p.batch.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (cheeseType && cheeseType.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.notes && p.notes.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = selectedTypeFilter === 'all' || p.cheeseTypeId === selectedTypeFilter;
    
    return matchesSearch && matchesType;
  });

  const getCheeseTypeName = (id: string) => {
    return cheeseTypes.find(t => t.id === id)?.name || 'Queijo Desconhecido';
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50/50">
      
      {/* Cabeçalho da Tab */}
      <div className="bg-white px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Produção de Lotes</h2>
          <p className="text-xs text-slate-400">Histórico de fabricação e rendimento diário</p>
        </div>
        <button
          id="btn-open-production-modal"
          onClick={() => {
            setShowNewProductionForm(true);
            handleDateOrTypeChange(date, cheeseTypeId);
          }}
          className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white px-3.5 py-2 rounded-xl font-extrabold text-xs shadow-sm transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Novo Lote
        </button>
      </div>

      {/* Barra de Pesquisa e Filtros */}
      <div className="bg-white px-5 py-3.5 border-b border-slate-100 space-y-3 shrink-0">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            id="search-batch-input"
            type="text"
            placeholder="Buscar por lote, queijo ou observação..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-slate-800 transition-all placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Filtrar:</span>
          <div className="flex-1 overflow-x-auto no-scrollbar flex gap-1.5 pb-0.5">
            <button
              onClick={() => setSelectedTypeFilter('all')}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                selectedTypeFilter === 'all'
                  ? 'bg-brand-50 text-brand-700 border-brand-100 font-extrabold'
                  : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100'
              }`}
            >
              Todos
            </button>
            {cheeseTypes.map(type => (
              <button
                key={type.id}
                onClick={() => setSelectedTypeFilter(type.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                  selectedTypeFilter === type.id
                    ? 'bg-brand-50 text-brand-700 border-brand-100 font-extrabold'
                    : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100'
                }`}
              >
                {type.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lista de Produção */}
      <div className="flex-1 overflow-y-auto p-5 space-y-3.5 no-scrollbar">
        {filteredProductions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center bg-white p-6 rounded-2xl border border-slate-100">
            <Layers className="w-12 h-12 text-slate-300 mb-2" />
            <p className="text-xs font-semibold text-slate-400">Nenhum lote de produção encontrado.</p>
            {(searchTerm || selectedTypeFilter !== 'all') && (
              <button 
                onClick={() => { setSearchTerm(''); setSelectedTypeFilter('all'); }}
                className="mt-2 text-xs font-bold text-brand-600 hover:underline"
              >
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          filteredProductions.map((prod) => {
            const yieldPerPiece = prod.piecesQuantity > 0 ? (prod.milkQuantity / prod.piecesQuantity).toFixed(1) : '0';
            const yieldPerKg = prod.weightKg > 0 ? (prod.milkQuantity / prod.weightKg).toFixed(1) : '0';
            
            return (
              <div 
                key={prod.id} 
                className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all space-y-3"
              >
                {/* Lote e Data */}
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="bg-brand-50 text-brand-700 font-extrabold text-[9px] px-2.5 py-0.5 rounded-full tracking-wider border border-brand-100/60 uppercase">
                      Lote {prod.batch}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">
                      {prod.date.split('-').reverse().join('/')}
                    </span>
                  </div>
                  <span className="text-xs font-extrabold text-slate-800">
                    {getCheeseTypeName(prod.cheeseTypeId)}
                  </span>
                </div>

                {/* Dados da Produção */}
                <div className="grid grid-cols-3 gap-2 py-2 bg-slate-50/70 px-3 rounded-xl border border-slate-100 text-center">
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider mb-0.5">Leite</span>
                    <div className="flex items-center justify-center gap-1 text-xs font-black text-slate-800">
                      <Droplet className="w-3.5 h-3.5 text-blue-500" />
                      <span>{prod.milkQuantity} L</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider mb-0.5">Peças</span>
                    <div className="flex items-center justify-center gap-1 text-xs font-black text-slate-800">
                      <Layers className="w-3.5 h-3.5 text-brand-500" />
                      <span>{prod.piecesQuantity} pçs</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider mb-0.5">Peso</span>
                    <div className="flex items-center justify-center gap-1 text-xs font-black text-slate-800">
                      <Archive className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{prod.weightKg.toFixed(1)} kg</span>
                    </div>
                  </div>
                </div>

                {/* Detalhes e Rendimento */}
                <div className="flex justify-between items-center text-[10px] pt-1">
                  <div className="text-slate-400 max-w-[55%] truncate font-medium italic">
                    {prod.notes ? `“${prod.notes}”` : 'Sem observações'}
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 font-medium">Rendimento: </span>
                    <span className="font-extrabold text-brand-700 bg-brand-50 border border-brand-100/50 px-2 py-0.5 rounded-lg">
                      {yieldPerKg} L/kg
                    </span>
                    <span className="text-slate-400 font-mono text-[9px] ml-1">({yieldPerPiece} L/pç)</span>
                  </div>
                </div>

                {/* Botões de Ação do CRUD */}
                {confirmDeleteId === prod.id ? (
                  <div className="flex items-center justify-between pt-2 border-t border-rose-100 bg-rose-50/70 -mx-4 px-4 py-2 mt-1 rounded-b-2xl animate-fade-in">
                    <span className="text-[10px] font-bold text-rose-700">Confirmar exclusão deste lote?</span>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => {
                          onDeleteProduction(prod.id);
                          setConfirmDeleteId(null);
                        }}
                        className="text-[10px] font-black bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1 rounded-lg transition-all cursor-pointer active:scale-95"
                      >
                        Excluir
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-[10px] font-bold bg-slate-200 hover:bg-slate-300 text-slate-700 px-2.5 py-1 rounded-lg transition-all cursor-pointer active:scale-95"
                      >
                        Voltar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-end gap-4 pt-2 border-t border-slate-100 mt-1">
                    <button
                      onClick={() => {
                        setConfirmDeleteId(null);
                        handleStartEdit(prod);
                      }}
                      className="text-[10px] font-extrabold text-brand-600 hover:text-brand-700 flex items-center gap-1 transition-all cursor-pointer active:scale-95"
                    >
                      <Settings className="w-3 h-3" />
                      Editar
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(prod.id)}
                      className="text-[10px] font-extrabold text-rose-500 hover:text-rose-600 flex items-center gap-1 transition-all cursor-pointer active:scale-95"
                    >
                      <Trash2 className="w-3 h-3" />
                      Excluir
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Modal / Formulário de Cadastro de Produção */}
      {showNewProductionForm && (
        <div id="new-production-modal" className="absolute inset-0 bg-slate-900/60 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4 animate-fade-in">
          <div className="bg-white w-full max-w-md sm:rounded-[2rem] shadow-2xl flex flex-col max-h-[85vh] overflow-hidden rounded-t-[2rem]">
            {/* Cabeçalho do Modal */}
            <div className="px-5 py-4.5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-brand-50 text-brand-600 rounded-xl">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 leading-tight">
                    {editingProduction ? 'Editar Lote de Produção' : 'Registrar Lote de Produção'}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-medium">Laticínio atualizado instantaneamente</p>
                </div>
              </div>
              <button 
                id="btn-close-production-modal"
                onClick={handleCloseModal} 
                className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-full transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Formulário do Modal */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
              
              {/* Mensagem de Erro de Validação */}
              {validationError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-xs font-bold animate-fade-in flex items-start gap-2">
                  <span className="shrink-0 bg-rose-100 text-rose-600 w-4.5 h-4.5 rounded-full flex items-center justify-center font-black">!</span>
                  <span>{validationError}</span>
                </div>
              )}

              {/* Data e Lote */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Data de Fabricação</label>
                  <input
                    id="new-production-date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      handleDateOrTypeChange(e.target.value, cheeseTypeId);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Código do Lote</label>
                  <input
                    id="new-production-batch"
                    type="text"
                    required
                    placeholder="Ex: L260629-A"
                    value={batch}
                    onChange={(e) => setBatch(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all uppercase"
                  />
                </div>
              </div>

              {/* Tipo de Queijo */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tipo de Queijo</label>
                <select
                  id="new-production-cheese-type"
                  required
                  value={cheeseTypeId}
                  onChange={(e) => {
                    setCheeseTypeId(e.target.value);
                    handleDateOrTypeChange(date, e.target.value);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                >
                  <option value="">-- Selecione o queijo produzido --</option>
                  {cheeseTypes.map(type => (
                    <option key={type.id} value={type.id}>{type.name}</option>
                  ))}
                </select>
              </div>

              {/* Litros de Leite e Peças Produzidas */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Quantidade de Leite (L)</label>
                  <input
                    id="new-production-milk-qty"
                    type="number"
                    required
                    min="1"
                    placeholder="Ex: 100"
                    value={milkQuantity}
                    onChange={(e) => setMilkQuantity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Quantidade de Peças</label>
                  <input
                    id="new-production-pieces-qty"
                    type="number"
                    required
                    min="1"
                    placeholder="Ex: 15"
                    value={piecesQuantity}
                    onChange={(e) => handlePiecesChange(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                  />
                </div>
              </div>

              {/* Peso Total Produzido */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Peso Total (kg)</label>
                  <span className="text-[9px] text-slate-400">Sugestão automática</span>
                </div>
                <input
                  id="new-production-weight-kg"
                  type="number"
                  required
                  step="0.01"
                  min="0.1"
                  placeholder="Ex: 7.5"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                />
              </div>

              {/* Notas / Observações */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Observações (Opcional)</label>
                <textarea
                  id="new-production-notes"
                  placeholder="Ex: Leite com acidez de 17D..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all resize-none font-sans"
                />
              </div>

              {/* Botão de Salvar */}
              <button
                id="btn-submit-production"
                type="submit"
                className="w-full bg-brand-600 hover:bg-brand-700 active:scale-95 text-white font-extrabold py-3 px-4 rounded-xl text-xs shadow-md transition-all mt-4 uppercase tracking-wider"
              >
                {editingProduction ? 'Confirmar e Atualizar Lote' : 'Confirmar e Adicionar ao Estoque'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
