import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { Mercadoria, Venda, Devolucao } from '../../types';
import { Trash2, Edit2, Carrot, Coins, RotateCcw } from 'lucide-react';

const MercadoriasTab: React.FC = () => {
  const { mercadorias, vendas, devolucoes, addItem, updateItem, deleteItem } = useData();
  const [activeSubTab, setActiveSubTab] = useState<'cadastro' | 'vendas' | 'devolucoes'>('cadastro');
  
  // States for forms
  const [mercData, setMercData] = useState({ name: '', unit_type: 'kg', cost: '', sale: '' });
  const [editingMercId, setEditingMercId] = useState<string|null>(null);

  const [vendaData, setVendaData] = useState({ data: '', merc_id: '', qtd: '' });
  const [devolucaoData, setDevolucaoData] = useState({ data: '', merc_id: '', qtd: '', motivo: '', obs: '' });

  // Calculations for preview
  const profit = (parseFloat(mercData.sale) || 0) - (parseFloat(mercData.cost) || 0);
  const margin = (parseFloat(mercData.sale) || 0) > 0 ? (profit / parseFloat(mercData.sale)) * 100 : 0;

  const handleMercSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      product_name: mercData.name,
      unit_type: mercData.unit_type,
      cost_price: parseFloat(mercData.cost),
      sale_price: parseFloat(mercData.sale),
      profit,
      profit_margin: margin,
      register_date: new Date().toISOString()
    };
    if (editingMercId) {
      await updateItem({ id: editingMercId, type: 'mercadoria', ...data });
      setEditingMercId(null);
    } else {
      await addItem({ id: Date.now().toString(), type: 'mercadoria', created_at: new Date().toISOString(), ...data });
    }
    setMercData({ name: '', unit_type: 'kg', cost: '', sale: '' });
  };

  const handleVendaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const merc = mercadorias.find(m => m.id === vendaData.merc_id);
    if (!merc) return;
    const qtd = parseFloat(vendaData.qtd);
    await addItem({
      id: Date.now().toString(),
      type: 'venda',
      created_at: new Date().toISOString(),
      data_venda: vendaData.data,
      mercadoria_id: merc.id,
      mercadoria_nome: merc.product_name,
      quantidade: qtd,
      preco_unitario: merc.sale_price,
      total_venda: merc.sale_price * qtd,
      unit_type: merc.unit_type
    });
    setVendaData({ ...vendaData, qtd: '' }); // keep data and merc_id for quick entry
  };

  const handleDevolucaoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const merc = mercadorias.find(m => m.id === devolucaoData.merc_id);
    if (!merc) return;
    const qtd = parseFloat(devolucaoData.qtd);
    await addItem({
      id: Date.now().toString(),
      type: 'devolucao',
      created_at: new Date().toISOString(),
      data_devolucao: devolucaoData.data,
      mercadoria_id: merc.id,
      mercadoria_nome: merc.product_name,
      quantidade: qtd,
      motivo: devolucaoData.motivo,
      observacao: devolucaoData.obs,
      perda_financeira: merc.cost_price * qtd,
      unit_type: merc.unit_type
    });
    setDevolucaoData({ ...devolucaoData, qtd: '', obs: '', motivo: '' });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold text-green-700 mb-4 flex items-center gap-2">
        <Carrot /> Gestão de Mercadorias
      </h2>

      <div className="flex flex-wrap gap-2 mb-6 bg-gray-100 p-2 rounded-lg">
        <button 
          onClick={() => setActiveSubTab('cadastro')}
          className={`px-4 py-2 rounded transition-colors ${activeSubTab === 'cadastro' ? 'bg-white shadow text-green-700 font-medium' : 'hover:bg-green-500 hover:text-white'}`}
        >🥕 Cadastrar</button>
        <button 
          onClick={() => setActiveSubTab('vendas')}
          className={`px-4 py-2 rounded transition-colors ${activeSubTab === 'vendas' ? 'bg-white shadow text-green-700 font-medium' : 'hover:bg-green-500 hover:text-white'}`}
        >💰 Vendas</button>
        <button 
          onClick={() => setActiveSubTab('devolucoes')}
          className={`px-4 py-2 rounded transition-colors ${activeSubTab === 'devolucoes' ? 'bg-white shadow text-green-700 font-medium' : 'hover:bg-green-500 hover:text-white'}`}
        >🔄 Devoluções</button>
      </div>

      {/* CADASTRO SUB-TAB */}
      {activeSubTab === 'cadastro' && (
        <div>
          <form onSubmit={handleMercSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <input required placeholder="Nome" className="p-2 border rounded" value={mercData.name} onChange={e => setMercData({...mercData, name: e.target.value})} />
            <select required className="p-2 border rounded" value={mercData.unit_type} onChange={e => setMercData({...mercData, unit_type: e.target.value})}>
              <option value="kg">Por Kg</option>
              <option value="unidade">Por Unidade</option>
              <option value="duzia">Por Dúzia</option>
            </select>
            <input required type="number" step="0.01" placeholder="Custo (R$)" className="p-2 border rounded" value={mercData.cost} onChange={e => setMercData({...mercData, cost: e.target.value})} />
            <input required type="number" step="0.01" placeholder="Venda (R$)" className="p-2 border rounded" value={mercData.sale} onChange={e => setMercData({...mercData, sale: e.target.value})} />
            
            <div className={`p-2 rounded text-center font-bold ${profit >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              Lucro: R$ {profit.toFixed(2)}
            </div>
            <div className={`p-2 rounded text-center font-bold ${margin >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              Margem: {margin.toFixed(1)}%
            </div>

            <div className="lg:col-span-3">
              <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 w-full md:w-auto">
                {editingMercId ? 'Atualizar' : 'Salvar'}
              </button>
              {editingMercId && <button type="button" onClick={() => { setEditingMercId(null); setMercData({ name: '', unit_type: 'kg', cost: '', sale: '' }); }} className="ml-2 bg-gray-500 text-white px-6 py-2 rounded">Cancelar</button>}
            </div>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse border text-sm">
              <thead className="bg-green-50">
                <tr>
                  <th className="p-2 text-left">Nome</th>
                  <th className="p-2 text-center">Tipo</th>
                  <th className="p-2 text-center">Custo</th>
                  <th className="p-2 text-center">Venda</th>
                  <th className="p-2 text-center">Lucro</th>
                  <th className="p-2 text-center">Ações</th>
                </tr>
              </thead>
              <tbody>
                {mercadorias.map(m => (
                  <tr key={m.id} className="border-b hover:bg-gray-50">
                    <td className="p-2">{m.product_name}</td>
                    <td className="p-2 text-center">{m.unit_type}</td>
                    <td className="p-2 text-center">R$ {m.cost_price.toFixed(2)}</td>
                    <td className="p-2 text-center">R$ {m.sale_price.toFixed(2)}</td>
                    <td className="p-2 text-center font-bold text-green-600">R$ {m.profit.toFixed(2)}</td>
                    <td className="p-2 text-center">
                      <button onClick={() => { setEditingMercId(m.id); setMercData({ name: m.product_name, unit_type: m.unit_type as any, cost: m.cost_price.toString(), sale: m.sale_price.toString() }); }} className="text-blue-600 mr-2"><Edit2 size={16} /></button>
                      <button onClick={() => deleteItem(m.id)} className="text-red-600"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VENDAS SUB-TAB */}
      {activeSubTab === 'vendas' && (
        <div>
           <form onSubmit={handleVendaSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <input required type="date" className="p-2 border rounded" value={vendaData.data} onChange={e => setVendaData({...vendaData, data: e.target.value})} />
            <select required className="p-2 border rounded" value={vendaData.merc_id} onChange={e => setVendaData({...vendaData, merc_id: e.target.value})}>
              <option value="">Selecione Mercadoria</option>
              {mercadorias.map(m => <option key={m.id} value={m.id}>{m.product_name}</option>)}
            </select>
            <input required type="number" step="0.1" placeholder="Quantidade" className="p-2 border rounded" value={vendaData.qtd} onChange={e => setVendaData({...vendaData, qtd: e.target.value})} />
            <button type="submit" className="bg-green-600 text-white rounded hover:bg-green-700">Registrar Venda</button>
          </form>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border text-sm">
              <thead className="bg-green-50">
                <tr>
                  <th className="p-2 text-left">Data</th>
                  <th className="p-2 text-left">Produto</th>
                  <th className="p-2 text-center">Qtd</th>
                  <th className="p-2 text-center">Total</th>
                  <th className="p-2 text-center">Ações</th>
                </tr>
              </thead>
              <tbody>
                {vendas.sort((a,b) => new Date(b.data_venda).getTime() - new Date(a.data_venda).getTime()).map(v => (
                  <tr key={v.id} className="border-b hover:bg-gray-50">
                    <td className="p-2">{new Date(v.data_venda).toLocaleDateString()}</td>
                    <td className="p-2">{v.mercadoria_nome}</td>
                    <td className="p-2 text-center">{v.quantidade} {v.unit_type}</td>
                    <td className="p-2 text-center font-bold text-green-600">R$ {v.total_venda.toFixed(2)}</td>
                    <td className="p-2 text-center"><button onClick={() => deleteItem(v.id)} className="text-red-600"><Trash2 size={16} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DEVOLUCOES SUB-TAB */}
      {activeSubTab === 'devolucoes' && (
        <div>
           <form onSubmit={handleDevolucaoSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <input required type="date" className="p-2 border rounded" value={devolucaoData.data} onChange={e => setDevolucaoData({...devolucaoData, data: e.target.value})} />
            <select required className="p-2 border rounded" value={devolucaoData.merc_id} onChange={e => setDevolucaoData({...devolucaoData, merc_id: e.target.value})}>
              <option value="">Selecione Mercadoria</option>
              {mercadorias.map(m => <option key={m.id} value={m.id}>{m.product_name}</option>)}
            </select>
            <input required type="number" step="0.1" placeholder="Qtd" className="p-2 border rounded" value={devolucaoData.qtd} onChange={e => setDevolucaoData({...devolucaoData, qtd: e.target.value})} />
            <select required className="p-2 border rounded" value={devolucaoData.motivo} onChange={e => setDevolucaoData({...devolucaoData, motivo: e.target.value})}>
              <option value="">Motivo</option>
              <option value="Não vendeu">Não vendeu</option>
              <option value="Estragou">Estragou</option>
              <option value="Qualidade ruim">Qualidade ruim</option>
            </select>
            <input placeholder="Observação" className="p-2 border rounded md:col-span-1" value={devolucaoData.obs} onChange={e => setDevolucaoData({...devolucaoData, obs: e.target.value})} />
            <button type="submit" className="bg-red-600 text-white rounded hover:bg-red-700">Registrar Devolução</button>
          </form>
           <div className="overflow-x-auto">
            <table className="w-full border-collapse border text-sm">
              <thead className="bg-red-50">
                <tr>
                  <th className="p-2 text-left">Data</th>
                  <th className="p-2 text-left">Produto</th>
                  <th className="p-2 text-center">Qtd</th>
                  <th className="p-2 text-left">Motivo</th>
                  <th className="p-2 text-center">Perda</th>
                  <th className="p-2 text-center">Ações</th>
                </tr>
              </thead>
              <tbody>
                {devolucoes.sort((a,b) => new Date(b.data_devolucao).getTime() - new Date(a.data_devolucao).getTime()).map(d => (
                  <tr key={d.id} className="border-b hover:bg-gray-50">
                    <td className="p-2">{new Date(d.data_devolucao).toLocaleDateString()}</td>
                    <td className="p-2">{d.mercadoria_nome}</td>
                    <td className="p-2 text-center">{d.quantidade} {d.unit_type}</td>
                    <td className="p-2">{d.motivo}</td>
                    <td className="p-2 text-center font-bold text-red-600">R$ {d.perda_financeira.toFixed(2)}</td>
                    <td className="p-2 text-center"><button onClick={() => deleteItem(d.id)} className="text-red-600"><Trash2 size={16} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MercadoriasTab;
