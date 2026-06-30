import { CheeseType, Production, Client, Outflow } from '../types';

export const INITIAL_CHEESE_TYPES: CheeseType[] = [
  { id: '1', name: 'Queijo Minas Frescal', minStock: 15, avgWeight: 0.5 },
  { id: '2', name: 'Queijo Coalho', minStock: 20, avgWeight: 0.8 },
  { id: '3', name: 'Queijo Meia Cura', minStock: 10, avgWeight: 1.0 },
  { id: '4', name: 'Queijo Cobocó Artesanal', minStock: 8, avgWeight: 0.7 },
  { id: '5', name: 'Queijo Provolone Defumado', minStock: 5, avgWeight: 1.2 }
];

export const INITIAL_CLIENTS: Client[] = [
  {
    id: 'c1',
    name: 'Mercado do Silva',
    phone: '11987654321',
    city: 'São Roque - SP',
    notes: 'Entrega semanal às terças-feiras.',
    createdAt: '2026-06-01'
  },
  {
    id: 'c2',
    name: 'Padaria Pão de Ouro',
    phone: '11912345678',
    city: 'Ibiúna - SP',
    notes: 'Prefere queijos Minas Frescal bem frescos de 500g.',
    createdAt: '2026-06-05'
  },
  {
    id: 'c3',
    name: 'Restaurante Sabores da Terra',
    phone: '15998761234',
    city: 'Sorocaba - SP',
    notes: 'Compra grandes lotes de Queijo Coalho para grelhar.',
    createdAt: '2026-06-10'
  },
  {
    id: 'c4',
    name: 'Empório Delícias da Roça',
    phone: '35988887777',
    city: 'Passa Quatro - MG',
    notes: 'Foco em queijos de maturação mais longa (Meia Cura).',
    createdAt: '2026-06-15'
  },
  {
    id: 'c5',
    name: 'Distribuidora Queijo Bom',
    phone: '11955554444',
    city: 'São Paulo - SP',
    notes: 'Cliente de atacado, retira no local.',
    createdAt: '2026-06-20'
  }
];

// Pegando datas recentes relativas a 29 de Junho de 2026
export const INITIAL_PRODUCTIONS: Production[] = [
  {
    id: 'p1',
    date: '2026-06-24',
    batch: 'L260624-A',
    cheeseTypeId: '1', // Minas Frescal
    milkQuantity: 120, // 120L de leite
    piecesQuantity: 24, // 24 peças
    weightKg: 12.0, // 500g cada peça
    notes: 'Leite da ordenha da manhã de excelente qualidade.'
  },
  {
    id: 'p2',
    date: '2026-06-24',
    batch: 'L260624-B',
    cheeseTypeId: '3', // Meia Cura
    milkQuantity: 180,
    piecesQuantity: 20,
    weightKg: 20.0, // 1kg cada peça
    notes: 'Lote enviado para a câmara de maturação.'
  },
  {
    id: 'p3',
    date: '2026-06-25',
    batch: 'L260625-A',
    cheeseTypeId: '2', // Coalho
    milkQuantity: 150,
    piecesQuantity: 18,
    weightKg: 14.4, // 800g cada peça
    notes: 'Acidez do leite perfeita (16ºD).'
  },
  {
    id: 'p4',
    date: '2026-06-26',
    batch: 'L260626-A',
    cheeseTypeId: '1', // Minas Frescal
    milkQuantity: 100,
    piecesQuantity: 20,
    weightKg: 10.0,
    notes: 'Lote extra sob demanda.'
  },
  {
    id: 'p5',
    date: '2026-06-27',
    batch: 'L260627-A',
    cheeseTypeId: '4', // Cobocó
    milkQuantity: 80,
    piecesQuantity: 12,
    weightKg: 8.4, // 700g cada peça
    notes: 'Receita tradicional mineira.'
  },
  {
    id: 'p6',
    date: '2026-06-28',
    batch: 'L260628-A',
    cheeseTypeId: '2', // Coalho
    milkQuantity: 200,
    piecesQuantity: 25,
    weightKg: 20.0,
    notes: 'Uso de fermento importado.'
  },
  {
    id: 'p7',
    date: '2026-06-29', // Hoje
    batch: 'L260629-A',
    cheeseTypeId: '5', // Provolone
    milkQuantity: 120,
    piecesQuantity: 10,
    weightKg: 12.0,
    notes: 'Defumação iniciada com lenha de macieira.'
  },
  {
    id: 'p8',
    date: '2026-06-29', // Hoje
    batch: 'L260629-B',
    cheeseTypeId: '1', // Minas Frescal
    milkQuantity: 150,
    piecesQuantity: 30,
    weightKg: 15.0,
    notes: 'Lote produzido pela tarde.'
  }
];

export const INITIAL_OUTFLOWS: Outflow[] = [
  {
    id: 'o1',
    date: '2026-06-25',
    clientId: 'c1', // Mercado do Silva
    cheeseTypeId: '1', // Minas Frescal
    piecesQuantity: 10,
    weightKg: 5.0,
    notes: 'Entrega regular da semana.'
  },
  {
    id: 'o2',
    date: '2026-06-26',
    clientId: 'c2', // Padaria Pão de Ouro
    cheeseTypeId: '1', // Minas Frescal
    piecesQuantity: 8,
    weightKg: 4.0,
    notes: 'Pedido urgente por telefone.'
  },
  {
    id: 'o3',
    date: '2026-06-27',
    clientId: 'c3', // Restaurante Sabores da Terra
    cheeseTypeId: '2', // Coalho
    piecesQuantity: 12,
    weightKg: 9.6,
    notes: 'Abastecimento para o final de semana.'
  },
  {
    id: 'o4',
    date: '2026-06-28',
    clientId: 'c4', // Empório Delícias da Roça
    cheeseTypeId: '3', // Meia Cura
    piecesQuantity: 12,
    weightKg: 12.0,
    notes: 'Lote de meia cura retirado da câmara.'
  },
  {
    id: 'o5',
    date: '2026-06-29', // Hoje
    clientId: 'c5', // Distribuidora Queijo Bom
    cheeseTypeId: '1', // Minas Frescal
    piecesQuantity: 15,
    weightKg: 7.5,
    notes: 'Retirado diretamente pelo motorista.'
  }
];
