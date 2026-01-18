import React, { useState, useEffect } from 'react';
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

  // Tema claro / escuro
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
        throw new Error('O arquivo está vazio.');
      }

      setData(parsedData);

      const stringCols = getStringColumns(parsedData);
      const numericCols = getNumericColumns(parsedData);

      setConfig({
        xAxis: stringCols[0] || Object.keys(parsedData[0])[0],
        yAxis: numericCols[0] || Object.keys(parsedData[0])[1]
      });

    } catch (err: any) {
      setError(err.message || 'Erro ao processar o arquivo.');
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

      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
              DataViz Pro
            </h1>
          </div>

          <ThemeToggle isDark={isDark} toggle={() => setIsDark(!isDark)} />
        </div>
      </header>

      {/* MAIN */}
      <main className="max-w-7xl mx-auto px-4 mt-8">

        {data.length === 0 ? (

          /* UPLOAD */
          <div className="max-w-2xl mx-auto mt-12 text-center">
            <h2 className="text-3xl font-bold mb-4 dark:text-white">
              Transforme dados em gráficos
            </h2>

            <label className="block border-2 border-dashed rounded-3xl p-12 cursor-pointer">
              <input
                type="file"
                className="hidden"
                accept=".csv,.xls,.xlsx"
                onChange={handleFileUpload}
              />
              <Upload className="mx-auto w-10 h-10 mb-2" />
              <p>Selecionar arquivo CSV ou Excel</p>
            </label>

            {isLoading && <p className="mt-4">Processando...</p>}

            {error && (
              <div className="mt-4 text-red-500 flex items-center justify-center gap-2">
                <AlertCircle className="w-5 h-5" />
                {error}
              </div>
            )}
          </div>

        ) : (

          /* DASHBOARD */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

            {/* CONTROLES */}
            <aside className="lg:col-span-4 space-y-6">
              <button
                onClick={clearData}
                className="flex items-center gap-2 text-red-500"
              >
                <Trash2 /> Remover dados
              </button>

              <select
                value={chartType}
                onChange={e => setChartType(e.target.value as ChartType)}
              >
                <option value="BAR">Barras</option>
                <option value="PIE">Pizza</option>
                <option value="FUNNEL">Funil</option>
              </select>

              <select
                value={config.xAxis}
                onChange={e => setConfig({ ...config, xAxis: e.target.value })}
              >
                {Object.keys(data[0]).map(col => (
                  <option key={col}>{col}</option>
                ))}
              </select>

              <select
                value={config.yAxis}
                onChange={e => setConfig({ ...config, yAxis: e.target.value })}
              >
                {getNumericColumns(data).map(col => (
                  <option key={col}>{col}</option>
                ))}
              </select>
            </aside>

            {/* VISUALIZAÇÃO */}
            <div className="lg:col-span-8">
              {activeTab === 'chart' ? (
                <ChartRenderer
                  type={chartType}
                  data={data}
                  xAxis={config.xAxis}
                  yAxis={config.yAxis}
                />
              ) : (
                <table>
                  <thead>
                    <tr>
                      {Object.keys(data[0]).map(col => (
                        <th key={col}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((row, i) => (
                      <tr key={i}>
                        {Object.values(row).map((val, j) => (
                          <td key={j}>{String(val)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

          </div>
        )}

      </main>
    </div>
  );
};

export default App;
  
