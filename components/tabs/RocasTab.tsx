import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { Roca } from '../../types';
import { Trash2, Edit2, MapPin, Sprout } from 'lucide-react';

const RocasTab: React.FC = () => {
  const { rocas, addItem, updateItem, deleteItem } = useData();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', location: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await updateItem({ id: editingId, type: 'roca', ...formData });
      setEditingId(null);
    } else {
      await addItem({
        id: Date.now().toString(),
        type: 'roca',
        created_at: new Date().toISOString(),
        ...formData
      });
    }
    setFormData({ name: '', location: '' });
  };

  const handleEdit = (roca: Roca) => {
    setEditingId(roca.id);
    setFormData({ name: roca.name, location: roca.location });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold text-green-700 mb-4 flex items-center gap-2">
        <Sprout /> Cadastro de Roças
      </h2>
      
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nome da Propriedade</label>
          <input
            required
            type="text"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Localização</label>
          <input
            required
            type="text"
            placeholder="Cidade, Bairro, Zona Rural"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.location}
            onChange={e => setFormData({ ...formData, location: e.target.value })}
          />
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition-colors w-full md:w-auto"
          >
            {editingId ? 'Atualizar Roça' : 'Cadastrar Roça'}
          </button>
          {editingId && (
             <button
             type="button"
             onClick={() => { setEditingId(null); setFormData({name: '', location: ''})}}
             className="ml-2 bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600 transition-colors w-full md:w-auto"
           >
             Cancelar
           </button>
          )}
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-200">
          <thead>
            <tr className="bg-green-50 text-left">
              <th className="p-3 border-b font-semibold text-green-800">Nome</th>
              <th className="p-3 border-b font-semibold text-green-800">Localização</th>
              <th className="p-3 border-b font-semibold text-green-800 text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {rocas.length === 0 && (
              <tr><td colSpan={3} className="p-4 text-center text-gray-500">Nenhuma roça cadastrada.</td></tr>
            )}
            {rocas.map(roca => (
              <tr key={roca.id} className="hover:bg-gray-50">
                <td className="p-3 border-b">{roca.name}</td>
                <td className="p-3 border-b flex items-center gap-1">
                   <MapPin size={16} className="text-gray-400" /> {roca.location}
                </td>
                <td className="p-3 border-b text-center">
                  <button onClick={() => handleEdit(roca)} className="text-blue-600 hover:text-blue-800 mr-3">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => deleteItem(roca.id)} className="text-red-600 hover:text-red-800">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RocasTab;
