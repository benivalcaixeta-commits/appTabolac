import React, { useState } from 'react';
import { CheeseType, Production, Outflow } from '../types';
import { Plus, Settings, AlertTriangle, Layers, Weight, Edit2, Check, X, ShieldAlert, Sliders, Trash2 } from 'lucide-react';

interface EstoqueTabProps {
  cheeseTypes: CheeseType[];
  productions: Production[];
  outflows: Outflow[];
  getCheeseStock: (typeId: string) => { pieces: number; weight: number };
  onAddCheeseType: (cheese: Omit<CheeseType, 'id'>) => void;
  onUpdateCheeseType: (typeId: string, name: string, minStock: number, avgWeight: number) => void;
  onDeleteCheeseType: (typeId: string) => void;
  onManualAdjustStock: (typeId: string, piecesAdjust: number, weightAdjust: number) => void;
}

export default function EstoqueTab({
  cheeseTypes,
  productions,
  outflows,
  getCheeseStock,
  onAddCheeseType,
  onUpdateCheeseType,
  onDeleteCheeseType,
  onManualAdjustStock
}: EstoqueTabProps) {
  const [showNewTypeForm, setShowNewTypeForm] = useState(false);
  const [showAdjustForm, setShowAdjustForm] = useState<string | null>(null);

  // Estados de Cadastro de Novo Tipo de Queijo
  const [newName, setNewName] = useState('');
  const [newMinStock, setNewMinStock] = useState('10');
  const [newAvgWeight, setNewAvgWeight] = useState('0.8');

  // Estados de Ajuste Manual de Estoque
  const [adjustPieces, setAdjustPieces] = useState('0');
  const [adjustWeight, setAdjustWeight] = useState('0');
  const [adjustReason, setAdjustReason] = useState('Ajuste de inventário');

  // Estado para Edição rápida de Limites
  const [editingTypeId, setEditingTypeId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editMinStock, setEditMinStock] = useState('');
  const [editAvgWeight, setEditAvgWeight] = useState('');

  const handleSubmitNewType = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newMinStock || !newAvgWeight) {
      alert('Por favor, preencha todos os campos!');
      return;
    }

    onAddCheeseType({
      name: newName.trim(),
      minStock: Number(newMinStock),
      avgWeight: Number(newAvgWeight)
    });

    setNewName('');
    setNewMinStock('10');
    setNewAvgWeight('0.8');
    setShowNewTypeForm(false);
  };

  const handleSaveLimits = (id: string) => {
    const minVal = Number(editMinStock);
    const avgVal = Number(editAvgWeight);
    if (!editName.trim()) {
      alert('O nome do queijo não pode ficar em branco!');
      return;
    }
    if (isNaN(minVal) || isNaN(avgVal) || minVal < 0 || avgVal <= 0) {
      alert('Valores de limites inválidos!');
      return;
    }
    onUpdateCheeseType(id, editName.trim(), minVal, avgVal);
    setEditingTypeId(null);
  };

  const handleDeleteCheese = (id: string, name: string) => {
    const confirmDelete = window.confirm(
      `Deseja realmente excluir o queijo "${name}"? Isso não afetará os históricos existentes, mas o produto deixará de constar no estoque.`
    );
    if (confirmDelete) {
      onDeleteCheeseType(id);
    }
  };

  const handleApplyAdjustment = (typeId: string) => {
    const piecesVal = Number(adjustPieces);
    const weightVal = Number(adjustWeight);

    if (isNaN(piecesVal) || isNaN(weightVal)) {
      alert('Por favor, insira números válidos para ajuste.');
      return;
    }

    onManualAdjustStock(typeId, piecesVal, weightVal);
    
    // Resetar
    setAdjustPieces('0');
    setAdjustWeight('0');
    setAdjustReason('Ajuste de inventário');
    setShowAdjustForm(null);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50/50">
      
      {/* Cabeçalho */}
      <div className="bg-white px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Controle de Estoque</h2>
          <p className="text-xs text-slate-400">Saldos de queijos em tempo real e limites de reposição</p>
        </div>
        <button
          id="btn-open-new-cheese-modal"
          onClick={() => setShowNewTypeForm(true)}
          className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white px-3.5 py-2 rounded-xl font-extrabold text-xs shadow-sm transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Novo Cadastro
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
        
        {/* Formulário Novo Tipo de Queijo (Inline / Colapsável) */}
        {showNewTypeForm && (
          <div className="bg-white p-5 rounded-2xl border border-brand-100 shadow-md space-y-3.5 animate-fade-in">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">Novo Tipo de Queijo</h3>
              <button onClick={() => setShowNewTypeForm(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitNewType} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-400 block">Nome do Queijo</label>
                <input
                  id="new-cheese-name"
                  type="text"
                  required
                  placeholder="Ex: Queijo Meia Cura Especial"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block">Estoque Mínimo (Peças)</label>
                  <input
                    id="new-cheese-min-stock"
                    type="number"
                    required
                    min="0"
                    placeholder="Ex: 10"
                    value={newMinStock}
                    onChange={(e) => setNewMinStock(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all placeholder:text-slate-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block">Peso Médio da Peça (kg)</label>
                  <input
                    id="new-cheese-avg-weight"
                    type="number"
                    required
                    step="0.01"
                    min="0.05"
                    placeholder="Ex: 0.8"
                    value={newAvgWeight}
                    onChange={(e) => setNewAvgWeight(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              <button
                id="btn-submit-new-cheese"
                type="submit"
                className="w-full bg-brand-600 text-white font-extrabold py-2.5 rounded-xl hover:bg-brand-700 transition-all active:scale-95 shadow-sm"
              >
                Salvar Tipo de Queijo
              </button>
            </form>
          </div>
        )}

        {/* Quadro de queijos no Estoque */}
        <div className="space-y-3.5">
          {cheeseTypes.map(type => {
            const stock = getCheeseStock(type.id);
            const isLowStock = stock.pieces < type.minStock;
            const isEditing = editingTypeId === type.id;
            const isAdjusting = showAdjustForm === type.id;

            return (
              <div 
                key={type.id} 
                className={`bg-white p-4.5 rounded-2xl shadow-sm border transition-all ${
                  isLowStock ? 'border-rose-200 bg-rose-50/10' : 'border-slate-100'
                }`}
              >
                {/* Cabeçalho do Card */}
                <div className="flex justify-between items-start mb-2.5">
                  <div>
                    <h3 className="font-black text-slate-800 text-sm leading-tight">{type.name}</h3>
                    <span className="text-[10px] text-slate-400 font-medium">Peso médio por peça: {type.avgWeight} kg</span>
                  </div>
                  {isLowStock && (
                    <div className="flex items-center gap-1 bg-rose-100 text-rose-700 px-2.5 py-0.5 rounded-full border border-rose-200/50">
                      <AlertTriangle className="w-3 h-3 shrink-0 animate-bounce" />
                      <span className="font-bold text-[9px] uppercase tracking-wider">Abaixo do Mínimo</span>
                    </div>
                  )}
                </div>

                {/* Grid de Saldos do Estoque */}
                <div className="grid grid-cols-2 gap-3 py-2.5 border-y border-slate-100 my-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-slate-50 text-slate-600 rounded-xl">
                      <Layers className="w-4 h-4 text-brand-500" />
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-400 uppercase font-bold leading-none block mb-0.5">Saldo em Peças</span>
                      <span className="text-xs font-black text-slate-800">
                        {stock.pieces} pçs
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-slate-50 text-slate-600 rounded-xl">
                      <Weight className="w-4 h-4 text-emerald-500" />
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-400 uppercase font-bold leading-none block mb-0.5">Peso Estimado</span>
                      <span className="text-xs font-black text-slate-800">
                        {stock.weight.toFixed(1)} kg
                      </span>
                    </div>
                  </div>
                </div>

                {/* Configurações de Limites e Edições Rápidas */}
                {isEditing ? (
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 mt-2.5 space-y-2.5 text-xs animate-fade-in">
                    <h4 className="font-extrabold text-[10px] text-slate-600 uppercase tracking-wider">Editar Produto</h4>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 font-bold block">Nome do Queijo</label>
                      <input 
                        type="text" 
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-850 font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500"
                        placeholder="Nome do queijo"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500">Mínimo Peças</label>
                        <input 
                          type="number" 
                          value={editMinStock}
                          onChange={(e) => setEditMinStock(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-800"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500">Peso Peça (kg)</label>
                        <input 
                          type="number" 
                          step="0.01"
                          value={editAvgWeight}
                          onChange={(e) => setEditAvgWeight(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-800"
                        />
                      </div>
                    </div>
                    <div className="flex gap-1.5 justify-between pt-1">
                      <button 
                        onClick={() => handleDeleteCheese(type.id, type.name)}
                        className="px-2.5 py-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded font-bold text-[10px] transition-all flex items-center gap-1"
                        title="Excluir Produto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Excluir
                      </button>
                      <div className="flex gap-1.5">
                        <button 
                          onClick={() => setEditingTypeId(null)}
                          className="px-2.5 py-1.5 bg-slate-200 text-slate-600 hover:bg-slate-300 rounded font-bold text-[10px] transition-all"
                        >
                          Cancelar
                        </button>
                        <button 
                          onClick={() => handleSaveLimits(type.id)}
                          className="px-2.5 py-1.5 bg-brand-600 text-white hover:bg-brand-700 rounded font-bold text-[10px] transition-all"
                        >
                          Salvar
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1">
                    <span className="font-medium">
                      Gatilho de Reposição: <span className="font-bold text-slate-700">{type.minStock} peças</span>
                    </span>
                    <button 
                      onClick={() => {
                        setEditingTypeId(type.id);
                        setEditName(type.name);
                        setEditMinStock(String(type.minStock));
                        setEditAvgWeight(String(type.avgWeight));
                      }}
                      className="text-brand-600 hover:text-brand-700 hover:underline flex items-center gap-0.5 font-bold"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      Configurar
                    </button>
                  </div>
                )}

                {/* Botões de Ação de Ajuste Manual */}
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => {
                      if (isAdjusting) {
                        setShowAdjustForm(null);
                      } else {
                        setShowAdjustForm(type.id);
                        setAdjustPieces('0');
                        setAdjustWeight('0');
                      }
                    }}
                    className="flex-1 py-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-xl text-xs text-slate-600 font-extrabold transition-all text-center flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <Sliders className="w-4 h-4 text-slate-500" />
                    {isAdjusting ? 'Fechar Ajuste' : 'Ajustar Inventário'}
                  </button>
                </div>

                {/* Formulário de Ajuste Manual */}
                {isAdjusting && (
                  <div className="bg-brand-50/40 p-3.5 rounded-xl border border-brand-100/50 mt-2.5 space-y-2.5 text-xs animate-fade-in">
                    <div className="flex justify-between">
                      <span className="font-extrabold text-[10px] text-brand-900 uppercase tracking-wider">Ajuste de Balanço Manual</span>
                      <span className="text-[9px] text-slate-400">Valores positivos ou negativos</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500">Peças (+/-)</label>
                        <input 
                          type="number" 
                          placeholder="Ex: -2 ou 3"
                          value={adjustPieces}
                          onChange={(e) => setAdjustPieces(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-800"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500">Peso Kg (+/-)</label>
                        <input 
                          type="number" 
                          step="0.1"
                          placeholder="Ex: -1.6 ou 2.4"
                          value={adjustWeight}
                          onChange={(e) => setAdjustWeight(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-800"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500">Motivo do Ajuste</label>
                      <input 
                        type="text" 
                        value={adjustReason}
                        onChange={(e) => setAdjustReason(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-800"
                        placeholder="Ex: Amostragem / Correção de contagem"
                      />
                    </div>

                    <div className="flex gap-1.5 justify-end pt-1">
                      <button
                        onClick={() => setShowAdjustForm(null)}
                        className="px-2.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded font-bold text-[10px] transition-all"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={() => handleApplyAdjustment(type.id)}
                        className="px-2.5 py-1.5 bg-brand-600 text-white hover:bg-brand-700 rounded font-bold text-[10px] transition-all"
                      >
                        Aplicar Ajuste
                      </button>
                    </div>
                  </div>
                )}

              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
}
