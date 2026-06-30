import React, { useState } from 'react';
import { Outflow, Client, CheeseType } from '../types';
import { Plus, Search, Calendar, User, Layers, Weight, ArrowDownRight, X, Sparkles, Settings, Trash2 } from 'lucide-react';

interface SaidasTabProps {
  outflows: Outflow[];
  clients: Client[];
  cheeseTypes: CheeseType[];
  getCheeseStock: (typeId: string) => { pieces: number; weight: number };
  onAddOutflow: (outflow: Omit<Outflow, 'id'>) => void;
  onUpdateOutflow: (id: string, outflow: Omit<Outflow, 'id'>) => void;
  onDeleteOutflow: (id: string) => void;
  showNewOutflowForm: boolean;
  setShowNewOutflowForm: (show: boolean) => void;
  setActiveTab: (tab: string) => void;
}

export default function SaidasTab({
  outflows,
  clients,
  cheeseTypes,
  getCheeseStock,
  onAddOutflow,
  onUpdateOutflow,
  onDeleteOutflow,
  showNewOutflowForm,
  setShowNewOutflowForm,
  setActiveTab
}: SaidasTabProps) {
  const [searchTerm, setSearchTerm] = useState('');

  // Estados do formulário de cadastro/edição de saída
  const [editingOutflow, setEditingOutflow] = useState<Outflow | null>(null);
  const [date, setDate] = useState('2026-06-30'); // data simulada atualizada
  const [clientId, setClientId] = useState('');
  const [cheeseTypeId, setCheeseTypeId] = useState('');
  const [piecesQuantity, setPiecesQuantity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [notes, setNotes] = useState('');

  // Estados de controle de erros, avisos e exclusão (evitando window.confirm/alert em iframes)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [weightWarning, setWeightWarning] = useState<string | null>(null);
  const [bypassWeightWarning, setBypassWeightWarning] = useState(false);

  // Obter estoque disponível para o queijo selecionado, considerando edição
  const selectedCheeseStock = cheeseTypeId 
    ? (editingOutflow && editingOutflow.cheeseTypeId === cheeseTypeId
        ? {
            pieces: getCheeseStock(cheeseTypeId).pieces + editingOutflow.piecesQuantity,
            weight: parseFloat((getCheeseStock(cheeseTypeId).weight + editingOutflow.weightKg).toFixed(2))
          }
        : getCheeseStock(cheeseTypeId)
      )
    : { pieces: 0, weight: 0 };

  const handleCheeseTypeChange = (typeId: string) => {
    setCheeseTypeId(typeId);
    setValidationError(null);
    setWeightWarning(null);
    setBypassWeightWarning(false);
    // Recalcular peso sugerido se peças já estiver preenchido
    if (typeId && piecesQuantity) {
      const selectedType = cheeseTypes.find(t => t.id === typeId);
      if (selectedType) {
        const estWeight = parseFloat((selectedType.avgWeight * Number(piecesQuantity)).toFixed(2));
        setWeightKg(String(estWeight));
      }
    }
  };

  const handlePiecesChange = (piecesVal: string) => {
    setPiecesQuantity(piecesVal);
    setValidationError(null);
    setWeightWarning(null);
    setBypassWeightWarning(false);
    const numPieces = Number(piecesVal);
    if (!isNaN(numPieces) && cheeseTypeId) {
      const selectedType = cheeseTypes.find(t => t.id === cheeseTypeId);
      if (selectedType) {
        const estWeight = parseFloat((selectedType.avgWeight * numPieces).toFixed(2));
        setWeightKg(String(estWeight));
      }
    }
  };

  const handleCloseModal = () => {
    setEditingOutflow(null);
    setClientId('');
    setCheeseTypeId('');
    setPiecesQuantity('');
    setWeightKg('');
    setNotes('');
    setValidationError(null);
    setWeightWarning(null);
    setBypassWeightWarning(false);
    setShowNewOutflowForm(false);
  };

  const handleStartEdit = (outflow: Outflow) => {
    setEditingOutflow(outflow);
    setDate(outflow.date);
    setClientId(outflow.clientId);
    setCheeseTypeId(outflow.cheeseTypeId);
    setPiecesQuantity(String(outflow.piecesQuantity));
    setWeightKg(String(outflow.weightKg));
    setNotes(outflow.notes || '');
    setValidationError(null);
    setWeightWarning(null);
    setBypassWeightWarning(false);
    setShowNewOutflowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!date || !clientId || !cheeseTypeId || !piecesQuantity || !weightKg) {
      setValidationError('Por favor, preencha todos os campos obrigatórios!');
      return;
    }

    const numPieces = Number(piecesQuantity);
    const numWeight = Number(weightKg);

    // Validar estoque disponível (usando o cálculo especial para edição se aplicável)
    const currentStock = cheeseTypeId 
      ? (editingOutflow && editingOutflow.cheeseTypeId === cheeseTypeId
          ? {
              pieces: getCheeseStock(cheeseTypeId).pieces + editingOutflow.piecesQuantity,
              weight: parseFloat((getCheeseStock(cheeseTypeId).weight + editingOutflow.weightKg).toFixed(2))
            }
          : getCheeseStock(cheeseTypeId)
        )
      : { pieces: 0, weight: 0 };

    if (numPieces > currentStock.pieces) {
      setValidationError(`Quantidade de peças excede o estoque disponível para esta operação! Estoque disponível: ${currentStock.pieces} peças.`);
      return;
    }

    if (numWeight > currentStock.weight && !bypassWeightWarning) {
      setWeightWarning(`Atenção: O peso total em kg (${numWeight} kg) é maior que o estoque calculado disponível (${currentStock.weight} kg).`);
      return;
    }

    const outflowData = {
      date,
      clientId,
      cheeseTypeId,
      piecesQuantity: numPieces,
      weightKg: numWeight,
      notes: notes.trim()
    };

    if (editingOutflow) {
      onUpdateOutflow(editingOutflow.id, outflowData);
    } else {
      onAddOutflow(outflowData);
    }

    // Resetar formulário
    handleCloseModal();
  };

  const getClientName = (id: string) => {
    return clients.find(c => c.id === id)?.name || 'Cliente Desconhecido';
  };

  const getCheeseTypeName = (id: string) => {
    return cheeseTypes.find(t => t.id === id)?.name || 'Queijo Desconhecido';
  };

  // Filtrar saídas pelo cliente ou tipo de queijo
  const filteredOutflows = outflows.filter(out => {
    const clientName = getClientName(out.clientId);
    const cheeseName = getCheeseTypeName(out.cheeseTypeId);
    const matchesSearch = 
      clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cheeseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (out.notes && out.notes.toLowerCase().includes(searchTerm.toLowerCase()));

    return matchesSearch;
  }).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50/50">
      
      {/* Cabeçalho da Tab */}
      <div className="bg-white px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Saídas de Produtos</h2>
          <p className="text-xs text-slate-400">Expedição, vendas e controle de estoque real</p>
        </div>
        <button
          id="btn-open-outflow-modal"
          onClick={() => {
            setEditingOutflow(null);
            setDate('2026-06-30');
            setClientId('');
            setCheeseTypeId('');
            setPiecesQuantity('');
            setWeightKg('');
            setNotes('');
            setShowNewOutflowForm(true);
          }}
          className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white px-3.5 py-2 rounded-xl font-extrabold text-xs shadow-sm transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Dar Saída
        </button>
      </div>

      {/* Barra de Pesquisa */}
      <div className="bg-white px-5 py-3.5 border-b border-slate-100 shrink-0">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            id="search-outflow-input"
            type="text"
            placeholder="Buscar por cliente, queijo ou observação..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-slate-800 transition-all placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Lista de Saídas */}
      <div className="flex-1 overflow-y-auto p-5 space-y-3.5 no-scrollbar">
        {filteredOutflows.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center bg-white p-6 rounded-2xl border border-slate-100">
            <ArrowDownRight className="w-12 h-12 text-slate-300 mb-2" />
            <p className="text-xs font-semibold text-slate-400">Nenhum registro de saída encontrado.</p>
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="mt-2 text-xs font-bold text-brand-600 hover:underline"
              >
                Limpar busca
              </button>
            )}
          </div>
        ) : (
          filteredOutflows.map((out) => (
            <div 
              key={out.id} 
              className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all space-y-2.5"
            >
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400">
                  {out.date.split('-').reverse().join('/')}
                </span>
                <span className="bg-slate-100 text-slate-700 font-extrabold text-[9px] px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-slate-200/50">
                  {getCheeseTypeName(out.cheeseTypeId)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse"></div>
                <span className="text-xs font-extrabold text-slate-800">{getClientName(out.clientId)}</span>
              </div>

              {/* Quantidade e Peso */}
              <div className="grid grid-cols-2 gap-2 py-2 bg-slate-50/60 px-3 rounded-xl text-center border border-slate-100">
                <div className="flex items-center justify-center gap-2 border-r border-slate-200">
                  <Layers className="w-4 h-4 text-brand-500" />
                  <div className="text-left">
                    <span className="text-[8px] text-slate-400 block uppercase font-bold leading-none mb-0.5">Quantidade</span>
                    <span className="text-xs font-black text-slate-800">{out.piecesQuantity} pçs</span>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <Weight className="w-4 h-4 text-emerald-500" />
                  <div className="text-left">
                    <span className="text-[8px] text-slate-400 block uppercase font-bold leading-none mb-0.5">Peso Total</span>
                    <span className="text-xs font-black text-slate-800">{out.weightKg.toFixed(2)} kg</span>
                  </div>
                </div>
              </div>

              {/* Notas */}
              {out.notes && (
                <p className="text-[10px] text-slate-400 italic font-medium leading-relaxed pl-1 pt-0.5">
                  Obs: “{out.notes}”
                </p>
              )}

              {/* Botões de Ação do CRUD */}
              {confirmDeleteId === out.id ? (
                <div className="flex items-center justify-between pt-2 border-t border-rose-100 bg-rose-50/70 -mx-4 px-4 py-2 mt-1 rounded-b-2xl animate-fade-in">
                  <span className="text-[10px] font-bold text-rose-700">Confirmar exclusão e devolver ao estoque?</span>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => {
                        onDeleteOutflow(out.id);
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
                      setConfirmDeleteId(null); // Fecha qualquer outro aberto
                      handleStartEdit(out);
                    }}
                    className="text-[10px] font-extrabold text-brand-600 hover:text-brand-700 flex items-center gap-1 transition-all cursor-pointer active:scale-95"
                  >
                    <Settings className="w-3 h-3" />
                    Editar
                  </button>
                  <button
                    onClick={() => setConfirmDeleteId(out.id)}
                    className="text-[10px] font-extrabold text-rose-500 hover:text-rose-600 flex items-center gap-1 transition-all cursor-pointer active:scale-95"
                  >
                    <Trash2 className="w-3 h-3" />
                    Excluir
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal de Nova Saída / Edição */}
      {showNewOutflowForm && (
        <div id="new-outflow-modal" className="absolute inset-0 bg-slate-900/60 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4 animate-fade-in">
          <div className="bg-white w-full max-w-md sm:rounded-[2rem] shadow-2xl flex flex-col max-h-[85vh] overflow-hidden rounded-t-[2rem]">
            {/* Cabeçalho do Modal */}
            <div className="px-5 py-4.5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-brand-50 text-brand-600 rounded-xl">
                  <ArrowDownRight className="w-5 h-5 text-brand-600" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 leading-tight">
                    {editingOutflow ? 'Editar Saída de Estoque' : 'Registrar Saída do Estoque'}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-medium">
                    {editingOutflow ? 'Altera informações e recalcula o inventário' : 'Deduz itens e peso do inventário real'}
                  </p>
                </div>
              </div>
              <button 
                id="btn-close-outflow-modal"
                onClick={handleCloseModal} 
                className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-full transition-all cursor-pointer"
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

              {/* Mensagem de Aviso de Peso Excessivo */}
              {weightWarning && (
                <div className="bg-amber-50 border border-amber-200 text-amber-950 p-3 rounded-xl text-xs animate-fade-in space-y-2">
                  <div className="flex items-start gap-2 font-bold">
                    <span className="shrink-0 bg-amber-100 text-amber-700 w-4.5 h-4.5 rounded-full flex items-center justify-center font-black">!</span>
                    <span>{weightWarning}</span>
                  </div>
                  <label className="flex items-center gap-2 bg-white border border-amber-200 p-2.5 rounded-lg cursor-pointer hover:bg-amber-100/50 transition-all select-none">
                    <input
                      type="checkbox"
                      checked={bypassWeightWarning}
                      onChange={(e) => {
                        setBypassWeightWarning(e.target.checked);
                        if (e.target.checked) {
                          setValidationError(null);
                        }
                      }}
                      className="rounded border-amber-300 text-amber-600 focus:ring-amber-500 w-3.5 h-3.5"
                    />
                    <span className="text-[10px] text-amber-900 font-extrabold">Desejo registrar a saída mesmo com peso maior que o estoque</span>
                  </label>
                </div>
              )}

              {/* Data da Saída */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Data da Saída / Venda</label>
                <input
                  id="new-outflow-date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                />
              </div>

              {/* Cliente */}
              <div className="space-y-1">
                <div className="flex justify-between items-center mb-0.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Cliente</label>
                  <button 
                    type="button" 
                    onClick={() => {
                      handleCloseModal();
                      setActiveTab('clientes');
                    }}
                    className="text-[9px] text-brand-600 font-extrabold hover:underline cursor-pointer"
                  >
                    + Novo Cliente
                  </button>
                </div>
                {clients.length === 0 ? (
                  <div className="text-xs text-rose-600 bg-rose-50 p-3 rounded-xl border border-rose-100 font-medium">
                    Ainda não há clientes cadastrados. Cadastre um cliente primeiro na aba de Clientes!
                  </div>
                ) : (
                  <select
                    id="new-outflow-client"
                    required
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                  >
                    <option value="">-- Selecione o cliente destinatário --</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>{client.name} ({client.city})</option>
                    ))}
                  </select>
                )}
              </div>

              {/* Tipo de Queijo */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tipo de Queijo</label>
                <select
                  id="new-outflow-cheese-type"
                  required
                  value={cheeseTypeId}
                  onChange={(e) => handleCheeseTypeChange(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                >
                  <option value="">-- Selecione o tipo de queijo --</option>
                  {cheeseTypes.map(type => {
                    // Cálculo especial: se estiver editando ESTE queijo, adicionamos seu estoque de volta
                    const stock = editingOutflow && editingOutflow.cheeseTypeId === type.id
                      ? {
                          pieces: getCheeseStock(type.id).pieces + editingOutflow.piecesQuantity,
                          weight: parseFloat((getCheeseStock(type.id).weight + editingOutflow.weightKg).toFixed(2))
                        }
                      : getCheeseStock(type.id);

                    return (
                      <option key={type.id} value={type.id} disabled={stock.pieces <= 0}>
                        {type.name} (Disponível: {stock.pieces} pçs / {stock.weight.toFixed(1)}kg)
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Info de Estoque Atual Disponível */}
              {cheeseTypeId && (
                <div className="bg-brand-50/50 border border-brand-100/40 p-3 rounded-2xl flex items-center justify-between text-xs animate-fade-in">
                  <div className="flex items-center gap-1.5 text-brand-800 font-bold">
                    <Sparkles className="w-4 h-4 text-brand-500" />
                    <span>Estoque Disponível:</span>
                  </div>
                  <div className="flex gap-2.5 font-black text-slate-800">
                    <span>{selectedCheeseStock.pieces} pçs</span>
                    <span>{selectedCheeseStock.weight.toFixed(1)} kg</span>
                  </div>
                </div>
              )}

              {/* Quantidade e Peso */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Quantidade (Peças)</label>
                  <input
                    id="new-outflow-pieces-qty"
                    type="number"
                    required
                    min="1"
                    max={cheeseTypeId ? selectedCheeseStock.pieces : undefined}
                    placeholder="Ex: 5"
                    value={piecesQuantity}
                    onChange={(e) => handlePiecesChange(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Peso Total (kg)</label>
                  <input
                    id="new-outflow-weight-kg"
                    type="number"
                    required
                    step="0.01"
                    min="0.1"
                    placeholder="Ex: 2.50"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                  />
                </div>
              </div>

              {/* Observações */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Observações / Notas de Expedição</label>
                <textarea
                  id="new-outflow-notes"
                  placeholder="Ex: Caixa térmica selada, carga retirada..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all resize-none font-sans"
                />
              </div>

              {/* Botão de Salvar */}
              <button
                id="btn-submit-outflow"
                type="submit"
                disabled={clients.length === 0}
                className={`w-full font-extrabold py-3 px-4 rounded-xl text-xs shadow-md transition-all mt-4 uppercase tracking-wider ${
                  clients.length === 0 
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-brand-600 hover:bg-brand-700 text-white active:scale-95'
                }`}
              >
                {editingOutflow ? 'Salvar Alterações' : 'Confirmar Saída'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
