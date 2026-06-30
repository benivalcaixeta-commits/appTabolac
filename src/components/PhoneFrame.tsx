import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Signal, CheckCircle2, AlertCircle, ShoppingBag } from 'lucide-react';

interface PhoneFrameProps {
  children: React.ReactNode;
}

export default function PhoneFrame({ children }: PhoneFrameProps) {
  const [time, setTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      setTime(`${hours}:${minutes}`);
    };
    
    updateClock();
    const interval = setInterval(updateClock, 10000); // atualiza a cada 10s
    return () => clearInterval(interval);
  }, []);

  return (
    <div id="app-container" className="min-h-[100dvh] bg-slate-100 flex items-center justify-center p-0 sm:p-6 font-sans antialiased text-slate-800">
      <div className="flex max-w-5xl w-full items-center justify-center">
        
        {/* Container principal (Simulador Mobile do Sleek Interface) */}
        <div 
          id="phone-wrapper" 
          className="relative w-full max-w-md h-[100dvh] sm:h-[840px] bg-slate-50 sm:rounded-[3rem] sm:shadow-2xl sm:border-[12px] sm:border-slate-900 overflow-hidden flex flex-col shrink-0"
        >
          {/* Status Bar do Celular Sleek (oculto no celular real para melhor aproveitamento de tela) */}
          <div 
            id="phone-status-bar" 
            className="hidden sm:flex bg-brand-800 text-slate-100 text-xs px-8 pt-4 pb-2 justify-between items-center select-none font-bold z-50 shrink-0 border-b border-brand-700/30"
          >
            <span id="status-bar-time">{time || '14:20'}</span>
            
            {/* Câmera Frontal Integrada */}
            <div className="hidden sm:block absolute left-1/2 -translate-x-1/2 top-2.5 w-24 h-4 bg-black rounded-full z-50"></div>

            <div id="status-bar-icons" className="flex items-center gap-1.5">
              <Signal className="w-3.5 h-3.5 text-slate-100" />
              <Wifi className="w-3.5 h-3.5 text-slate-100" />
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-300">100%</span>
                <Battery className="w-4 h-4 text-slate-100 fill-brand-500" />
              </div>
            </div>
          </div>

          {/* Corpo do App */}
          <div id="phone-app-body" className="flex-1 flex flex-col overflow-hidden relative bg-white">
            {children}
          </div>

          {/* Barra de navegação inferior do celular (Home indicator do iOS) */}
          <div 
            id="phone-home-indicator-container" 
            className="hidden sm:flex bg-white justify-center pb-2 pt-1.5 shrink-0 z-50"
          >
            <div className="w-32 h-1 bg-slate-900/20 rounded-full"></div>
          </div>
        </div>

        {/* Desktop Preview Legend Side Panel (Do Sleek Interface HTML) */}
        <div className="hidden lg:flex flex-col justify-center ml-12 max-w-sm space-y-6">
          <div>
            <span className="text-[10px] uppercase font-bold text-brand-600 tracking-wider">Painel Executivo</span>
            <h3 className="text-2xl font-black text-slate-800 leading-tight">Queijo Tabolac</h3>
            <p className="text-xs text-slate-500 mt-1">Gestão inteligente e integrada da produção artesanal de laticínios.</p>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-start bg-white p-3.5 rounded-2xl border border-slate-200/60 shadow-sm">
              <div className="w-8 h-8 bg-brand-600 rounded-xl flex-shrink-0 flex-shrink-0 flex items-center justify-center text-white text-xs font-bold">
                1
              </div>
              <div className="ml-3">
                <p className="font-bold text-xs text-slate-800">Controle de Lotes</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">Registro automático de rendimento baseado em leite vs kg produzidos.</p>
              </div>
            </div>

            <div className="flex items-start bg-white p-3.5 rounded-2xl border border-slate-200/60 shadow-sm">
              <div className="w-8 h-8 bg-amber-500 rounded-xl flex-shrink-0 flex items-center justify-center text-white text-xs font-bold">
                2
              </div>
              <div className="ml-3">
                <p className="font-bold text-xs text-slate-800">Estoque Mínimo</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">Notificações visuais imediatas para reposição de queijos prontos.</p>
              </div>
            </div>

            <div className="flex items-start bg-white p-3.5 rounded-2xl border border-slate-200/60 shadow-sm">
              <div className="w-8 h-8 bg-slate-800 rounded-xl flex-shrink-0 flex items-center justify-center text-white text-xs font-bold">
                3
              </div>
              <div className="ml-3">
                <p className="font-bold text-xs text-slate-800">Saída Simplificada</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">Controle por KG e Peça sem necessidade de preço de venda imediato.</p>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 font-mono text-center pt-2">
            Fazenda Sol Nascente • V1.2.0
          </div>
        </div>

      </div>
    </div>
  );
}

