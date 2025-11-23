import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { Empregado } from '../../types';
import { Trash2, Edit2, Users } from 'lucide-react';

const EmpregadosTab: React.FC = () => {
  const { empregados, addItem, updateItem, deleteItem } = useData();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ 
    name: '', 
    function: '', 
    payment_type: 'diario' as 'diario' | 'mensal', 
    daily_value: '', 
    monthly_value: '' 
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data: any = {
      name: formData.name,
      function: formData.function,
      payment_type: formData.payment_type,
      daily_value: formData.payment_type === 'diario' ? parseFloat(formData.daily_value) || 0 : 0,
      monthly_value: formData.payment_type === 'mensal' ? parseFloat(formData.monthly_value) || 0 : 0,
    };

    if (editingId) {
      await updateItem({ id: editingId, type: 'empregado', ...data });
      setEditingId(null);
    } else {
      await addItem({ id: Date.now().toString(), type: 'empregado', created_at: new Date().toISOString(), ...data });
    }
    setFormData({ name: '', function: '', payment_type: 'diario', daily_value: '', monthly_value: '' });
  };

  const handleEdit = (item: Empregado) => {
    setEditingId(item.id);
    setFormData({
      name: item.name,
      function: item.function,
      payment_type: item.payment_type,
      daily_value: item.daily_value?.toString() || '',
      monthly_value: item.monthly_value?.toString() || ''
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold text-green-700 mb-4 flex items-center gap-2">
        <Users /> Cadastro de Empregados
      </h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
          <input required type="text" className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Função</label>
          <input required type="text" className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.function} onChange={e => setFormData({ ...formData, function: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Pagamento</label>
          <select required className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.payment_type} onChange={e => setFormData({ ...formData, payment_type: e.target.value as 'diario' | 'mensal' })}>
            <option value="diario">Diário</option>
            <option value="mensal">Mensal</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Valor {formData.payment_type === 'diario' ? 'Diário' : 'Mensal'} (R$)
          </label>
          <input 
            required 
            type="number" 
            step="0.01" 
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.payment_type === 'diario' ? formData.daily_value : formData.monthly_value}
            onChange={e => {
              if (formData.payment_type === 'diario') setFormData({ ...formData, daily_value: e.target.value });
              else setFormData({ ...formData, monthly_value: e.target.value });
            }}
          />
        </div>
        <div className="lg:col-span-4">
          <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition-colors">
            {editingId ? 'Atualizar' : 'Cadastrar'}
          </button>
           {editingId && (
             <button type="button" onClick={() => { setEditingId(null); setFormData({name: '', function: '', payment_type: 'diario', daily_value: '', monthly_value: ''})}} className="ml-2 bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600 transition-colors">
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
              <th className="p-3 border-b font-semibold text-green-800">Função</th>
              <th className="p-3 border-b font-semibold text-green-800 text-center">Tipo</th>
              <th className="p-3 border-b font-semibold text-green-800 text-center">Valor</th>
              <th className="p-3 border-b font-semibold text-green-800 text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {empregados.map(item => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="p-3 border-b">{item.name}</td>
                <td className="p-3 border-b">{item.function}</td>
                <td className="p-3 border-b text-center capitalize">{item.payment_type}</td>
                <td className="p-3 border-b text-center">
                  R$ {(item.payment_type === 'diario' ? item.daily_value : item.monthly_value).toFixed(2)}
                </td>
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

export default EmpregadosTab;
