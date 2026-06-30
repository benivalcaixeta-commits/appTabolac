import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { Logo } from './Logo';
import { 
  Mail, 
  Lock, 
  User as UserIcon, 
  Shield, 
  Eye, 
  EyeOff, 
  LogIn, 
  UserPlus, 
  Sparkles, 
  Check, 
  ChevronRight,
  AlertCircle
} from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
}

const DEFAULT_USERS: User[] = [
  {
    id: 'user-admin',
    name: 'Carlos Silva',
    email: 'admin@tabolac.com.br',
    role: 'Administrador',
    password: 'admin',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120'
  },
  {
    id: 'user-gerente',
    name: 'Mariana Costa',
    email: 'gerente@tabolac.com.br',
    role: 'Gerente de Produção',
    password: 'gerente',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120'
  },
  {
    id: 'user-operador',
    name: 'Roberto Lima',
    email: 'operador@tabolac.com.br',
    role: 'Operador de Estoque',
    password: 'operador',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120'
  }
];

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form de cadastro
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerRole, setRegisterRole] = useState('Operador de Estoque');
  const [selectedAvatar, setSelectedAvatar] = useState('avatar1');

  const avatars = [
    { id: 'avatar1', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100', label: 'Homem' },
    { id: 'avatar2', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100', label: 'Mulher' },
    { id: 'avatar3', url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=100', label: 'Foco' },
    { id: 'avatar4', url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=100', label: 'Especialista' },
  ];

  // Carrega ou inicializa usuários
  const getUsers = (): User[] => {
    const stored = localStorage.getItem('tabolac_users');
    if (!stored) {
      localStorage.setItem('tabolac_users', JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    return JSON.parse(stored);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email || !password) {
      setErrorMsg('Por favor, preencha todos os campos.');
      return;
    }

    const users = getUsers();
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase().trim() && u.password === password);

    if (found) {
      setSuccessMsg(`Bem-vindo, ${found.name}!`);
      setTimeout(() => {
        onLoginSuccess(found);
      }, 800);
    } else {
      setErrorMsg('E-mail ou senha incorretos. Tente os botões de Acesso Rápido!');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!registerName || !registerEmail || !registerPassword) {
      setErrorMsg('Por favor, preencha todos os campos do cadastro.');
      return;
    }

    const users = getUsers();
    const alreadyExists = users.some(u => u.email.toLowerCase() === registerEmail.toLowerCase().trim());

    if (alreadyExists) {
      setErrorMsg('Este e-mail já está cadastrado.');
      return;
    }

    const avatarObj = avatars.find(a => a.id === selectedAvatar) || avatars[0];

    const newUser: User = {
      id: `user-${Date.now()}`,
      name: registerName.trim(),
      email: registerEmail.toLowerCase().trim(),
      password: registerPassword,
      role: registerRole,
      avatarUrl: avatarObj.url
    };

    const updatedUsers = [...users, newUser];
    localStorage.setItem('tabolac_users', JSON.stringify(updatedUsers));

    setSuccessMsg('Conta criada com sucesso! Faça login agora.');
    
    // Auto fill credentials and toggle back to login tab
    setEmail(newUser.email);
    setPassword(newUser.password || '');
    setIsRegisterMode(false);
    
    // Clear registration fields
    setRegisterName('');
    setRegisterEmail('');
    setRegisterPassword('');
  };

  const handleQuickLogin = (user: User) => {
    // Garante que o usuário existe na lista persistente local
    const users = getUsers();
    const exists = users.some(u => u.email.toLowerCase() === user.email.toLowerCase());
    if (!exists) {
      users.push(user);
      localStorage.setItem('tabolac_users', JSON.stringify(users));
    }
    
    setEmail(user.email);
    setPassword(user.password || '');
    setSuccessMsg(`Acessando como ${user.name}...`);
    setTimeout(() => {
      onLoginSuccess(user);
    }, 600);
  };

  return (
    <div id="login-container" className="flex-1 flex flex-col justify-between overflow-y-auto bg-slate-50 relative p-6 no-scrollbar animate-fade-in">
      
      {/* Background Decorative Circles */}
      <div className="absolute top-[-10%] right-[-10%] w-48 h-48 rounded-full bg-brand-100/40 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-56 h-56 rounded-full bg-brand-50/50 blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-sm mx-auto space-y-6 pt-4 pb-6">
        
        {/* Logo and Title */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center bg-white shadow-md p-3 rounded-2xl border border-brand-100 text-brand-600 animate-bounce">
            <Logo className="w-12 h-12" showCurvedSlogan={false} />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight leading-none mt-2">Laticínio Tabolac</h2>
            <p className="text-[10px] uppercase font-black text-brand-600 tracking-widest mt-1">Gestão Inteligente & Estoque</p>
          </div>
        </div>

        {/* Tab Toggle Login / Register */}
        <div className="flex bg-slate-200/60 p-1 rounded-xl">
          <button
            id="tab-toggle-login"
            onClick={() => {
              setIsRegisterMode(false);
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`flex-1 py-2 text-xs font-extrabold rounded-lg transition-all ${
              !isRegisterMode 
                ? 'bg-white text-slate-900 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Acessar Conta
          </button>
          <button
            id="tab-toggle-register"
            onClick={() => {
              setIsRegisterMode(true);
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`flex-1 py-2 text-xs font-extrabold rounded-lg transition-all ${
              isRegisterMode 
                ? 'bg-white text-slate-900 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Cadastrar-se
          </button>
        </div>

        {/* Feedback Messages */}
        {errorMsg && (
          <div id="login-error" className="bg-rose-50 border border-rose-100 rounded-xl p-3 flex items-start gap-2 text-rose-800 text-xs font-semibold animate-fade-in">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div id="login-success" className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-start gap-2 text-emerald-800 text-xs font-semibold animate-fade-in">
            <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* FORMS */}
        {!isRegisterMode ? (
          /* LOGIN FORM */
          <form id="login-form" onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">Seu E-mail</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="login-email"
                  type="email"
                  required
                  placeholder="exemplo@tabolac.com.br"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-slate-850 font-medium transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">Sua Senha</label>
                <span className="text-[9px] text-slate-400 font-medium">Lembrete: senhas abaixo</span>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-slate-850 font-medium transition-all placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              id="btn-submit-login"
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-extrabold py-3 px-4 rounded-xl text-xs shadow-md transition-all active:scale-95 uppercase tracking-wider mt-2"
            >
              <LogIn className="w-4 h-4" />
              Entrar no Sistema
            </button>
          </form>
        ) : (
          /* REGISTER FORM */
          <form id="register-form" onSubmit={handleRegister} className="space-y-4 animate-fade-in">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">Nome Completo</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <UserIcon className="w-4 h-4" />
                </span>
                <input
                  id="register-name"
                  type="text"
                  required
                  placeholder="Ex: João Silva"
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-slate-850 font-medium transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">E-mail Corporativo</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="register-email"
                  type="email"
                  required
                  placeholder="nome@tabolac.com.br"
                  value={registerEmail}
                  onChange={(e) => setRegisterEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-slate-850 font-medium transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">Função / Cargo</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Shield className="w-4 h-4" />
                </span>
                <select
                  id="register-role"
                  value={registerRole}
                  onChange={(e) => setRegisterRole(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-slate-850 font-medium transition-all"
                >
                  <option value="Administrador">Administrador</option>
                  <option value="Gerente de Produção">Gerente de Produção</option>
                  <option value="Operador de Estoque">Operador de Estoque</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">Escolha uma Senha</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="register-password"
                  type="password"
                  required
                  placeholder="Mínimo 4 caracteres"
                  minLength={4}
                  value={registerPassword}
                  onChange={(e) => setRegisterPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-slate-850 font-medium transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Avatar Selector */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">Selecione seu Avatar</label>
              <div className="grid grid-cols-4 gap-2">
                {avatars.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setSelectedAvatar(av.id)}
                    className={`relative rounded-xl overflow-hidden border-2 transition-all aspect-square p-0.5 ${
                      selectedAvatar === av.id 
                        ? 'border-brand-600 ring-2 ring-brand-500/20 bg-brand-50' 
                        : 'border-slate-100 hover:border-slate-300'
                    }`}
                  >
                    <img 
                      src={av.url} 
                      alt={av.label} 
                      className="w-full h-full object-cover rounded-lg"
                      referrerPolicy="no-referrer"
                    />
                    {selectedAvatar === av.id && (
                      <div className="absolute bottom-1 right-1 bg-brand-600 text-white rounded-full p-0.5">
                        <Check className="w-2.5 h-2.5 font-bold" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <button
              id="btn-submit-register"
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-850 text-white font-extrabold py-3 px-4 rounded-xl text-xs shadow-md transition-all active:scale-95 uppercase tracking-wider mt-2"
            >
              <UserPlus className="w-4 h-4" />
              Criar minha Conta
            </button>
          </form>
        )}

        {/* DEMO / QUICK ACCESS LIST */}
        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            <h4 className="text-[10px] uppercase font-black text-slate-800 tracking-wider">Acesso Rápido (Demonstração)</h4>
          </div>
          
          <div className="grid grid-cols-1 gap-2">
            {DEFAULT_USERS.map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={() => handleQuickLogin(user)}
                className="flex items-center justify-between p-2.5 bg-white hover:bg-brand-50/20 border border-slate-100 hover:border-brand-200/50 rounded-xl transition-all text-left shadow-xs active:scale-98 group"
              >
                <div className="flex items-center gap-2.5">
                  <img 
                    src={user.avatarUrl} 
                    alt={user.name} 
                    className="w-8 h-8 rounded-full border border-slate-200 object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h5 className="text-[11px] font-extrabold text-slate-800 leading-none group-hover:text-brand-700 transition-colors">{user.name}</h5>
                    <span className="text-[8px] font-bold text-slate-400 block mt-0.5 uppercase tracking-wider">{user.role}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[9px] font-bold text-brand-600 uppercase">
                  <span>Acessar</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Footer copyright */}
      <div className="text-center text-[9px] text-slate-400 font-mono py-2 mt-4 shrink-0">
        Laticínio Tabolac © 2026 • Modo Seguro Local
      </div>
    </div>
  );
}
