import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { Custo } from '../../types';
import { Trash2, Edit2, DollarSign } from 'lucide-react';

const CustosTab: React.FC = () => {
  const { custos, addItem, updateItem, deleteItem } = useData();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ cost_type: '', value: '', description: '' });

  const costTypes = ['Almoço', 'Combustível', 'Manutenção', 'Pneus', 'Óleo', 'Peças', 'Outros'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...formData,
      value: parseFloat(formData.value)
    };
    if (editingId) {
      await updateItem({ id: editingId, type: 'custo', ...data });
      setEditingId(null);
    } else {
      await addItem({ id: Date.now().toString(), type: 'custo', created_at: new Date().toISOString(), ...data });
    }
    setFormData({ cost_type: '', value: '', description: '' });
  };

  const handleEdit = (item: Custo) => {
    setEditingId(item.id);
    setFormData({ cost_type: item.cost_type, value: item.value.toString(), description: item.description });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold text-green-700 mb-4 flex items-center gap-2">
        <DollarSign /> Custos Operacionais
      </h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
          <select required className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.cost_type} onChange={e => setFormData({ ...formData, cost_type: e.target.value })}>
            <option value="">Selecione</option>
            {costTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Valor (R$)</label>
          <input required type="number" step="0.01" className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.value} onChange={e => setFormData({ ...formData, value: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
          <input type="text" className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
        </div>
        <div className="md:col-span-3">
          <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition-colors">
            {editingId ? 'Atualizar' : 'Cadastrar'}
          </button>
           {editingId && (
             <button type="button" onClick={() => { setEditingId(null); setFormData({cost_type: '', value: '', description: ''})}} className="ml-2 bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600 transition-colors">
             Cancelar
           </button>
          )}
        </div>
      </form>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-200">
          <thead>
            <tr className="bg-green-50 text-left">
              <th className="p-3 border-b font-semibold text-green-800">Tipo</th>
              <th className="p-3 border-b font-semibold text-green-800 text-center">Valor</th>
              <th className="p-3 border-b font-semibold text-green-800">Descrição</th>
              <th className="p-3 border-b font-semibold text-green-800 text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {custos.map(item => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="p-3 border-b">{item.cost_type}</td>
                <td className="p-3 border-b text-center">R$ {item.value.toFixed(2)}</td>
                <td className="p-3 border-b">{item.description}</td>
                <td className="p-3 border-b text-center">
                  <button onClick={() => handleEdit(item)} className="text-blue-600 hover:text-blue-800 mr-3"><Edit2 size={18} /></button>
                  <button onClick={() => deleteItem(item.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CustosTab;
