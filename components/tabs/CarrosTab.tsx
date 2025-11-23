import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { Carro } from '../../types';
import { Trash2, Edit2, Truck } from 'lucide-react';

const CarrosTab: React.FC = () => {
  const { carros, addItem, updateItem, deleteItem } = useData();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ modelo: '', placa: '', ano: '', consumo: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      modelo: formData.modelo,
      placa: formData.placa.toUpperCase(),
      ano: parseInt(formData.ano),
      consumo: parseFloat(formData.consumo)
    };
    
    if (editingId) {
      await updateItem({ id: editingId, type: 'carro', ...data });
      setEditingId(null);
    } else {
      await addItem({ id: Date.now().toString(), type: 'carro', created_at: new Date().toISOString(), ...data });
    }
    setFormData({ modelo: '', placa: '', ano: '', consumo: '' });
  };

  const handleEdit = (item: Carro) => {
    setEditingId(item.id);
    setFormData({ 
      modelo: item.modelo, 
      placa: item.placa, 
      ano: item.ano.toString(), 
      consumo: item.consumo.toString() 
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold text-green-700 mb-4 flex items-center gap-2">
        <Truck /> Cadastro de Veículos
      </h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Modelo</label>
          <input required type="text" className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.modelo} onChange={e => setFormData({ ...formData, modelo: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Placa</label>
          <input required type="text" className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.placa} onChange={e => setFormData({ ...formData, placa: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ano</label>
          <input required type="number" min="1980" className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.ano} onChange={e => setFormData({ ...formData, ano: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Consumo (km/l)</label>
          <input required type="number" step="0.1" className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.consumo} onChange={e => setFormData({ ...formData, consumo: e.target.value })} />
        </div>
        <div className="lg:col-span-4">
          <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition-colors">
            {editingId ? 'Atualizar' : 'Cadastrar'}
          </button>
           {editingId && (
             <button type="button" onClick={() => { setEditingId(null); setFormData({modelo: '', placa: '', ano: '', consumo: ''})}} className="ml-2 bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600 transition-colors">
             Cancelar
           </button>
          )}
        </div>
      </form>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-200">
          <thead>
            <tr className="bg-green-50 text-left">
              <th className="p-3 border-b font-semibold text-green-800">Modelo</th>
              <th className="p-3 border-b font-semibold text-green-800 text-center">Placa</th>
              <th className="p-3 border-b font-semibold text-green-800 text-center">Ano</th>
              <th className="p-3 border-b font-semibold text-green-800 text-center">Consumo</th>
              <th className="p-3 border-b font-semibold text-green-800 text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {carros.map(item => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="p-3 border-b">{item.modelo}</td>
                <td className="p-3 border-b text-center">{item.placa}</td>
                <td className="p-3 border-b text-center">{item.ano}</td>
                <td className="p-3 border-b text-center">{item.consumo} km/l</td>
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

export default CarrosTab;
