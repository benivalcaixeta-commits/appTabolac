export interface CheeseType {
  id: string;
  name: string;
  minStock: number; // Estoque mínimo em peças para alertas
  avgWeight: number; // Peso médio estimado por peça (em kg)
}

export interface Production {
  id: string;
  date: string; // data do registro "AAAA-MM-DD"
  batch: string; // número do lote, ex: L20260629-A
  cheeseTypeId: string; // tipo de queijo produzido
  milkQuantity: number; // quantidade de leite em litros (L)
  piecesQuantity: number; // quantidade de peças produzidas
  weightKg: number; // peso total produzido em kg
  notes?: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  city: string;
  notes?: string;
  createdAt: string;
}

export interface Outflow {
  id: string;
  date: string; // data da saída "AAAA-MM-DD"
  clientId: string; // id do cliente
  cheeseTypeId: string; // id do queijo
  piecesQuantity: number; // quantidade de peças retiradas
  weightKg: number; // peso total em kg retirado
  notes?: string;
}

export interface StockItem {
  cheeseTypeId: string;
  piecesQuantity: number; // total peças atual
  weightKg: number; // peso total atual em kg
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string; // ex: 'Administrador', 'Gerente', 'Operador'
  avatarUrl?: string;
  password?: string;
}

