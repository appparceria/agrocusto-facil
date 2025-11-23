export interface DataItem {
  id: string;
  type: string;
  created_at: string;
  [key: string]: any;
}

export interface Roca extends DataItem {
  type: 'roca';
  name: string;
  location: string;
}

export interface Cidade extends DataItem {
  type: 'cidade';
  city: string;
  district: string;
  distance: number;
}

export interface Combustivel extends DataItem {
  type: 'combustivel';
  fuel_type: string;
  price_per_liter: number;
}

export interface Empregado extends DataItem {
  type: 'empregado';
  name: string;
  function: string;
  payment_type: 'diario' | 'mensal';
  daily_value: number;
  monthly_value: number;
}

export interface Custo extends DataItem {
  type: 'custo';
  cost_type: string;
  value: number;
  description: string;
}

export interface Carro extends DataItem {
  type: 'carro';
  modelo: string;
  placa: string;
  ano: number;
  consumo: number;
}

export interface Mercadoria extends DataItem {
  type: 'mercadoria';
  product_name: string;
  unit_type: 'kg' | 'unidade' | 'duzia';
  register_date: string;
  cost_price: number;
  sale_price: number;
  profit: number;
  profit_margin: number;
}

export interface Venda extends DataItem {
  type: 'venda';
  data_venda: string;
  mercadoria_id: string;
  mercadoria_nome: string;
  quantidade: number;
  preco_unitario: number;
  total_venda: number;
  unit_type: string;
}

export interface Devolucao extends DataItem {
  type: 'devolucao';
  data_devolucao: string;
  mercadoria_id: string;
  mercadoria_nome: string;
  quantidade: number;
  motivo: string;
  observacao: string;
  perda_financeira: number;
  unit_type: string;
}

export interface Simulacao extends DataItem {
  type: 'simulacao';
  simulation_date: string;
  roca_name: string;
  destination: string;
  merchandise: string;
  quantity: number;
  total_cost: number;
  net_profit: number;
  profit_margin_sim: number;
  fuel_cost: number;
  operational_costs: number;
}

export interface DataSdk {
  init: (handler: { onDataChanged: (data: DataItem[]) => void }) => Promise<{ isOk: boolean; error?: string }>;
  create: (item: any) => Promise<{ isOk: boolean; error?: string }>;
  update: (item: any) => Promise<{ isOk: boolean; error?: string }>;
  delete: (item: any) => Promise<{ isOk: boolean; error?: string }>;
}

export interface ElementSdk {
  init: (config: any) => Promise<void>;
}

declare global {
  interface Window {
    dataSdk?: DataSdk;
    elementSdk?: ElementSdk;
    jspdf?: any;
  }
}
