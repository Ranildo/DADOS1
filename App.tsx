
import React, { useState, useEffect, useCallback } from 'react';
import { 
  FileSpreadsheet, 
  Upload, 
  BarChart3, 
  PieChart as PieIcon, 
  Filter, 
  Table as TableIcon,
  Trash2,
  AlertCircle,
  LayoutDashboard
} from 'lucide-react';
import { DataRow, ChartType, ColumnConfig } from './types';
import { parseFile, getNumericColumns, getStringColumns } from './services/dataParser';
import { ChartRenderer } from './components/ChartRenderer';
import { ThemeToggle } from './components/ThemeToggle';

const App: React.FC = () => {
  const [data, setData] = useState<DataRow[]>([]);
  const [isDark, setIsDark] = useState(false);
  const [activeTab, setActiveTab] = useState<'chart' | 'table'>('chart');
  const [chartType, setChartType] = useState<ChartType>('BAR');
  const [config, setConfig] = useState<ColumnConfig>({ xAxis: '', yAxis: '' });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize theme
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('bg-slate-900');
      document.body.classList.remove('bg-slate-50');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.add('bg-slate-50');
      document.body.classList.remove('bg-slate-900');
    }
  }, [isDark]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsLoading(true);

    try {
      const parsedData = await parseFile(file);
      if (parsedData.length === 0) {
        throw new Error("O arquivo parece estar vazio.");
      }
      setData(parsedData);
      
      const strings = getStringColumns(parsedData);
      const numbers = getNumericColumns(parsedData);
      
      setConfig({
        xAxis: strings[0] || Object.keys(parsedData[0])[0],
        yAxis: numbers[0] || Object.keys(parsedData[0])[1] || Object.keys(parsedData[0])[0]
      });
    } catch (err: any) {
      setError(err.message || "Erro inesperado ao carregar arquivo.");
    } finally {
      setIsLoading(false);
    }
  };

  const clearData = () => {
    setData([]);
    setConfig({ xAxis: '', yAxis: '' });
    setError(null);
  };

  return (
    <div className="min-h-screen pb-12 transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400">
              DataViz Pro
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle isDark={isDark} toggle={() => setIsDark(!isDark)} />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 mt-8">
        {data.length === 0 ? (
          // Empty State / Upload
          <div className="max-w-2xl mx-auto mt-12 text-center">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white mb-4">
                Transforme dados em insights
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-lg">
                Arraste seu arquivo Excel ou CSV para começar a gerar gráficos automáticos e interativos.
              </p>
            </div>

            <label className="relative group cursor-pointer block border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-3xl p-12 bg-white dark:bg-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all shadow-sm">
              <input type="file" className="hidden" accept=".csv, .xls, .xlsx" onChange={handleFileUpload} />
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Upload className="w-8 h-8" />
                </div>
                <span className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Selecionar Arquivo
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-500">
                  CSV, XLS ou XLSX (Máx. 50MB)
                </span>
              </div>
            </label>

            {error && (
              <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl flex items-start gap-3 text-red-600 dark:text-red-400 text-left">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}
            
            {isLoading && (
              <div className="mt-6 flex items-center justify-center gap-2 text-indigo-600 dark:text-indigo-400 font-medium">
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                Processando dados...
              </div>
            )}
          </div>
        ) : (
          // Dashboard State
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Sidebar Controls */}
            <aside className="lg:col-span-4 space-y-6 sticky top-24">
              <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    <Filter className="w-4 h-4" /> Configurações
                  </h3>
                  <button 
                    onClick={clearData}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Remover arquivo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Tipo de Gráfico</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => setChartType('BAR')}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${chartType === 'BAR' ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600' : 'border-slate-100 dark:border-slate-700 text-slate-400 hover:border-slate-200 dark:hover:border-slate-600'}`}
                      >
                        <BarChart3 className="w-5 h-5 mb-1" />
                        <span className="text-[10px] uppercase font-bold tracking-wider">Barras</span>
                      </button>
                      <button
                        onClick={() => setChartType('PIE')}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${chartType === 'PIE' ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600' : 'border-slate-100 dark:border-slate-700 text-slate-400 hover:border-slate-200 dark:hover:border-slate-600'}`}
                      >
                        <PieIcon className="w-5 h-5 mb-1" />
                        <span className="text-[10px] uppercase font-bold tracking-wider">Pizza</span>
                      </button>
                      <button
                        onClick={() => setChartType('FUNNEL')}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${chartType === 'FUNNEL' ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600' : 'border-slate-100 dark:border-slate-700 text-slate-400 hover:border-slate-200 dark:hover:border-slate-600'}`}
                      >
                        <div className="w-5 h-5 mb-1 flex items-center justify-center">
                           <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M3 3h18l-7 9v6l-4 3v-9L3 3z"/></svg>
                        </div>
                        <span className="text-[10px] uppercase font-bold tracking-wider">Funil</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Eixo X (Categorias)</label>
                    <select
                      value={config.xAxis}
                      onChange={(e) => setConfig({ ...config, xAxis: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none dark:text-slate-200"
                    >
                      {Object.keys(data[0] || {}).map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Eixo Y (Valores)</label>
                    <select
                      value={config.yAxis}
                      onChange={(e) => setConfig({ ...config, yAxis: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none dark:text-slate-200"
                    >
                      {getNumericColumns(data).map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-6 rounded-2xl text-white shadow-lg shadow-indigo-200 dark:shadow-none">
                <h4 className="font-bold mb-2 flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4" /> Dica Rápida
                </h4>
                <p className="text-sm text-indigo-100 opacity-90">
                  Para melhores resultados, use nomes de colunas claros na primeira linha da sua planilha e garanta que os valores sejam numéricos para o eixo Y.
                </p>
              </div>
            </aside>

            {/* Content Area */}
            <div className="lg:col-span-8 space-y-6">
              <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 w-fit">
                <button
                  onClick={() => setActiveTab('chart')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'chart' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
                >
                  <LayoutDashboard className="w-4 h-4" /> Visualização
                </button>
                <button
                  onClick={() => setActiveTab('table')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'table' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
                >
                  <TableIcon className="w-4 h-4" /> Tabela de Dados
                </button>
              </div>

              {activeTab === 'chart' ? (
                <ChartRenderer 
                  type={chartType} 
                  data={data} 
                  xAxis={config.xAxis} 
                  yAxis={config.yAxis} 
                />
              ) : (
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700">
                          {Object.keys(data[0] || {}).map(col => (
                            <th key={col} className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {data.slice(0, 50).map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                            {Object.values(row).map((val, i) => (
                              <td key={i} className="px-6 py-3 text-slate-600 dark:text-slate-400">
                                {typeof val === 'number' ? val.toLocaleString() : String(val)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {data.length > 50 && (
                    <div className="p-4 text-center bg-slate-50 dark:bg-slate-900 text-slate-400 text-xs italic">
                      Exibindo as primeiras 50 linhas de {data.length} total.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Mobile Sticky CTA */}
      {data.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 lg:hidden z-50">
          <label className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-full shadow-2xl shadow-indigo-400 active:scale-95 cursor-pointer">
            <Upload className="w-4 h-4" />
            <span className="font-bold">Novo Arquivo</span>
            <input type="file" className="hidden" accept=".csv, .xls, .xlsx" onChange={handleFileUpload} />
          </label>
        </div>
      )}
    </div>
  );
};

export default App;
