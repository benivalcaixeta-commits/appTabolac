import React, { useState } from 'react';
import { Client, Outflow, CheeseType } from '../types';
import { Plus, Search, Phone, MapPin, Layers, Weight, ArrowDownRight, UserPlus, X, MessageSquare, BookOpen, Settings, Trash2 } from 'lucide-react';

interface ClientesTabProps {
  clients: Client[];
  outflows: Outflow[];
  cheeseTypes: CheeseType[];
  onAddClient: (client: Omit<Client, 'id' | 'createdAt'>) => void;
  onUpdateClient: (clientId: string, name: string, phone: string, city: string, notes: string) => void;
  onDeleteClient: (clientId: string) => void;
}

export default function ClientesTab({
  clients,
  outflows,
  cheeseTypes,
  onAddClient,
  onUpdateClient,
  onDeleteClient
}: ClientesTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddClientForm, setShowAddClientForm] = useState(false);

  // Estados do formulário de cadastro de cliente
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');

  // Estados de edição de cliente
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !city) {
      alert('Por favor, preencha os campos obrigatórios (Nome, Celular, Cidade)!');
      return;
    }

    onAddClient({
      name: name.trim(),
      phone: phone.replace(/\D/g, ''), // limpar caracteres não numéricos
      city: city.trim(),
      notes: notes.trim()
    });

    setName('');
    setPhone('');
    setCity('');
    setNotes('');
    setShowAddClientForm(false);
  };

  const handleSaveClient = (id: string) => {
    if (!editName || !editPhone || !editCity) {
      alert('Por favor, preencha os campos obrigatórios!');
      return;
    }
    onUpdateClient(
      id,
      editName.trim(),
      editPhone.replace(/\D/g, ''),
      editCity.trim(),
      editNotes.trim()
    );
    setEditingClientId(null);
  };

  const handleDeleteClick = (id: string, clientName: string) => {
    const confirmDelete = window.confirm(
      `Deseja realmente excluir o cliente "${clientName}"? O histórico de saídas continuará registrado, mas o cadastro do cliente será removido.`
    );
    if (confirmDelete) {
      onDeleteClient(id);
      setEditingClientId(null);
    }
  };

  // Filtrar clientes
  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  );

  // Calcular estatísticas de compras de cada cliente
  const getClientStats = (clientId: string) => {
    const clientOutflows = outflows.filter(o => o.clientId === clientId);
    const totalPieces = clientOutflows.reduce((sum, o) => sum + o.piecesQuantity, 0);
    const totalWeight = clientOutflows.reduce((sum, o) => sum + o.weightKg, 0);
    return {
      ordersCount: clientOutflows.length,
      pieces: totalPieces,
      weight: totalWeight
    };
  };

  // Gerar link para o WhatsApp
  const handleWhatsAppClick = (clientName: string, phoneNumber: string) => {
    if (!phoneNumber) return;
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    const ddi = cleanPhone.startsWith('55') ? '' : '55'; // Adiciona DDI do Brasil se não tiver
    
    const message = encodeURIComponent(
      `Olá, ${clientName}! Tudo bem?\nPassando para enviar um abraço e falar sobre nossos queijos artesanais. Como estão os estoques por aí? Temos novos lotes fresquinhos essa semana!`
    );
    
    window.open(`https://api.whatsapp.com/send?phone=${ddi}${cleanPhone}&text=${message}`, '_blank');
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50/50">
      
      {/* Cabeçalho da Tab */}
      <div className="bg-white px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Cadastro de Clientes</h2>
          <p className="text-xs text-slate-400">Contatos e relatórios de compras individuais</p>
        </div>
        <button
          id="btn-open-client-modal"
          onClick={() => setShowAddClientForm(true)}
          className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white px-3.5 py-2 rounded-xl font-extrabold text-xs shadow-sm transition-all active:scale-95"
        >
          <UserPlus className="w-4 h-4" />
          Novo Cliente
        </button>
      </div>

      {/* Pesquisa */}
      <div className="bg-white px-5 py-3.5 border-b border-slate-100 shrink-0">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            id="search-client-input"
            type="text"
            placeholder="Buscar cliente por nome, telefone ou cidade..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-slate-800 transition-all placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Conteúdo Principal */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
        
        {/* Formulário de Cadastro de Cliente (Inline) */}
        {showAddClientForm && (
          <div className="bg-white p-5 rounded-2xl border border-brand-100 shadow-md space-y-3.5 animate-fade-in">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">Cadastrar Novo Cliente</h3>
              <button onClick={() => setShowAddClientForm(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-400 block">Nome do Cliente / Empresa</label>
                <input
                  id="new-client-name"
                  type="text"
                  required
                  placeholder="Ex: Mercado Santa Maria"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block">Celular / WhatsApp</label>
                  <input
                    id="new-client-phone"
                    type="tel"
                    required
                    placeholder="Ex: 11987654321"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all placeholder:text-slate-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block">Cidade / Estado</label>
                  <input
                    id="new-client-city"
                    type="text"
                    required
                    placeholder="Ex: São Roque - SP"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-400 block">Preferências / Notas de Entrega</label>
                <textarea
                  id="new-client-notes"
                  placeholder="Ex: Entrega semanal às quintas, prefere Minas Frescal..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all resize-none font-sans placeholder:text-slate-400"
                />
              </div>

              <button
                id="btn-submit-new-client"
                type="submit"
                className="w-full bg-brand-600 text-white font-extrabold py-2.5 rounded-xl hover:bg-brand-700 transition-all active:scale-95 text-xs shadow-sm"
              >
                Salvar Cliente
              </button>
            </form>
          </div>
        )}

        {/* Lista de Clientes */}
        {filteredClients.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center bg-white p-6 rounded-2xl border border-slate-100">
            <BookOpen className="w-12 h-12 text-slate-300 mb-2" />
            <p className="text-xs font-semibold text-slate-400">Nenhum cliente cadastrado.</p>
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
          filteredClients.map((client) => {
            const stats = getClientStats(client.id);
            const isEditing = editingClientId === client.id;

            if (isEditing) {
              return (
                <div 
                  key={client.id} 
                  className="bg-white p-5 rounded-2xl border border-brand-100 shadow-sm space-y-3.5 animate-fade-in"
                >
                  <h4 className="font-extrabold text-[10px] text-brand-600 uppercase tracking-wider">Editar Cadastro de Cliente</h4>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-bold block">Nome do Cliente / Empresa</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500"
                      placeholder="Nome do cliente"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 font-bold block">Celular / WhatsApp</label>
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-500"
                        placeholder="Celular"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 font-bold block">Cidade / State</label>
                      <input
                        type="text"
                        value={editCity}
                        onChange={(e) => setEditCity(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-500"
                        placeholder="Cidade"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-bold block">Preferências / Notas de Entrega</label>
                    <textarea
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      rows={2}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-500 resize-none font-sans"
                      placeholder="Ex: Dias preferidos, preferências de sal..."
                    />
                  </div>

                  <div className="flex gap-1.5 justify-between pt-1">
                    <button 
                      onClick={() => handleDeleteClick(client.id, client.name)}
                      className="px-2.5 py-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded font-bold text-[10px] transition-all flex items-center gap-1"
                      title="Excluir Cliente"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Excluir
                    </button>
                    <div className="flex gap-1.5">
                      <button 
                        onClick={() => setEditingClientId(null)}
                        className="px-2.5 py-1.5 bg-slate-200 text-slate-600 hover:bg-slate-300 rounded font-bold text-[10px] transition-all"
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={() => handleSaveClient(client.id)}
                        className="px-2.5 py-1.5 bg-brand-600 text-white hover:bg-brand-700 rounded font-bold text-[10px] transition-all"
                      >
                        Salvar
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div 
                key={client.id} 
                className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm space-y-3.5 hover:shadow-md hover:border-slate-200/50 transition-all"
              >
                {/* Nome e Ação WhatsApp */}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-black text-slate-800 text-sm leading-snug">{client.name}</h3>
                    <div className="flex items-center gap-1 text-slate-400 text-[10px] mt-0.5 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{client.city}</span>
                    </div>
                  </div>
                  
                  {client.phone && (
                    <button
                      onClick={() => handleWhatsAppClick(client.name, client.phone)}
                      className="p-2 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl hover:bg-emerald-100/80 active:scale-95 transition-all flex items-center gap-1.5 text-[10px] font-black"
                      title="Chamar no WhatsApp"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Conversar
                    </button>
                  )}
                </div>

                {/* Notas/Observações de Entrega */}
                {client.notes && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100/80 leading-relaxed font-medium">
                    <span className="font-extrabold text-slate-400 text-[8px] uppercase block mb-1 tracking-wider">Notas de Entrega</span>
                    {client.notes}
                  </p>
                )}

                {/* Resumo de Retiradas / Vendas */}
                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                  <button
                    onClick={() => {
                      setEditingClientId(client.id);
                      setEditName(client.name);
                      setEditPhone(client.phone);
                      setEditCity(client.city);
                      setEditNotes(client.notes || '');
                    }}
                    className="text-brand-600 hover:text-brand-700 font-extrabold flex items-center gap-1"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Editar
                  </button>
                  <div className="flex gap-4 font-black text-slate-700">
                    <span className="flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-slate-400" />
                      {stats.pieces} pçs
                    </span>
                    <span className="flex items-center gap-1">
                      <Weight className="w-3.5 h-3.5 text-slate-400" />
                      {stats.weight.toFixed(1)} kg retirados
                    </span>
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
