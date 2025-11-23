
import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { DataItem, Roca, Cidade, Combustivel, Empregado, Custo, Carro, Mercadoria, Venda, Devolucao, Simulacao } from '../types';

interface DataContextType {
  data: DataItem[];
  isReady: boolean;
  connectionType: 'local' | 'server' | 'platform';
  addItem: (item: any) => Promise<boolean>;
  updateItem: (item: any) => Promise<boolean>;
  deleteItem: (id: string) => Promise<boolean>;
  importData: (jsonString: string) => Promise<boolean>;
  rocas: Roca[];
  cidades: Cidade[];
  combustiveis: Combustivel[];
  empregados: Empregado[];
  custos: Custo[];
  carros: Carro[];
  mercadorias: Mercadoria[];
  vendas: Venda[];
  devolucoes: Devolucao[];
  simulacoes: Simulacao[];
  refreshData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// --- REMOTE SDK (Node.js Backend) ---
class RemoteSDK {
  private baseUrl = 'http://localhost:3001/api';
  private listeners: ((data: DataItem[]) => void)[] = [];

  async checkConnection() {
    try {
      const res = await fetch(`${this.baseUrl}/health`);
      return res.ok;
    } catch {
      return false;
    }
  }

  async init(handler: { onDataChanged: (data: DataItem[]) => void }) {
    this.listeners.push(handler.onDataChanged);
    await this.refresh();
    return { isOk: true };
  }

  async refresh() {
    try {
      const res = await fetch(`${this.baseUrl}/data`);
      if (res.ok) {
        const data = await res.json();
        this.notify(data);
      }
    } catch (e) {
      console.error("Failed to refresh data from server", e);
    }
  }

  private notify(data: DataItem[]) {
    this.listeners.forEach(l => l(data));
  }

  async create(item: any) {
    try {
      const res = await fetch(`${this.baseUrl}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      if (res.ok) {
        await this.refresh();
        return { isOk: true };
      }
      return { isOk: false, error: 'Server error' };
    } catch (e) {
      return { isOk: false, error: String(e) };
    }
  }

  async update(item: any) {
    try {
      const res = await fetch(`${this.baseUrl}/items/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      if (res.ok) {
        await this.refresh();
        return { isOk: true };
      }
      return { isOk: false, error: 'Server error' };
    } catch (e) {
      return { isOk: false, error: String(e) };
    }
  }

  async delete(item: any) {
    try {
      const res = await fetch(`${this.baseUrl}/items/${item.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await this.refresh();
        return { isOk: true };
      }
      return { isOk: false, error: 'Server error' };
    } catch (e) {
      return { isOk: false, error: String(e) };
    }
  }

  async bulkImport(items: any[]) {
    try {
        const res = await fetch(`${this.baseUrl}/import`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(items)
        });
        if (res.ok) {
            await this.refresh();
            return true;
        }
        return false;
    } catch {
        return false;
    }
  }
}

// --- LOCAL SDK (LocalStorage Fallback) ---
class LocalSDK {
  private listeners: ((data: DataItem[]) => void)[] = [];
  private STORAGE_KEY = 'agrocusto_db_v1';
  
  private getData(): DataItem[] {
    try {
      const item = localStorage.getItem(this.STORAGE_KEY);
      return item ? JSON.parse(item) : [];
    } catch {
      return [];
    }
  }

  private saveData(data: DataItem[]) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
      this.notify(data);
    } catch (e) {
      console.error("LocalStorage save failed (Quota exceeded?)", e);
      alert("Erro ao salvar localmente. Armazenamento cheio?");
    }
  }

  private notify(data: DataItem[]) {
    this.listeners.forEach(l => l(data));
  }

  async init(handler: { onDataChanged: (data: DataItem[]) => void }) {
    this.listeners.push(handler.onDataChanged);
    setTimeout(() => {
        handler.onDataChanged(this.getData());
    }, 100);
    return { isOk: true };
  }

  async create(item: any) {
    const data = this.getData();
    if (data.some((i: any) => i.id === item.id)) {
        // Force overwrite if ID exists in local mode to avoid conflicts during aggressive edits
        const index = data.findIndex((i: any) => i.id === item.id);
        data[index] = item;
    } else {
        data.push(item);
    }
    this.saveData(data);
    return { isOk: true };
  }

  async update(item: any) {
    const data = this.getData();
    const index = data.findIndex((i: any) => i.id === item.id);
    if (index !== -1) {
      data[index] = { ...data[index], ...item };
      this.saveData(data);
      return { isOk: true };
    }
    return { isOk: false, error: 'Not found' };
  }

  async delete(item: any) {
    const data = this.getData();
    const newData = data.filter((i: any) => i.id !== item.id);
    this.saveData(newData);
    return { isOk: true };
  }
}

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<DataItem[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [connectionType, setConnectionType] = useState<'local' | 'server' | 'platform'>('local');
  const sdkRef = useRef<any>(null);

  useEffect(() => {
    const initSdk = async () => {
      // 1. Try Platform SDK (if injected by parent environment)
      let attempts = 0;
      while (!window.dataSdk && attempts < 5) {
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
      }

      if (window.dataSdk) {
        console.log("Using Platform DataSDK");
        sdkRef.current = window.dataSdk;
        setConnectionType('platform');
      } else {
        // 2. Try Remote Backend
        const remote = new RemoteSDK();
        const isRemoteUp = await remote.checkConnection();
        
        if (isRemoteUp) {
            console.log("Connected to Backend Server");
            sdkRef.current = remote;
            setConnectionType('server');
        } else {
            console.warn("Backend not found. Using LocalStorage Fallback.");
            sdkRef.current = new LocalSDK();
            setConnectionType('local');
        }
      }
      
      await sdkRef.current.init({
        onDataChanged: (newData: DataItem[]) => {
          setData(newData);
        }
      });
      
      setIsReady(true);
      
      if (window.elementSdk) {
        await window.elementSdk.init({});
      }
    };

    initSdk();
  }, []);

  const addItem = async (item: any) => {
    if (!sdkRef.current) return false;
    const { __backendId, ...cleanItem } = item;
    const res = await sdkRef.current.create(cleanItem);
    return res.isOk;
  };

  const updateItem = async (item: any) => {
    if (!sdkRef.current) return false;
    const res = await sdkRef.current.update(item);
    return res.isOk;
  };

  const deleteItem = async (id: string) => {
    if (!sdkRef.current) return false;
    const item = data.find(i => i.id === id);
    if (!item) return false;
    const res = await sdkRef.current.delete(item);
    return res.isOk;
  };

  const importData = async (jsonString: string) => {
    if (!sdkRef.current) return false;
    try {
      const items = JSON.parse(jsonString);
      if (!Array.isArray(items)) throw new Error("Formato inválido.");

      // If Remote SDK supports bulk import optimization
      if (connectionType === 'server' && sdkRef.current instanceof RemoteSDK) {
          return await sdkRef.current.bulkImport(items);
      }

      // Fallback for other SDKs: Delete all then create all
      const currentItems = [...data];
      for (const item of currentItems) {
        await sdkRef.current.delete(item);
      }

      for (const item of items) {
        const { __backendId, ...cleanItem } = item;
        await sdkRef.current.create(cleanItem);
      }
      return true;
    } catch (error) {
      console.error("Falha na importação", error);
      return false;
    }
  };

  // Derived state helpers
  const rocas = data.filter(i => i.type === 'roca') as Roca[];
  const cidades = data.filter(i => i.type === 'cidade') as Cidade[];
  const combustiveis = data.filter(i => i.type === 'combustivel') as Combustivel[];
  const empregados = data.filter(i => i.type === 'empregado') as Empregado[];
  const custos = data.filter(i => i.type === 'custo') as Custo[];
  const carros = data.filter(i => i.type === 'carro') as Carro[];
  const mercadorias = data.filter(i => i.type === 'mercadoria') as Mercadoria[];
  const vendas = data.filter(i => i.type === 'venda') as Venda[];
  const devolucoes = data.filter(i => i.type === 'devolucao') as Devolucao[];
  const simulacoes = data.filter(i => i.type === 'simulacao') as Simulacao[];

  return (
    <DataContext.Provider value={{
      data,
      isReady,
      connectionType,
      addItem,
      updateItem,
      deleteItem,
      importData,
      rocas,
      cidades,
      combustiveis,
      empregados,
      custos,
      carros,
      mercadorias,
      vendas,
      devolucoes,
      simulacoes,
      refreshData: () => {} 
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within DataProvider");
  return context;
};
