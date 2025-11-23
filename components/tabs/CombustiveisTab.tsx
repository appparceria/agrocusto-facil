import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { Combustivel } from '../../types';
import { Trash2, Edit2, Fuel } from 'lucide-react';

const CombustiveisTab: React.FC = () => {
  const { combustiveis, addItem, updateItem, deleteItem } = useData();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ fuel_type: '', price_per_liter: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...formData,
      price_per_liter: parseFloat(formData.price_per_liter)
    };
    if (editingId) {
      await updateItem({ id: editingId, type: 'combustivel', ...data });
      setEditingId(null);
    } else {
      await addItem({ id: Date.now().toString(), type: 'combustivel', created_at: new Date().toISOString(), ...data });
    }
    setFormData({ fuel_type: '', price_per_liter: '' });
  };

  const handleEdit = (item: Combustivel) => {
    setEditingId(item.id);
    setFormData({ fuel_type: item.fuel_type, price_per_liter: item.price_per_liter.toString() });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold text-green-700 mb-4 flex items-center gap-2">
        <Fuel /> Cadastro de Combustíveis
      </h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
          <select required className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.fuel_type} onChange={e => setFormData({ ...formData, fuel_type: e.target.value })}>
            <option value="">Selecione</option>
            <option value="Gasolina">Gasolina</option>
            <option value="Álcool">Álcool</option>
            <option value="Diesel">Diesel</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Preço/Litro (R$)</label>
          <input required type="number" step="0.01" className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.price_per_liter} onChange={e => setFormData({ ...formData, price_per_liter: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition-colors">
            {editingId ? 'Atualizar' : 'Cadastrar'}
          </button>
          {editingId && (
             <button type="button" onClick={() => { setEditingId(null); setFormData({fuel_type: '', price_per_liter: ''})}} className="ml-2 bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600 transition-colors">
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
              <th className="p-3 border-b font-semibold text-green-800 text-center">Preço/Litro</th>
              <th className="p-3 border-b font-semibold text-green-800 text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {combustiveis.map(item => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="p-3 border-b">{item.fuel_type}</td>
                <td className="p-3 border-b text-center">R$ {item.price_per_liter.toFixed(2)}</td>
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

export default CombustiveisTab;
