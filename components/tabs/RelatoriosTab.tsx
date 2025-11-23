import React, { useRef, useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { FileText, Download, TrendingUp, TrendingDown, DollarSign, AlertCircle, Database, Upload, Save, Loader2 } from 'lucide-react';

const RelatoriosTab: React.FC = () => {
  const { data, vendas, devolucoes, custos, empregados, mercadorias, importData } = useData();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isRestoring, setIsRestoring] = useState(false);

  const handleExport = (type: string) => {
    if (!window.jspdf) {
      alert("Biblioteca PDF ainda carregando...");
      return;
    }

    const doc = new window.jspdf.jsPDF();
    doc.text(`Relatório AgroCusto: ${type.toUpperCase()}`, 10, 10);
    
    let y = 20;
    const filteredData = type === 'completo' ? data : data.filter(i => i.type.includes(type) || type.includes(i.type));

    filteredData.slice(0, 100).forEach((item: any) => {
      const text = `${item.type.toUpperCase()}: ${JSON.stringify(item).substring(0, 80)}...`;
      doc.text(text, 10, y);
      y += 7;
      if (y > 280) {
        doc.addPage();
        y = 10;
      }
    });

    doc.save(`relatorio_${type}.pdf`);
  };

  const handleBackup = () => {
    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `agrocusto_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleRestoreClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      if (confirm("ATENÇÃO: A restauração irá APAGAR todos os dados atuais e substituir pelo conteúdo do backup. Deseja continuar?")) {
        setIsRestoring(true);
        try {
          const success = await importData(content);
          if (success) {
            alert("Dados restaurados com sucesso!");
          } else {
            alert("Erro ao restaurar dados. Verifique se o arquivo é válido.");
          }
        } catch (error) {
          alert("Ocorreu um erro durante a restauração.");
        } finally {
          setIsRestoring(false);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      } else {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  // --- CÁLCULOS FINANCEIROS REAIS VS ESTIMADOS ---
  
  // 1. Receita Real (Vendas confirmadas)
  const receitaRealTotal = vendas.reduce((sum, v) => sum + v.total_venda, 0);

  // 2. Receita Estimada (Se vendesse todo o estoque de mercadorias cadastradas 1x)
  // const receitaEstimada = mercadorias.reduce((sum, m) => sum + m.sale_price, 0) * 30; 

  // 3. Custos Fixos (Operacionais + Empregados)
  const custoOperacionalTotal = custos.reduce((sum, c) => sum + c.value, 0);
  const custoEmpregadosTotal = empregados.reduce((sum, e) => {
    return sum + (e.payment_type === 'diario' ? e.daily_value * 30 : e.monthly_value);
  }, 0); // Projeção mensal
  
  // 4. Perdas por Devoluções (Real)
  const perdasDevolucoesTotal = devolucoes.reduce((sum, d) => sum + d.perda_financeira, 0);

  // 5. Gasto Total Mensal (Projeção + Perdas Reais)
  // const gastoTotalMensal = (custoOperacionalTotal * 30) + custoEmpregadosTotal + perdasDevolucoesTotal;

  // 6. Lucro Real / Saldo Comercial
  const saldoGeral = receitaRealTotal - perdasDevolucoesTotal; 

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold text-green-700 mb-6 flex items-center gap-2">
        <FileText /> Dashboard Financeiro & Relatórios
      </h2>

      {/* DASHBOARD CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        
        {/* Receita Real */}
        <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-200 shadow-sm">
          <div className="flex items-center gap-2 mb-2 text-emerald-800">
            <TrendingUp size={20} /> <span className="font-bold">Receita Real</span>
          </div>
          <div className="text-2xl font-bold text-emerald-600">
            R$ {receitaRealTotal.toFixed(2)}
          </div>
          <p className="text-xs text-emerald-600 mt-1">Baseado em {vendas.length} vendas</p>
        </div>

        {/* Perdas por Devolução */}
        <div className="bg-red-50 p-4 rounded-lg border border-red-200 shadow-sm">
          <div className="flex items-center gap-2 mb-2 text-red-800">
            <AlertCircle size={20} /> <span className="font-bold">Perdas (Devoluções)</span>
          </div>
          <div className="text-2xl font-bold text-red-600">
            R$ {perdasDevolucoesTotal.toFixed(2)}
          </div>
          <p className="text-xs text-red-600 mt-1">{devolucoes.length} ocorrências registradas</p>
        </div>

         {/* Gastos Fixos Est. */}
         <div className="bg-orange-50 p-4 rounded-lg border border-orange-200 shadow-sm">
          <div className="flex items-center gap-2 mb-2 text-orange-800">
            <TrendingDown size={20} /> <span className="font-bold">Gastos Fixos (Mês)</span>
          </div>
          <div className="text-2xl font-bold text-orange-600">
            R$ {(custoOperacionalTotal * 30 + custoEmpregadosTotal).toFixed(2)}
          </div>
          <p className="text-xs text-orange-600 mt-1">Operacional + Pessoal</p>
        </div>

        {/* Saldo Mercadorias */}
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 shadow-sm">
          <div className="flex items-center gap-2 mb-2 text-blue-800">
            <DollarSign size={20} /> <span className="font-bold">Saldo Comercial</span>
          </div>
          <div className={`text-2xl font-bold ${saldoGeral >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
            R$ {saldoGeral.toFixed(2)}
          </div>
          <p className="text-xs text-blue-600 mt-1">Vendas - Devoluções</p>
        </div>

      </div>
      
      {/* BANCO DE DADOS & BACKUP SECTION */}
      <div className="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Database className="text-gray-600" /> Banco de Dados & Backup
        </h3>
        <p className="text-sm text-gray-600 mb-6">
          Salve seus dados localmente para não perder informações importantes ou compartilhe com outros dispositivos.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            onClick={handleBackup} 
            className="flex items-center justify-center gap-3 bg-white border border-green-600 text-green-700 p-4 rounded-lg hover:bg-green-50 transition-all shadow-sm font-semibold"
          >
            <Save size={24} />
            <div className="text-left">
              <div className="font-bold">Fazer Backup (Salvar)</div>
              <div className="text-xs text-gray-500 font-normal">Baixar arquivo .json com todos os dados</div>
            </div>
          </button>

          <button 
            onClick={handleRestoreClick} 
            disabled={isRestoring}
            className="flex items-center justify-center gap-3 bg-white border border-blue-600 text-blue-700 p-4 rounded-lg hover:bg-blue-50 transition-all shadow-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isRestoring ? <Loader2 size={24} className="animate-spin" /> : <Upload size={24} />}
            <div className="text-left">
              <div className="font-bold">Restaurar Backup</div>
              <div className="text-xs text-gray-500 font-normal">Carregar arquivo .json (Substitui dados atuais)</div>
            </div>
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept=".json"
          />
        </div>
      </div>

      <h3 className="text-lg font-bold text-gray-700 mb-4">Exportar Relatórios PDF</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button onClick={() => handleExport('completo')} className="flex items-center justify-center gap-2 bg-gray-800 text-white p-4 rounded hover:bg-gray-900 transition-colors">
          <Download /> Relatório Completo
        </button>
        <button onClick={() => handleExport('custo')} className="flex items-center justify-center gap-2 bg-blue-600 text-white p-4 rounded hover:bg-blue-700 transition-colors">
          <Download /> Custos Operacionais
        </button>
        <button onClick={() => handleExport('mercadoria')} className="flex items-center justify-center gap-2 bg-green-600 text-white p-4 rounded hover:bg-green-700 transition-colors">
          <Download /> Mercadorias e Lucros
        </button>
        <button onClick={() => handleExport('venda')} className="flex items-center justify-center gap-2 bg-emerald-600 text-white p-4 rounded hover:bg-emerald-700 transition-colors">
          <Download /> Vendas Realizadas
        </button>
        <button onClick={() => handleExport('devolucao')} className="flex items-center justify-center gap-2 bg-red-600 text-white p-4 rounded hover:bg-red-700 transition-colors">
          <Download /> Perdas e Devoluções
        </button>
        <button onClick={() => handleExport('simulacao')} className="flex items-center justify-center gap-2 bg-purple-600 text-white p-4 rounded hover:bg-purple-700 transition-colors">
          <Download /> Histórico Simulações
        </button>
      </div>

      <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded">
        <h3 className="font-bold text-yellow-800 flex items-center gap-2"><AlertCircle size={16}/> Informação Importante</h3>
        <p className="text-sm text-yellow-700 mt-1">
          Os relatórios acima combinam dados cadastrais com registros reais de operação. 
          O "Saldo Comercial" considera apenas o fluxo de mercadorias (Vendas - Devoluções). 
          Para o lucro líquido real da empresa, subtraia também os Gastos Fixos.
        </p>
      </div>
    </div>
  );
};

export default RelatoriosTab;