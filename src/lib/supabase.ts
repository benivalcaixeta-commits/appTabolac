import { createClient } from '@supabase/supabase-js';
import { CheeseType, Production, Client, Outflow } from '../types';

// Obtém as variáveis de ambiente ou usa as fornecidas pelo usuário como fallback imediato
const rawUrl = (import.meta as any).env?.VITE_SUPABASE_URL || 'https://nejzwingslmdobekcdwr.supabase.co';
const supabaseKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 'sb_publishable_lLC9lMhvFp0GLNXhTB7yAQ_3Cqq37pA';

// Garante que a URL não termine com /rest/v1/ ou barra sobressalente
const cleanUrl = rawUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');

export const supabase = createClient(cleanUrl, supabaseKey);

// Helper para lidar com datas na inserção do Supabase (TIMESTAMPTZ)
const toIsoString = (dateStr: string) => {
  try {
    if (!dateStr) return new Date().toISOString();
    if (dateStr.includes('T')) return dateStr;
    // Evita problemas de fuso horário no construtor de data
    const d = new Date(dateStr + 'T12:00:00');
    return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
  } catch {
    return new Date().toISOString();
  }
};

// Script SQL para criar as tabelas no Supabase (será mostrado ao usuário no painel)
export const SUPABASE_SQL_SETUP = `-- 1. Criar tabela de Tipos de Queijo
CREATE TABLE IF NOT EXISTS cheese_types (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  min_stock INTEGER NOT NULL DEFAULT 0,
  avg_weight NUMERIC NOT NULL DEFAULT 0.0
);

-- 2. Criar tabela de Clientes
CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Criar tabela de Produções
CREATE TABLE IF NOT EXISTS productions (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  batch TEXT NOT NULL,
  cheese_type_id TEXT REFERENCES cheese_types(id) ON DELETE CASCADE,
  milk_quantity NUMERIC NOT NULL DEFAULT 0,
  pieces_quantity INTEGER NOT NULL DEFAULT 0,
  weight_kg NUMERIC NOT NULL DEFAULT 0,
  notes TEXT
);

-- 4. Criar tabela de Saídas (Vendas / Retiradas)
CREATE TABLE IF NOT EXISTS outflows (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  client_id TEXT REFERENCES clients(id) ON DELETE CASCADE,
  cheese_type_id TEXT REFERENCES cheese_types(id) ON DELETE CASCADE,
  pieces_quantity INTEGER NOT NULL DEFAULT 0,
  weight_kg NUMERIC NOT NULL DEFAULT 0,
  notes TEXT
);

-- 5. Criar tabela de Ajustes Manuais
CREATE TABLE IF NOT EXISTS adjustments (
  id TEXT PRIMARY KEY,
  cheese_type_id TEXT REFERENCES cheese_types(id) ON DELETE CASCADE,
  pieces_quantity INTEGER NOT NULL DEFAULT 0,
  weight_kg NUMERIC NOT NULL DEFAULT 0,
  date TEXT NOT NULL,
  reason TEXT NOT NULL
);

-- 6. Segurança em Nível de Linha (RLS) - Escolha uma das duas opções abaixo:

-- OPÇÃO A (RECOMENDADA PARA DESENVOLVIMENTO SIMPLES): Desativar RLS para permitir acesso total sem barreiras de permissões:
ALTER TABLE cheese_types DISABLE ROW LEVEL SECURITY;
ALTER TABLE clients DISABLE ROW LEVEL SECURITY;
ALTER TABLE productions DISABLE ROW LEVEL SECURITY;
ALTER TABLE outflows DISABLE ROW LEVEL SECURITY;
ALTER TABLE adjustments DISABLE ROW LEVEL SECURITY;

/* 
-- OPÇÃO B (SE QUISER MANTER RLS ATIVADO): Habilitar RLS e aplicar políticas de acesso total público:
ALTER TABLE cheese_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE productions ENABLE ROW LEVEL SECURITY;
ALTER TABLE outflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE adjustments ENABLE ROW LEVEL SECURITY;

-- Políticas para cheese_types
DROP POLICY IF EXISTS "Acesso público total cheese_types" ON cheese_types;
CREATE POLICY "Acesso público total cheese_types" ON cheese_types FOR ALL USING (true) WITH CHECK (true);

-- Políticas para clients
DROP POLICY IF EXISTS "Acesso público total clients" ON clients;
CREATE POLICY "Acesso público total clients" ON clients FOR ALL USING (true) WITH CHECK (true);

-- Políticas para productions
DROP POLICY IF EXISTS "Acesso público total productions" ON productions;
CREATE POLICY "Acesso público total productions" ON productions FOR ALL USING (true) WITH CHECK (true);

-- Políticas para outflows
DROP POLICY IF EXISTS "Acesso público total outflows" ON outflows;
CREATE POLICY "Acesso público total outflows" ON outflows FOR ALL USING (true) WITH CHECK (true);

-- Políticas para adjustments
DROP POLICY IF EXISTS "Acesso público total adjustments" ON adjustments;
CREATE POLICY "Acesso público total adjustments" ON adjustments FOR ALL USING (true) WITH CHECK (true);
*/
`;

// Helper para converter snake_case do Supabase para camelCase do TypeScript
export const mapCheeseType = (row: any): CheeseType => ({
  id: row.id,
  name: row.name,
  minStock: Number(row.min_stock),
  avgWeight: Number(row.avg_weight),
});

export const mapProduction = (row: any): Production => ({
  id: row.id,
  date: row.date,
  batch: row.batch,
  cheeseTypeId: row.cheese_type_id,
  milkQuantity: Number(row.milk_quantity),
  piecesQuantity: Number(row.pieces_quantity),
  weightKg: Number(row.weight_kg),
  notes: row.notes || undefined,
});

export const mapClient = (row: any): Client => ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  city: row.city,
  notes: row.notes || undefined,
  createdAt: row.created_at ? row.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
});

export const mapOutflow = (row: any): Outflow => ({
  id: row.id,
  date: row.date,
  clientId: row.client_id,
  cheeseTypeId: row.cheese_type_id,
  piecesQuantity: Number(row.pieces_quantity),
  weightKg: Number(row.weight_kg),
  notes: row.notes || undefined,
});

export const mapAdjustment = (row: any) => ({
  id: row.id,
  cheeseTypeId: row.cheese_type_id,
  piecesQuantity: Number(row.pieces_quantity),
  weightKg: Number(row.weight_kg),
  date: row.date,
  reason: row.reason,
});

// APIs de sincronização individual e em lote

export async function fetchAllFromSupabase() {
  const [typesRes, clientsRes, productionsRes, outflowsRes, adjustmentsRes] = await Promise.all([
    supabase.from('cheese_types').select('*'),
    supabase.from('clients').select('*'),
    supabase.from('productions').select('*'),
    supabase.from('outflows').select('*'),
    supabase.from('adjustments').select('*'),
  ]);

  // Se der erro de tabela inexistente (ex: código '42P01') em qualquer query, lançamos o erro de tabelas não encontradas
  const allResponses = [typesRes, clientsRes, productionsRes, outflowsRes, adjustmentsRes];
  const tableNotFoundError = allResponses.find(res => {
    if (!res.error) return false;
    const code = res.error.code;
    const msg = res.error.message || '';
    return code === '42P01' || msg.includes('does not exist') || msg.includes('42P01');
  });

  if (tableNotFoundError) {
    throw new Error('TABLES_NOT_FOUND');
  }

  if (typesRes.error) throw typesRes.error;
  if (clientsRes.error) throw clientsRes.error;
  if (productionsRes.error) throw productionsRes.error;
  if (outflowsRes.error) throw outflowsRes.error;
  if (adjustmentsRes.error) throw adjustmentsRes.error;

  return {
    cheeseTypes: (typesRes.data || []).map(mapCheeseType),
    clients: (clientsRes.data || []).map(mapClient),
    productions: (productionsRes.data || []).map(mapProduction),
    outflows: (outflowsRes.data || []).map(mapOutflow),
    adjustments: (adjustmentsRes.data || []).map(mapAdjustment),
  };
}

// Enviar dados locais para o Supabase (inicialização ou backup manual)
export async function pushAllToSupabase(data: {
  cheeseTypes: CheeseType[];
  clients: Client[];
  productions: Production[];
  outflows: Outflow[];
  adjustments: any[];
}) {
  // Converte dados para snake_case
  const dbCheeseTypes = data.cheeseTypes.map(t => ({
    id: t.id,
    name: t.name,
    min_stock: t.minStock,
    avg_weight: t.avgWeight,
  }));

  const dbClients = data.clients.map(c => ({
    id: c.id,
    name: c.name,
    phone: c.phone,
    city: c.city,
    notes: c.notes || null,
    created_at: toIsoString(c.createdAt),
  }));

  const dbProductions = data.productions.map(p => ({
    id: p.id,
    date: p.date,
    batch: p.batch,
    cheese_type_id: p.cheeseTypeId,
    milk_quantity: p.milkQuantity,
    pieces_quantity: p.piecesQuantity,
    weight_kg: p.weightKg,
    notes: p.notes || null,
  }));

  const dbOutflows = data.outflows.map(o => ({
    id: o.id,
    date: o.date,
    client_id: o.clientId,
    cheese_type_id: o.cheeseTypeId,
    pieces_quantity: o.piecesQuantity,
    weight_kg: o.weightKg,
    notes: o.notes || null,
  }));

  const dbAdjustments = data.adjustments.map(a => ({
    id: a.id,
    cheese_type_id: a.cheeseTypeId,
    pieces_quantity: a.piecesQuantity,
    weight_kg: a.weightKg,
    date: a.date,
    reason: a.reason,
  }));

  // Executa upserts em ordem de dependência (primeiro as de referência, depois as com chaves estrangeiras)
  if (dbCheeseTypes.length > 0) {
    const { error } = await supabase.from('cheese_types').upsert(dbCheeseTypes);
    if (error) throw error;
  }

  if (dbClients.length > 0) {
    const { error } = await supabase.from('clients').upsert(dbClients);
    if (error) throw error;
  }

  if (dbProductions.length > 0) {
    const { error } = await supabase.from('productions').upsert(dbProductions);
    if (error) throw error;
  }

  if (dbOutflows.length > 0) {
    const { error } = await supabase.from('outflows').upsert(dbOutflows);
    if (error) throw error;
  }

  if (dbAdjustments.length > 0) {
    const { error } = await supabase.from('adjustments').upsert(dbAdjustments);
    if (error) throw error;
  }
}

// Operações individuais em tempo real (opcional / fallback resiliente)

export async function saveCheeseTypeSupabase(t: CheeseType) {
  return supabase.from('cheese_types').upsert({
    id: t.id,
    name: t.name,
    min_stock: t.minStock,
    avg_weight: t.avgWeight,
  });
}

export async function deleteCheeseTypeSupabase(id: string) {
  return supabase.from('cheese_types').delete().eq('id', id);
}

export async function saveClientSupabase(c: Client) {
  return supabase.from('clients').upsert({
    id: c.id,
    name: c.name,
    phone: c.phone,
    city: c.city,
    notes: c.notes || null,
    created_at: toIsoString(c.createdAt),
  });
}

export async function deleteClientSupabase(id: string) {
  return supabase.from('clients').delete().eq('id', id);
}

export async function saveProductionSupabase(p: Production) {
  return supabase.from('productions').upsert({
    id: p.id,
    date: p.date,
    batch: p.batch,
    cheese_type_id: p.cheeseTypeId,
    milk_quantity: p.milkQuantity,
    pieces_quantity: p.piecesQuantity,
    weight_kg: p.weightKg,
    notes: p.notes || null,
  });
}

export async function deleteProductionSupabase(id: string) {
  return supabase.from('productions').delete().eq('id', id);
}

export async function saveOutflowSupabase(o: Outflow) {
  return supabase.from('outflows').upsert({
    id: o.id,
    date: o.date,
    client_id: o.clientId,
    cheese_type_id: o.cheeseTypeId,
    pieces_quantity: o.piecesQuantity,
    weight_kg: o.weightKg,
    notes: o.notes || null,
  });
}

export async function deleteOutflowSupabase(id: string) {
  return supabase.from('outflows').delete().eq('id', id);
}

export async function saveAdjustmentSupabase(a: any) {
  return supabase.from('adjustments').upsert({
    id: a.id,
    cheese_type_id: a.cheeseTypeId,
    pieces_quantity: a.piecesQuantity,
    weight_kg: a.weightKg,
    date: a.date,
    reason: a.reason,
  });
}
