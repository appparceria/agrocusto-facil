import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { Cidade } from '../../types';
import { Trash2, Edit2, Building2 } from 'lucide-react';

const CidadesTab: React.FC = () => {
  const { cidades, addItem, updateItem, deleteItem } = useData();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ city: '', district: '', distance: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...formData,
      distance: parseFloat(formData.distance)
    };
    
    if (editingId) {
      await updateItem({ id: editingId, type: 'cidade', ...data });
      setEditingId(null);
    } else {
      await addItem({
        id: Date.now().toString(),
        type: 'cidade',
        created_at: new Date().toISOString(),
        ...data
      });
    }
    setFormData({ city: '', district: '', distance: '' });
  };

  const handleEdit = (cidade: Cidade) => {
    setEditingId(cidade.id);
    setFormData({ city: cidade.city, district: cidade.district, distance: cidade.distance.toString() });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold text-green-700 mb-4 flex items-center gap-2">
        <Building2 /> Cadastro de Cidades
      </h2>
      
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nome da Cidade</label>
          <input required type="text" className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bairro/Região</label>
          <input required type="text" className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.district} onChange={e => setFormData({ ...formData, district: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Distância (km)</label>
          <input required type="number" step="0.1" className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.distance} onChange={e => setFormData({ ...formData, distance: e.target.value })} />
        </div>
        <div className="md:col-span-3">
          <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition-colors">
            {editingId ? 'Atualizar Cidade' : 'Cadastrar Cidade'}
          </button>
          {editingId && (
             <button type="button" onClick={() => { setEditingId(null); setFormData({city: '', district: '', distance: ''})}} className="ml-2 bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600 transition-colors">
             Cancelar
           </button>
          )}
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-200">
          <thead>
            <tr className="bg-green-50 text-left">
              <th className="p-3 border-b font-semibold text-green-800">Cidade</th>
              <th className="p-3 border-b font-semibold text-green-800">Região</th>
              <th className="p-3 border-b font-semibold text-green-800 text-center">Distância</th>
              <th className="p-3 border-b font-semibold text-green-800 text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {cidades.map(city => (
              <tr key={city.id} className="hover:bg-gray-50">
                <td className="p-3 border-b">{city.city}</td>
                <td className="p-3 border-b">{city.district}</td>
                <td className="p-3 border-b text-center">{city.distance} km</td>
                <td className="p-3 border-b text-center">
                  <button onClick={() => handleEdit(city)} className="text-blue-600 hover:text-blue-800 mr-3"><Edit2 size={18} /></button>
                  <button onClick={() => deleteItem(city.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CidadesTab;
