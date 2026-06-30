import React, { useState, useEffect } from 'react';
import { CheeseType, Production, Client, Outflow, User } from './types';
import { 
  INITIAL_CHEESE_TYPES, 
  INITIAL_CLIENTS, 
  INITIAL_PRODUCTIONS, 
  INITIAL_OUTFLOWS 
} from './utils/mockData';

// Sincronização Supabase
import { 
  fetchAllFromSupabase,
  pushAllToSupabase,
  saveCheeseTypeSupabase,
  deleteCheeseTypeSupabase,
  saveClientSupabase,
  deleteClientSupabase,
  saveProductionSupabase,
  deleteProductionSupabase,
  saveOutflowSupabase,
  deleteOutflowSupabase,
  saveAdjustmentSupabase,
  SUPABASE_SQL_SETUP
} from './lib/supabase';

// Componentes
import PhoneFrame from './components/PhoneFrame';
import DashboardTab from './components/DashboardTab';
import ProducaoTab from './components/ProducaoTab';
import SaidasTab from './components/SaidasTab';
import EstoqueTab from './components/EstoqueTab';
import ClientesTab from './components/ClientesTab';
import LoginScreen from './components/LoginScreen';
import { Logo } from './components/Logo';

// Ícones para a navegação
import { 
  LayoutDashboard, 
  Droplet, 
  ArrowDownRight, 
  Package, 
  Users, 
  Download, 
  Upload, 
  RefreshCw,
  AlertCircle,
  Cloud,
  CloudOff,
  Database,
  Loader2,
  CheckCircle2,
  LogOut,
  User as UserIcon
} from 'lucide-react';

interface ManualAdjustment {
  id: string;
  cheeseTypeId: string;
  piecesQuantity: number;
  weightKg: number;
  date: string;
  reason: string;
}

export default function App() {
  // 1. Estados Globais
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem('tabolac_current_user');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  });

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('tabolac_current_user', JSON.stringify(user));
  };

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const handleConfirmLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('tabolac_current_user');
    setShowLogoutConfirm(false);
  };

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [cheeseTypes, setCheeseTypes] = useState<CheeseType[]>([]);
  const [productions, setProductions] = useState<Production[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [outflows, setOutflows] = useState<Outflow[]>([]);
  const [adjustments, setAdjustments] = useState<ManualAdjustment[]>([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Estados de Sincronização do Supabase
  const [supabaseStatus, setSupabaseStatus] = useState<'syncing' | 'synced' | 'offline' | 'no_tables'>('syncing');
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [supabaseErrorMsg, setSupabaseErrorMsg] = useState<string>('');

  // Estados de Controle de Modais Compartilhados (para abrir a partir do dashboard)
  const [showNewProductionForm, setShowNewProductionForm] = useState(false);
  const [showNewOutflowForm, setShowNewOutflowForm] = useState(false);

  // Helper para carregar backup local (fallback se offline ou sem tabelas)
  const loadLocalBackup = () => {
    try {
      const storedCheeseTypes = localStorage.getItem('qc_cheeseTypes');
      const storedProductions = localStorage.getItem('qc_productions');
      const storedClients = localStorage.getItem('qc_clients');
      const storedOutflows = localStorage.getItem('qc_outflows');
      const storedAdjustments = localStorage.getItem('qc_adjustments');

      setCheeseTypes(storedCheeseTypes ? JSON.parse(storedCheeseTypes) : INITIAL_CHEESE_TYPES);
      setProductions(storedProductions ? JSON.parse(storedProductions) : INITIAL_PRODUCTIONS);
      setClients(storedClients ? JSON.parse(storedClients) : INITIAL_CLIENTS);
      setOutflows(storedOutflows ? JSON.parse(storedOutflows) : INITIAL_OUTFLOWS);
      setAdjustments(storedAdjustments ? JSON.parse(storedAdjustments) : []);
    } catch (e) {
      console.error('Erro de fallback ao ler localStorage:', e);
      setCheeseTypes(INITIAL_CHEESE_TYPES);
      setProductions(INITIAL_PRODUCTIONS);
      setClients(INITIAL_CLIENTS);
      setOutflows(INITIAL_OUTFLOWS);
      setAdjustments([]);
    }
  };

  // Função para sincronizar dados bidirecionalmente com Supabase
  const syncWithSupabase = async (forcePushLocal = false) => {
    setSupabaseStatus('syncing');
    try {
      // 1. Carregar dados remotos do Supabase
      const remoteData = await fetchAllFromSupabase();
      
      // 2. Verificar se o banco está vazio
      const isRemoteEmpty = 
        remoteData.cheeseTypes.length === 0 &&
        remoteData.clients.length === 0 &&
        remoteData.productions.length === 0 &&
        remoteData.outflows.length === 0 &&
        remoteData.adjustments.length === 0;

      if (isRemoteEmpty || forcePushLocal) {
        console.log('Banco Supabase vazio ou envio forçado. Semeando dados locais no Supabase...');
        
        // Determina dados locais a serem semeados
        const localCheeseTypes = cheeseTypes.length > 0 ? cheeseTypes : INITIAL_CHEESE_TYPES;
        const localClients = clients.length > 0 ? clients : INITIAL_CLIENTS;
        const localProductions = productions.length > 0 ? productions : INITIAL_PRODUCTIONS;
        const localOutflows = outflows.length > 0 ? outflows : INITIAL_OUTFLOWS;
        const localAdjustments = adjustments;

        // Se o estado local estivesse vazio, recarrega o local backup primeiro antes de subir
        const storedCheeseTypes = localStorage.getItem('qc_cheeseTypes');
        const finalTypes = storedCheeseTypes && cheeseTypes.length === 0 ? JSON.parse(storedCheeseTypes) : localCheeseTypes;
        const storedClients = localStorage.getItem('qc_clients');
        const finalClients = storedClients && clients.length === 0 ? JSON.parse(storedClients) : localClients;
        const storedProductions = localStorage.getItem('qc_productions');
        const finalProds = storedProductions && productions.length === 0 ? JSON.parse(storedProductions) : localProductions;
        const storedOutflows = localStorage.getItem('qc_outflows');
        const finalOuts = storedOutflows && outflows.length === 0 ? JSON.parse(storedOutflows) : localOutflows;
        const storedAdjustments = localStorage.getItem('qc_adjustments');
        const finalAdjs = storedAdjustments && adjustments.length === 0 ? JSON.parse(storedAdjustments) : localAdjustments;

        await pushAllToSupabase({
          cheeseTypes: finalTypes,
          clients: finalClients,
          productions: finalProds,
          outflows: finalOuts,
          adjustments: finalAdjs
        });

        // Configura o estado local com os mesmos dados para que correspondam
        setCheeseTypes(finalTypes);
        setClients(finalClients);
        setProductions(finalProds);
        setOutflows(finalOuts);
        setAdjustments(finalAdjs);
      } else {
        console.log('Dados encontrados no Supabase. Carregando...');
        setCheeseTypes(remoteData.cheeseTypes);
        setClients(remoteData.clients);
        setProductions(remoteData.productions);
        setOutflows(remoteData.outflows);
        setAdjustments(remoteData.adjustments);
      }
      setSupabaseStatus('synced');
    } catch (err: any) {
      console.error('Erro de sincronização com Supabase:', err);
      if (err.message === 'TABLES_NOT_FOUND') {
        setSupabaseStatus('no_tables');
      } else {
        setSupabaseStatus('offline');
        setSupabaseErrorMsg(err.message || 'Erro de conexão');
      }
      
      // Carrega do localStorage como fallback em caso de falha de conexão/tabelas
      loadLocalBackup();
    } finally {
      setIsDataLoaded(true);
    }
  };

  // 2. Inicialização (Conexão Supabase)
  useEffect(() => {
    syncWithSupabase();
  }, []);

  // 3. Persistência Automática em LocalStorage sempre que houver alteração
  useEffect(() => {
    if (isDataLoaded) {
      localStorage.setItem('qc_cheeseTypes', JSON.stringify(cheeseTypes));
    }
  }, [cheeseTypes, isDataLoaded]);

  useEffect(() => {
    if (isDataLoaded) {
      localStorage.setItem('qc_productions', JSON.stringify(productions));
    }
  }, [productions, isDataLoaded]);

  useEffect(() => {
    if (isDataLoaded) {
      localStorage.setItem('qc_clients', JSON.stringify(clients));
    }
  }, [clients, isDataLoaded]);

  useEffect(() => {
    if (isDataLoaded) {
      localStorage.setItem('qc_outflows', JSON.stringify(outflows));
    }
  }, [outflows, isDataLoaded]);

  useEffect(() => {
    if (isDataLoaded) {
      localStorage.setItem('qc_adjustments', JSON.stringify(adjustments));
    }
  }, [adjustments, isDataLoaded]);

  // 4. Cálculos Auxiliares de Estoque Compartilhados
  // Retorna { pieces, weight } considerando produções, saídas e ajustes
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

    const adjPieces = adjustments
      .filter(a => a.cheeseTypeId === typeId)
      .reduce((sum, a) => sum + a.piecesQuantity, 0);

    const adjWeight = adjustments
      .filter(a => a.cheeseTypeId === typeId)
      .reduce((sum, a) => sum + a.weightKg, 0);

    return {
      pieces: Math.max(0, producedPieces - exitedPieces + adjPieces),
      weight: Math.max(0, parseFloat((producedWeight - exitedWeight + adjWeight).toFixed(2)))
    };
  };

  // Contagem de queijos que violaram estoque mínimo para notificação na barra de abas
  const getLowStockAlertsCount = () => {
    return cheeseTypes.filter(type => {
      const stock = getCheeseStock(type.id);
      return stock.pieces < type.minStock;
    }).length;
  };

  const lowStockCount = getLowStockAlertsCount();

  // 5. Handlers de Escrita / Atualização (com integração Supabase em tempo real)
  const handleAddProduction = async (newProd: Omit<Production, 'id'>) => {
    const prod: Production = {
      ...newProd,
      id: `prod_${Date.now()}`
    };
    setProductions(prev => [prod, ...prev]);

    try {
      const { error } = await saveProductionSupabase(prod);
      if (error) throw error;
      setSupabaseStatus('synced');
    } catch (err: any) {
      console.error('Erro ao salvar produção no Supabase:', err);
      setSupabaseStatus('offline');
      setSupabaseErrorMsg(err.message || 'Erro ao salvar produção');
    }
  };

  const handleUpdateProduction = async (id: string, updatedProd: Omit<Production, 'id'>) => {
    const prod: Production = {
      ...updatedProd,
      id
    };
    setProductions(prev => prev.map(p => p.id === id ? prod : p));

    try {
      const { error } = await saveProductionSupabase(prod);
      if (error) throw error;
      setSupabaseStatus('synced');
    } catch (err: any) {
      console.error('Erro ao atualizar produção no Supabase:', err);
      setSupabaseStatus('offline');
      setSupabaseErrorMsg(err.message || 'Erro ao atualizar produção');
    }
  };

  const handleDeleteProduction = async (id: string) => {
    setProductions(prev => prev.filter(p => p.id !== id));

    try {
      const { error } = await deleteProductionSupabase(id);
      if (error) throw error;
      setSupabaseStatus('synced');
    } catch (err: any) {
      console.error('Erro ao excluir produção no Supabase:', err);
      setSupabaseStatus('offline');
      setSupabaseErrorMsg(err.message || 'Erro ao excluir produção');
    }
  };

  const handleAddOutflow = async (newOutflow: Omit<Outflow, 'id'>) => {
    const out: Outflow = {
      ...newOutflow,
      id: `out_${Date.now()}`
    };
    setOutflows(prev => [out, ...prev]);

    try {
      const { error } = await saveOutflowSupabase(out);
      if (error) throw error;
      setSupabaseStatus('synced');
    } catch (err: any) {
      console.error('Erro ao salvar saída no Supabase:', err);
      setSupabaseStatus('offline');
      setSupabaseErrorMsg(err.message || 'Erro ao salvar saída');
    }
  };

  const handleUpdateOutflow = async (id: string, updatedOutflow: Omit<Outflow, 'id'>) => {
    const out: Outflow = {
      ...updatedOutflow,
      id
    };
    setOutflows(prev => prev.map(o => o.id === id ? out : o));

    try {
      const { error } = await saveOutflowSupabase(out);
      if (error) throw error;
      setSupabaseStatus('synced');
    } catch (err: any) {
      console.error('Erro ao atualizar saída no Supabase:', err);
      setSupabaseStatus('offline');
      setSupabaseErrorMsg(err.message || 'Erro ao atualizar saída');
    }
  };

  const handleDeleteOutflow = async (id: string) => {
    setOutflows(prev => prev.filter(o => o.id !== id));

    try {
      const { error } = await deleteOutflowSupabase(id);
      if (error) throw error;
      setSupabaseStatus('synced');
    } catch (err: any) {
      console.error('Erro ao excluir saída no Supabase:', err);
      setSupabaseStatus('offline');
      setSupabaseErrorMsg(err.message || 'Erro ao excluir saída');
    }
  };

  const handleAddClient = async (newClient: Omit<Client, 'id' | 'createdAt'>) => {
    const client: Client = {
      ...newClient,
      id: `client_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setClients(prev => [...prev, client]);

    try {
      const { error } = await saveClientSupabase(client);
      if (error) throw error;
      setSupabaseStatus('synced');
    } catch (err: any) {
      console.error('Erro ao salvar cliente no Supabase:', err);
      setSupabaseStatus('offline');
      setSupabaseErrorMsg(err.message || 'Erro ao salvar cliente');
    }
  };

  const handleUpdateClient = async (clientId: string, name: string, phone: string, city: string, notes: string) => {
    const clientToUpdate = clients.find(c => c.id === clientId);
    const updatedClient: Client = {
      id: clientId,
      name,
      phone,
      city,
      notes,
      createdAt: clientToUpdate?.createdAt || new Date().toISOString().split('T')[0]
    };

    setClients(prev => prev.map(c => c.id === clientId ? updatedClient : c));

    try {
      const { error } = await saveClientSupabase(updatedClient);
      if (error) throw error;
      setSupabaseStatus('synced');
    } catch (err: any) {
      console.error('Erro ao atualizar cliente no Supabase:', err);
      setSupabaseStatus('offline');
      setSupabaseErrorMsg(err.message || 'Erro ao atualizar cliente');
    }
  };

  const handleDeleteClient = async (clientId: string) => {
    setClients(prev => prev.filter(c => c.id !== clientId));

    try {
      const { error } = await deleteClientSupabase(clientId);
      if (error) throw error;
      setSupabaseStatus('synced');
    } catch (err: any) {
      console.error('Erro ao excluir cliente no Supabase:', err);
      setSupabaseStatus('offline');
      setSupabaseErrorMsg(err.message || 'Erro ao excluir cliente');
    }
  };

  const handleAddCheeseType = async (newCheese: Omit<CheeseType, 'id'>) => {
    const cheese: CheeseType = {
      ...newCheese,
      id: `cheese_${Date.now()}`
    };
    setCheeseTypes(prev => [...prev, cheese]);

    try {
      const { error } = await saveCheeseTypeSupabase(cheese);
      if (error) throw error;
      setSupabaseStatus('synced');
    } catch (err: any) {
      console.error('Erro ao salvar tipo de queijo no Supabase:', err);
      setSupabaseStatus('offline');
      setSupabaseErrorMsg(err.message || 'Erro ao salvar tipo de queijo');
    }
  };

  const handleUpdateCheeseType = async (typeId: string, name: string, minStock: number, avgWeight: number) => {
    const updated: CheeseType = {
      id: typeId,
      name,
      minStock,
      avgWeight
    };
    setCheeseTypes(prev => prev.map(type => type.id === typeId ? updated : type));

    try {
      const { error } = await saveCheeseTypeSupabase(updated);
      if (error) throw error;
      setSupabaseStatus('synced');
    } catch (err: any) {
      console.error('Erro ao atualizar tipo de queijo no Supabase:', err);
      setSupabaseStatus('offline');
      setSupabaseErrorMsg(err.message || 'Erro ao atualizar tipo de queijo');
    }
  };

  const handleDeleteCheeseType = async (typeId: string) => {
    setCheeseTypes(prev => prev.filter(type => type.id !== typeId));

    try {
      const { error } = await deleteCheeseTypeSupabase(typeId);
      if (error) throw error;
      setSupabaseStatus('synced');
    } catch (err: any) {
      console.error('Erro ao excluir tipo de queijo no Supabase:', err);
      setSupabaseStatus('offline');
      setSupabaseErrorMsg(err.message || 'Erro ao excluir tipo de queijo');
    }
  };

  const handleManualAdjustStock = async (typeId: string, piecesAdjust: number, weightAdjust: number) => {
    const adj: ManualAdjustment = {
      id: `adj_${Date.now()}`,
      cheeseTypeId: typeId,
      piecesQuantity: piecesAdjust,
      weightKg: weightAdjust,
      date: new Date().toISOString().split('T')[0],
      reason: 'Ajuste de estoque manual'
    };
    setAdjustments(prev => [...prev, adj]);

    try {
      const { error } = await saveAdjustmentSupabase(adj);
      if (error) throw error;
      setSupabaseStatus('synced');
    } catch (err: any) {
      console.error('Erro ao salvar ajuste de estoque no Supabase:', err);
      setSupabaseStatus('offline');
      setSupabaseErrorMsg(err.message || 'Erro ao salvar ajuste de estoque');
    }
  };

  // 6. Exportação / Importação de Backup JSON
  const handleExportBackup = () => {
    const backupData = {
      cheeseTypes,
      productions,
      clients,
      outflows,
      adjustments,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `queijocontrol_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const files = e.target.files;
    if (!files || files.length === 0) return;

    fileReader.onload = event => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.cheeseTypes && parsed.productions && parsed.clients && parsed.outflows) {
          setCheeseTypes(parsed.cheeseTypes);
          setProductions(parsed.productions);
          setClients(parsed.clients);
          setOutflows(parsed.outflows);
          if (parsed.adjustments) setAdjustments(parsed.adjustments);
          
          alert('Backup importado com sucesso! Dados atualizados.');
        } else {
          alert('Formato de arquivo inválido! Certifique-se de que é um JSON exportado do QueijoControl.');
        }
      } catch (err) {
        alert('Erro ao processar o arquivo de backup. Verifique se o arquivo está correto.');
      }
    };
    fileReader.readAsText(files[0]);
  };

  const handleResetAppToDefault = () => {
    const confirmReset = window.confirm(
      'Aviso: Isso redefinirá todos os registros para os valores de demonstração padrão. Deseja prosseguir?'
    );
    if (!confirmReset) return;

    localStorage.removeItem('qc_cheeseTypes');
    localStorage.removeItem('qc_productions');
    localStorage.removeItem('qc_clients');
    localStorage.removeItem('qc_outflows');
    localStorage.removeItem('qc_adjustments');

    setCheeseTypes(INITIAL_CHEESE_TYPES);
    setProductions(INITIAL_PRODUCTIONS);
    setClients(INITIAL_CLIENTS);
    setOutflows(INITIAL_OUTFLOWS);
    setAdjustments([]);
    setActiveTab('dashboard');
    alert('Aplicativo redefinido com sucesso para os dados de demonstração!');
  };

  // 7. Renderização da aba ativa
  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardTab
            productions={productions}
            outflows={outflows}
            cheeseTypes={cheeseTypes}
            clients={clients}
            setActiveTab={setActiveTab}
            openNewProductionModal={() => {
              setActiveTab('producao');
              setShowNewProductionForm(true);
            }}
            openNewOutflowModal={() => {
              setActiveTab('saidas');
              setShowNewOutflowForm(true);
            }}
          />
        );
      case 'producao':
        return (
          <ProducaoTab
            productions={productions}
            cheeseTypes={cheeseTypes}
            onAddProduction={handleAddProduction}
            onUpdateProduction={handleUpdateProduction}
            onDeleteProduction={handleDeleteProduction}
            showNewProductionForm={showNewProductionForm}
            setShowNewProductionForm={setShowNewProductionForm}
          />
        );
      case 'saidas':
        return (
          <SaidasTab
            outflows={outflows}
            clients={clients}
            cheeseTypes={cheeseTypes}
            getCheeseStock={getCheeseStock}
            onAddOutflow={handleAddOutflow}
            onUpdateOutflow={handleUpdateOutflow}
            onDeleteOutflow={handleDeleteOutflow}
            showNewOutflowForm={showNewOutflowForm}
            setShowNewOutflowForm={setShowNewOutflowForm}
            setActiveTab={setActiveTab}
          />
        );
      case 'estoque':
        return (
          <EstoqueTab
            cheeseTypes={cheeseTypes}
            productions={productions}
            outflows={outflows}
            getCheeseStock={getCheeseStock}
            onAddCheeseType={handleAddCheeseType}
            onUpdateCheeseType={handleUpdateCheeseType}
            onDeleteCheeseType={handleDeleteCheeseType}
            onManualAdjustStock={handleManualAdjustStock}
          />
        );
      case 'clientes':
        return (
          <ClientesTab
            clients={clients}
            outflows={outflows}
            cheeseTypes={cheeseTypes}
            onAddClient={handleAddClient}
            onUpdateClient={handleUpdateClient}
            onDeleteClient={handleDeleteClient}
          />
        );
      default:
        return <div className="p-4 text-center">Aba não encontrada</div>;
    }
  };

  if (!currentUser) {
    return (
      <PhoneFrame>
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      </PhoneFrame>
    );
  }

  return (
    <PhoneFrame>
      {/* Cabeçalho Superior do Aplicativo com Título e Ações de Backup */}
      <div 
        id="app-header" 
        className="bg-gradient-to-r from-brand-800 via-brand-600 to-brand-700 text-white px-5 pt-[calc(0.875rem+env(safe-area-inset-top))] pb-3.5 sm:pt-3.5 border-b border-brand-800/40 flex items-center justify-between shadow-sm shrink-0 z-40 select-none"
      >
        <div className="flex items-center gap-2.5">
          <Logo className="w-9 h-9 text-white select-none shrink-0" showCurvedSlogan={false} />
          <div>
            <h1 className="font-extrabold text-sm leading-none tracking-tight text-white">Laticínio Tabolac</h1>
            <span className="text-[9px] text-brand-100/90 font-bold uppercase tracking-wider">Laticínio Offline-First</span>
          </div>
        </div>

        {/* Utilitários de Backup e Configuração */}
        <div id="header-actions" className="flex items-center gap-2">
          {/* Botão de Exportar Backup */}
          <button 
            onClick={handleExportBackup} 
            title="Exportar Cópia de Segurança"
            className="p-1.5 hover:bg-white/10 active:scale-95 rounded-lg transition-all text-brand-100 hover:text-white"
          >
            <Download className="w-4 h-4" />
          </button>

          {/* Botão de Importar Backup (Trigger invisível) */}
          <label 
            title="Importar Cópia de Segurança"
            className="p-1.5 hover:bg-white/10 active:scale-95 rounded-lg transition-all text-brand-100 hover:text-white cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <input 
              type="file" 
              accept=".json" 
              onChange={handleImportBackup} 
              className="hidden" 
            />
          </label>

          {/* Redefinir para dados iniciais */}
          <button 
            onClick={handleResetAppToDefault} 
            title="Redefinir Dados de Fábrica"
            className="p-1.5 hover:bg-white/10 active:scale-95 rounded-lg transition-all text-amber-300 hover:text-amber-200"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Barra de Status do Usuário Logado */}
      <div className="bg-slate-900 text-white/90 px-5 py-2 flex items-center justify-between text-[10px] font-bold shrink-0 border-b border-slate-950 shadow-inner select-none animate-fade-in">
        <div className="flex items-center gap-2 overflow-hidden">
          {currentUser?.avatarUrl ? (
            <img 
              src={currentUser.avatarUrl} 
              alt={currentUser.name} 
              className="w-5 h-5 rounded-full object-cover border border-white/20 shrink-0" 
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-5 h-5 rounded-full bg-brand-600 flex items-center justify-center text-white text-[8px] font-bold shrink-0">
              {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          )}
          <span className="truncate text-slate-300">Sessão: <strong className="text-white font-extrabold">{currentUser?.name}</strong></span>
          <span className="bg-brand-500/30 text-brand-300 px-1.5 py-0.5 rounded text-[8px] uppercase tracking-wider font-extrabold shrink-0">
            {currentUser?.role}
          </span>
        </div>
        <button 
          onClick={handleLogout}
          className="text-rose-300 hover:text-rose-200 active:scale-95 flex items-center gap-1 font-extrabold tracking-wider uppercase text-[8px] transition-all cursor-pointer"
          title="Fazer Logout"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sair
        </button>
      </div>

      {/* Barra de Status do Supabase */}
      <div className={`px-5 py-2 flex items-center justify-between text-[10px] font-bold border-b shrink-0 transition-all ${
        supabaseStatus === 'synced' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' :
        supabaseStatus === 'syncing' ? 'bg-brand-500/10 text-brand-600 border-brand-500/20 animate-pulse' :
        supabaseStatus === 'no_tables' ? 'bg-amber-500/15 text-amber-700 border-amber-500/20' :
        'bg-rose-500/10 text-rose-600 border-rose-500/20'
      }`}>
        <div className="flex items-center gap-1.5 overflow-hidden">
          {supabaseStatus === 'synced' && (
            <>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span className="truncate">Supabase Conectado e Sincronizado</span>
            </>
          )}
          {supabaseStatus === 'syncing' && (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-brand-500" />
              <span className="truncate">Sincronizando com Supabase...</span>
            </>
          )}
          {supabaseStatus === 'no_tables' && (
            <>
              <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
              <span className="truncate text-amber-700">Tabelas não encontradas no Supabase</span>
            </>
          )}
          {supabaseStatus === 'offline' && (
            <>
              <CloudOff className="w-3.5 h-3.5 shrink-0 text-rose-500" />
              <span className="truncate" title={supabaseErrorMsg}>
                Modo Local Offline ({supabaseErrorMsg || 'Falha ao Conectar'})
              </span>
            </>
          )}
        </div>
        
        <div className="flex items-center gap-2 shrink-0">
          {supabaseStatus === 'no_tables' && (
            <button 
              onClick={() => setShowSqlModal(true)}
              className="bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-[9px] px-2 py-0.5 rounded transition-all cursor-pointer"
            >
              Criar Tabelas
            </button>
          )}
          {supabaseStatus === 'offline' && (
            <button 
              onClick={() => syncWithSupabase()}
              className="text-rose-600 hover:underline text-[9px] font-extrabold cursor-pointer"
            >
              Tentar Novamente
            </button>
          )}
          {supabaseStatus === 'synced' && (
            <button 
              onClick={() => {
                if (window.confirm("Deseja forçar o envio de todos os dados locais atuais para o Supabase (sobrescrevendo registros de chaves correspondentes)?")) {
                  syncWithSupabase(true);
                }
              }}
              className="text-emerald-600 hover:underline text-[9px] font-extrabold cursor-pointer"
              title="Forçar envio de todos os dados locais para nuvem"
            >
              Forçar Envio
            </button>
          )}
          <button 
            onClick={() => syncWithSupabase()}
            className="p-1 hover:bg-black/5 rounded cursor-pointer"
            title="Sincronizar Manualmente"
          >
            <RefreshCw className={`w-3 h-3 ${supabaseStatus === 'syncing' ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Conteúdo da Aba Ativa */}
      <div id="tab-content-container" className="flex-1 flex flex-col overflow-hidden relative bg-slate-50/50">

        {renderTabContent()}
      </div>

      {/* Barra de Navegação Inferior (Bottom Nav Bar - Sleek Theme) */}
      <div 
        id="app-bottom-nav" 
        className="bg-white border-t border-slate-100 px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:pb-3 flex justify-around items-center shrink-0 z-40 select-none"
      >
        {/* Guia: Dashboard */}
        <button
          id="tab-dashboard"
          onClick={() => {
            setActiveTab('dashboard');
            setShowNewProductionForm(false);
            setShowNewOutflowForm(false);
          }}
          className={`flex flex-col items-center gap-1 flex-1 transition-all ${
            activeTab === 'dashboard' ? 'text-brand-600 scale-105 font-bold' : 'text-slate-400 font-medium hover:text-slate-600'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[9px] uppercase tracking-wider font-semibold">Painel</span>
        </button>

        {/* Guia: Produção */}
        <button
          id="tab-production"
          onClick={() => {
            setActiveTab('producao');
            setShowNewProductionForm(false);
            setShowNewOutflowForm(false);
          }}
          className={`flex flex-col items-center gap-1 flex-1 transition-all ${
            activeTab === 'producao' ? 'text-brand-600 scale-105 font-bold' : 'text-slate-400 font-medium hover:text-slate-600'
          }`}
        >
          <Droplet className="w-5 h-5" />
          <span className="text-[9px] uppercase tracking-wider font-semibold">Produção</span>
        </button>

        {/* Guia: Saídas */}
        <button
          id="tab-outflow"
          onClick={() => {
            setActiveTab('saidas');
            setShowNewProductionForm(false);
            setShowNewOutflowForm(false);
          }}
          className={`flex flex-col items-center gap-1 flex-1 transition-all ${
            activeTab === 'saidas' ? 'text-brand-600 scale-105 font-bold' : 'text-slate-400 font-medium hover:text-slate-600'
          }`}
        >
          <ArrowDownRight className="w-5 h-5" />
          <span className="text-[9px] uppercase tracking-wider font-semibold">Saídas</span>
        </button>

        {/* Guia: Estoque */}
        <button
          id="tab-stock"
          onClick={() => {
            setActiveTab('estoque');
            setShowNewProductionForm(false);
            setShowNewOutflowForm(false);
          }}
          className={`relative flex flex-col items-center gap-1 flex-1 transition-all ${
            activeTab === 'estoque' ? 'text-brand-600 scale-105 font-bold' : 'text-slate-400 font-medium hover:text-slate-600'
          }`}
        >
          <Package className="w-5 h-5" />
          <span className="text-[9px] uppercase tracking-wider font-semibold">Estoque</span>
          
          {/* Alerta de estoque crítico flutuante */}
          {lowStockCount > 0 && (
            <div 
              id="low-stock-count-badge" 
              className="absolute -top-1.5 right-3 bg-rose-500 border-2 border-white text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full flex items-center justify-center animate-bounce shadow-sm"
              title={`${lowStockCount} queijos com estoque crítico!`}
            >
              {lowStockCount}
            </div>
          )}
        </button>

        {/* Guia: Clientes */}
        <button
          id="tab-clients"
          onClick={() => {
            setActiveTab('clientes');
            setShowNewProductionForm(false);
            setShowNewOutflowForm(false);
          }}
          className={`flex flex-col items-center gap-1 flex-1 transition-all ${
            activeTab === 'clientes' ? 'text-brand-600 scale-105 font-bold' : 'text-slate-400 font-medium hover:text-slate-600'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[9px] uppercase tracking-wider font-semibold">Clientes</span>
        </button>
      </div>

      {/* Modal de Configuração SQL do Supabase */}
      {showSqlModal && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-5 z-50 animate-fade-in select-text">
          <div className="bg-white rounded-2xl w-full max-w-sm max-h-[85%] flex flex-col shadow-xl overflow-hidden border border-slate-100">
            <div className="p-4 bg-slate-950 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-1.5">
                <Database className="w-4 h-4 text-brand-400" />
                <h3 className="font-extrabold text-[11px] uppercase tracking-wider">Configurar Tabelas Supabase</h3>
              </div>
              <button 
                onClick={() => setShowSqlModal(false)}
                className="text-slate-400 hover:text-white transition-all text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            
            <div className="p-5 overflow-y-auto space-y-4 text-xs leading-relaxed text-slate-600 no-scrollbar">
              <p>
                Para habilitar a sincronização, acesse seu painel do Supabase, clique em <strong>SQL Editor</strong>, cole o script abaixo e clique em <strong>Run</strong>:
              </p>
              
              <div className="relative">
                <pre className="bg-slate-900 text-slate-200 p-3 rounded-lg overflow-x-auto text-[9px] font-mono leading-normal max-h-48 select-all">
                  {SUPABASE_SQL_SETUP}
                </pre>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(SUPABASE_SQL_SETUP);
                    alert("Script SQL copiado para a área de transferência!");
                  }}
                  className="absolute top-2 right-2 bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-[8px] uppercase tracking-wider px-2 py-1 rounded shadow-sm cursor-pointer"
                >
                  Copiar
                </button>
              </div>
              
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-[11px] text-amber-800 space-y-1">
                <span className="font-bold uppercase tracking-wider text-[8px] block text-amber-600">Instruções Importantes</span>
                <p>
                  Depois de rodar o comando SQL, feche esta janela e clique no botão de sincronização para inicializar seus dados locais no banco na nuvem!
                </p>
              </div>
            </div>
            
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2 justify-end shrink-0">
              <button
                onClick={() => setShowSqlModal(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Fechar
              </button>
              <button
                onClick={async () => {
                  setShowSqlModal(false);
                  await syncWithSupabase();
                }}
                className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Já Executei o Script
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Logout */}
      {showLogoutConfirm && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-5 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-xs flex flex-col shadow-2xl overflow-hidden border border-slate-100 p-6 space-y-4">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-500">
                <LogOut className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-sm text-slate-900 leading-tight">Sair do Aplicativo</h3>
              <p className="text-[11px] text-slate-500">
                Deseja realmente encerrar a sua sessão atual? Suas alterações locais estão salvas.
              </p>
            </div>
            
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer active:scale-95"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer active:scale-95 shadow-sm"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      )}

    </PhoneFrame>

  );
}
