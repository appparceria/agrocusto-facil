
import React, { useState } from 'react';
import { DataProvider, useData } from './contexts/DataContext';
import ChatBot from './components/ChatBot';
import RocasTab from './components/tabs/RocasTab';
import CidadesTab from './components/tabs/CidadesTab';
import CombustiveisTab from './components/tabs/CombustiveisTab';
import EmpregadosTab from './components/tabs/EmpregadosTab';
import CustosTab from './components/tabs/CustosTab';
import CarrosTab from './components/tabs/CarrosTab';
import MercadoriasTab from './components/tabs/MercadoriasTab';
import SimuladorTab from './components/tabs/SimuladorTab';
import RelatoriosTab from './components/tabs/RelatoriosTab';
import { Sprout, Building2, Fuel, Users, DollarSign, Truck, Carrot, Calculator, FileText, Wifi, WifiOff, Server } from 'lucide-react';

const StatusBar: React.FC = () => {
    const { connectionType, isReady, data } = useData();

    if (!isReady) return <div className="fixed bottom-0 left-0 w-full bg-gray-800 text-white text-xs p-1 text-center">Iniciando...</div>;

    return (
        <div className={`fixed bottom-0 left-0 w-full text-xs p-1 px-4 flex justify-between items-center z-40 ${
            connectionType === 'server' ? 'bg-green-800 text-white' : 
            connectionType === 'platform' ? 'bg-blue-800 text-white' : 
            'bg-yellow-600 text-white'
        }`}>
            <div className="flex items-center gap-2">
                {connectionType === 'server' && <><Server size={12} /> <span>Conectado ao Servidor (Backend)</span></>}
                {connectionType === 'platform' && <><Wifi size={12} /> <span>Conectado à Plataforma</span></>}
                {connectionType === 'local' && <><WifiOff size={12} /> <span>Modo Offline (LocalStorage)</span></>}
            </div>
            <div>
                {data.length} registros
            </div>
        </div>
    );
};

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState('rocas');

  const tabs = [
    { id: 'rocas', label: 'Roças', icon: <Sprout size={18} />, component: <RocasTab /> },
    { id: 'cidades', label: 'Cidades', icon: <Building2 size={18} />, component: <CidadesTab /> },
    { id: 'combustiveis', label: 'Combustível', icon: <Fuel size={18} />, component: <CombustiveisTab /> },
    { id: 'empregados', label: 'Empregados', icon: <Users size={18} />, component: <EmpregadosTab /> },
    { id: 'custos', label: 'Custos', icon: <DollarSign size={18} />, component: <CustosTab /> },
    { id: 'carros', label: 'Carros', icon: <Truck size={18} />, component: <CarrosTab /> },
    { id: 'mercadorias', label: 'Mercadorias', icon: <Carrot size={18} />, component: <MercadoriasTab /> },
    { id: 'simulador', label: 'Simulador', icon: <Calculator size={18} />, component: <SimuladorTab /> },
    { id: 'relatorios', label: 'Relatórios', icon: <FileText size={18} />, component: <RelatoriosTab /> },
  ];

  return (
    <>
      <header className="bg-green-600 text-white p-4 shadow-lg sticky top-0 z-40">
        <div className="container mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">AgroCusto Fácil</h1>
            <p className="text-green-100 text-sm">Gestão de Custos Agrícolas</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 pb-24">
        {/* Navigation */}
        <nav className="mb-6 overflow-x-auto pb-2">
          <div className="flex gap-2 min-w-max">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-green-600 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-green-100'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </nav>

        {/* Active Tab Content */}
        <div className="fade-in mb-8">
          {tabs.find(t => t.id === activeTab)?.component}
        </div>
      </main>

      <ChatBot />
      <StatusBar />
    </>
  );
};

const App: React.FC = () => {
  return (
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
};

export default App;
