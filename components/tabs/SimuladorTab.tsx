import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { Calculator, AlertTriangle } from 'lucide-react';

const SimuladorTab: React.FC = () => {
  const { rocas, cidades, combustiveis, mercadorias, empregados, custos, devolucoes, addItem } = useData();
  
  const [selectedRoca, setSelectedRoca] = useState('');
  const [selectedCidade, setSelectedCidade] = useState('');
  const [selectedCombustivel, setSelectedCombustivel] = useState('');
  const [consumo, setConsumo] = useState('');
  
  const [selectedMercs, setSelectedMercs] = useState<Record<string, number>>({});
  const [selectedEmps, setSelectedEmps] = useState<Record<string, boolean>>({});
  const [selectedCustos, setSelectedCustos] = useState<Record<string, boolean>>({});
  
  const [result, setResult] = useState<any>(null);

  const handleMercChange = (id: string, qty: number) => {
    setSelectedMercs(prev => ({ ...prev, [id]: qty }));
  };

  const calculate = () => {
    const cidade = cidades.find(c => c.id === selectedCidade);
    const combustivel = combustiveis.find(c => c.id === selectedCombustivel);
    const roca = rocas.find(r => r.id === selectedRoca);
    
    if (!cidade || !combustivel || !roca) return;

    // 1. Custo Viagem
    const distTotal = cidade.distance * 2;
    const litros = distTotal / (parseFloat(consumo) || 1);
    const custoComb = litros * combustivel.price_per_liter;

    // 2. Custo Empregados
    const custoEmps = empregados.reduce((acc, emp) => {
      if (selectedEmps[emp.id]) {
        return acc + (emp.payment_type === 'diario' ? emp.daily_value : emp.monthly_value / 30);
      }
      return acc;
    }, 0);

    // 3. Custos Operacionais
    const custoOps = custos.reduce((acc, c) => selectedCustos[c.id] ? acc + c.value : acc, 0);

    // 4. Mercadorias + Devoluções
    let totalCustoMerc = 0;
    let totalReceitaMerc = 0;
    let totalPerdasDevolucoes = 0;
    let totalKg = 0;
    const mercsDesc: string[] = [];
    const breakdownMercs: any[] = [];

    mercadorias.forEach(m => {
      const qty = selectedMercs[m.id] || 0;
      if (qty > 0) {
        // Custo e Receita da mercadoria atual
        const custoAtual = m.cost_price * qty;
        const receitaAtual = m.sale_price * qty;
        
        totalCustoMerc += custoAtual;
        totalReceitaMerc += receitaAtual;
        
        // Histórico de Devoluções para esta mercadoria
        const histDevolucoes = devolucoes.filter(d => d.mercadoria_id === m.id);
        const perdaHistorica = histDevolucoes.reduce((acc, d) => acc + d.perda_financeira, 0);
        const qtdDevolvidaHistorica = histDevolucoes.reduce((acc, d) => acc + d.quantidade, 0);
        
        totalPerdasDevolucoes += perdaHistorica;

        let weight = qty; // assume kg
        if(m.unit_type === 'unidade') weight = qty * 0.2;
        if(m.unit_type === 'duzia') weight = qty * 2.4;
        totalKg += weight;
        
        mercsDesc.push(`${m.product_name} (${qty})`);
        
        breakdownMercs.push({
          name: m.product_name,
          receita: receitaAtual,
          custo: custoAtual,
          perdaDevolucao: perdaHistorica,
          qtdDevolvida: qtdDevolvidaHistorica,
          lucroBruto: receitaAtual - custoAtual,
          lucroLiquido: receitaAtual - custoAtual - perdaHistorica
        });
      }
    });

    // Custo Total inclui as perdas históricas para amortizar prejuízo
    const totalCusto = custoComb + custoEmps + custoOps + totalCustoMerc + totalPerdasDevolucoes;
    const lucro = totalReceitaMerc - totalCusto;
    const margem = totalReceitaMerc > 0 ? (lucro / totalReceitaMerc) * 100 : 0;

    const simData = {
      roca_name: roca.name,
      destination: `${cidade.city}`,
      merchandise: mercsDesc.join(', '),
      quantity: totalKg,
      total_cost: totalCusto,
      net_profit: lucro,
      profit_margin_sim: margem,
      fuel_cost: custoComb,
      operational_costs: custoEmps + custoOps,
      losses_returns: totalPerdasDevolucoes, // New field tracking returns
      breakdown: breakdownMercs,
      simulation_date: new Date().toISOString()
    };

    setResult(simData);
    addItem({ ...simData, id: Date.now().toString(), type: 'simulacao', created_at: new Date().toISOString() });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold text-green-700 mb-4 flex items-center gap-2">
        <Calculator /> Simulador de Transporte
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <select className="p-2 border rounded" value={selectedRoca} onChange={e=>setSelectedRoca(e.target.value)}>
          <option value="">Selecione Roça</option>
          {rocas.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <select className="p-2 border rounded" value={selectedCidade} onChange={e=>setSelectedCidade(e.target.value)}>
          <option value="">Selecione Cidade</option>
          {cidades.map(c => <option key={c.id} value={c.id}>{c.city} ({c.distance}km)</option>)}
        </select>
        <select className="p-2 border rounded" value={selectedCombustivel} onChange={e=>setSelectedCombustivel(e.target.value)}>
          <option value="">Selecione Combustível</option>
          {combustiveis.map(c => <option key={c.id} value={c.id}>{c.fuel_type} (R$ {c.price_per_liter})</option>)}
        </select>
        <input type="number" placeholder="Consumo (km/l)" className="p-2 border rounded" value={consumo} onChange={e=>setConsumo(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="border p-3 rounded bg-gray-50">
          <h3 className="font-bold text-sm mb-2">Mercadorias (Qtd para levar)</h3>
          <div className="max-h-40 overflow-y-auto">
            {mercadorias.map(m => (
              <div key={m.id} className="mb-2 text-sm">
                <div className="flex justify-between items-center mb-1">
                  <span>{m.product_name}</span>
                  <input 
                    type="number" 
                    placeholder="Qtd" 
                    className="w-16 p-1 text-right border rounded"
                    value={selectedMercs[m.id] || ''}
                    onChange={(e) => handleMercChange(m.id, parseFloat(e.target.value))}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="border p-3 rounded bg-gray-50">
          <h3 className="font-bold text-sm mb-2">Empregados do Dia</h3>
          <div className="max-h-40 overflow-y-auto">
            {empregados.map(e => (
               <label key={e.id} className="flex items-center gap-2 mb-1 text-sm cursor-pointer">
                 <input 
                   type="checkbox"
                   checked={!!selectedEmps[e.id]}
                   onChange={() => setSelectedEmps(prev => ({...prev, [e.id]: !prev[e.id]}))}
                 />
                 {e.name}
               </label>
            ))}
          </div>
        </div>
        <div className="border p-3 rounded bg-gray-50">
          <h3 className="font-bold text-sm mb-2">Custos do Dia</h3>
          <div className="max-h-40 overflow-y-auto">
             {custos.map(c => (
               <label key={c.id} className="flex items-center gap-2 mb-1 text-sm cursor-pointer">
                 <input 
                   type="checkbox"
                   checked={!!selectedCustos[c.id]}
                   onChange={() => setSelectedCustos(prev => ({...prev, [c.id]: !prev[c.id]}))}
                 />
                 {c.cost_type} (R$ {c.value})
               </label>
            ))}
          </div>
        </div>
      </div>

      <button onClick={calculate} className="w-full bg-blue-600 text-white p-3 rounded font-bold hover:bg-blue-700">Calcular Simulação</button>

      {result && (
        <div className="mt-6 border-t pt-4">
           <h3 className="text-lg font-bold text-green-700 mb-4">Resultado da Simulação</h3>
           
           <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
             <div className="bg-blue-50 p-4 rounded text-center">
               <div className="text-sm text-blue-800">Custo Total</div>
               <div className="text-xl font-bold text-blue-900">R$ {result.total_cost.toFixed(2)}</div>
               <div className="text-xs text-blue-600 mt-1">(Inclui Perdas)</div>
             </div>
             <div className={`p-4 rounded text-center ${result.net_profit >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
               <div className={`text-sm ${result.net_profit >= 0 ? 'text-green-800' : 'text-red-800'}`}>Lucro Líquido Real</div>
               <div className={`text-xl font-bold ${result.net_profit >= 0 ? 'text-green-900' : 'text-red-900'}`}>R$ {result.net_profit.toFixed(2)}</div>
             </div>
             <div className="bg-gray-50 p-4 rounded text-center">
               <div className="text-sm text-gray-800">Margem Real</div>
               <div className="text-xl font-bold text-gray-900">{result.profit_margin_sim.toFixed(1)}%</div>
             </div>
             <div className="bg-yellow-50 p-4 rounded text-center">
               <div className="text-sm text-yellow-800">Carga Estimada</div>
               <div className="text-xl font-bold text-yellow-900">{result.quantity.toFixed(1)} kg</div>
             </div>
           </div>

           {result.losses_returns > 0 && (
             <div className="mb-6 bg-red-50 border border-red-200 rounded p-4">
               <h4 className="font-bold text-red-800 flex items-center gap-2 mb-2">
                 <AlertTriangle size={18} /> Atenção: Perdas por Devoluções
               </h4>
               <p className="text-sm text-red-700 mb-2">
                 O custo total inclui <b>R$ {result.losses_returns.toFixed(2)}</b> referente a prejuízos históricos das mercadorias selecionadas.
               </p>
             </div>
           )}

           <div className="space-y-3">
             <h4 className="font-bold text-gray-700">Detalhamento por Mercadoria</h4>
             {result.breakdown.map((item: any, idx: number) => (
               <div key={idx} className={`p-3 rounded border-l-4 shadow-sm bg-white ${item.lucroLiquido >= 0 ? 'border-green-500' : 'border-red-500'}`}>
                 <div className="flex justify-between font-bold">
                   <span>{item.name}</span>
                   <span className={item.lucroLiquido >= 0 ? 'text-green-600' : 'text-red-600'}>
                     Lucro Real: R$ {item.lucroLiquido.toFixed(2)}
                   </span>
                 </div>
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm mt-2 text-gray-600">
                   <div>Receita: R$ {item.receita.toFixed(2)}</div>
                   <div>Custo Produto: R$ {item.custo.toFixed(2)}</div>
                   <div className={`${item.perdaDevolucao > 0 ? 'text-red-600 font-medium' : ''}`}>
                     Perda Histórica: R$ {item.perdaDevolucao.toFixed(2)}
                   </div>
                   <div>Qtd Devolvida: {item.qtdDevolvida}</div>
                 </div>
               </div>
             ))}
           </div>
        </div>
      )}
    </div>
  );
};

export default SimuladorTab;