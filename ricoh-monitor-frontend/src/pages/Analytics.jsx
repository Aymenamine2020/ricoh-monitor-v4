import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  PieChart, 
  Activity, 
  Calendar,
  Download,
  Filter,
  RefreshCw,
  Printer,
  FileText,
  Clock,
  Zap,
  Target
} from 'lucide-react';
// import api from '../api/axiosConfig.js';
import toast from 'react-hot-toast';

export default function Analytics() {
  const [selectedPeriod, setSelectedPeriod] = useState('30j');
  const [selectedMetric, setSelectedMetric] = useState('volumes');
  const [loading, setLoading] = useState(false);
  const [analyticsData, setAnalyticsData] = useState({
    totalPrints: 45678,
    printGrowth: 12.5,
    tonerConsumption: 89,
    costPerMonth: 2450,
    topPrinters: [
      { name: 'Compta', prints: 1234, percentage: 25 },
      { name: 'Direction', prints: 987, percentage: 20 },
      { name: 'Commercial', prints: 876, percentage: 18 },
      { name: 'RH', prints: 654, percentage: 13 },
      { name: 'Atelier', prints: 543, percentage: 11 }
    ],
    monthlyTrend: [
      { month: 'Jan', prints: 3200, cost: 180 },
      { month: 'Fév', prints: 3800, cost: 210 },
      { month: 'Mar', prints: 4100, cost: 230 },
      { month: 'Avr', prints: 3900, cost: 220 }
    ]
  });

  const handleRefresh = async () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success('Données analytiques actualisées');
    }, 1500);
  };

  const metrics = [
    { id: 'volumes', label: 'Volumes d\'impression', icon: FileText },
    { id: 'costs', label: 'Coûts', icon: Target },
    { id: 'usage', label: 'Utilisation', icon: Activity },
    { id: 'efficiency', label: 'Efficacité', icon: Zap }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Analytics
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Analyse approfondie des performances et tendances
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <select 
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="7j">7 jours</option>
            <option value="30j">30 jours</option>
            <option value="3mois">3 mois</option>
            <option value="1an">1 an</option>
          </select>
          
          <button 
            onClick={handleRefresh}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </button>
        </div>
      </div>

      {/* Metrics Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-2">
        <div className="flex space-x-1">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <button
                key={metric.id}
                onClick={() => setSelectedMetric(metric.id)}
                className={`
                  flex-1 flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                  ${selectedMetric === metric.id 
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }
                `}
              >
                <Icon className="w-4 h-4 mr-2" />
                {metric.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-2xl text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <FileText className="w-6 h-6" />
            </div>
            <div className="flex items-center text-sm">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span>+{analyticsData.printGrowth}%</span>
            </div>
          </div>
          <p className="text-blue-100 text-sm font-medium mb-1">Total Impressions</p>
          <p className="text-3xl font-bold">{analyticsData.totalPrints.toLocaleString()}</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 rounded-2xl text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Target className="w-6 h-6" />
            </div>
            <div className="flex items-center text-sm">
              <TrendingDown className="w-4 h-4 mr-1" />
              <span>-5%</span>
            </div>
          </div>
          <p className="text-emerald-100 text-sm font-medium mb-1">Coût Mensuel</p>
          <p className="text-3xl font-bold">€{analyticsData.costPerMonth.toLocaleString()}</p>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-6 rounded-2xl text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Zap className="w-6 h-6" />
            </div>
            <div className="flex items-center text-sm">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span>+8%</span>
            </div>
          </div>
          <p className="text-amber-100 text-sm font-medium mb-1">Consommation Toner</p>
          <p className="text-3xl font-bold">{analyticsData.tonerConsumption}%</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-2xl text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Activity className="w-6 h-6" />
            </div>
            <div className="flex items-center text-sm">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span>+15%</span>
            </div>
          </div>
          <p className="text-purple-100 text-sm font-medium mb-1">Efficacité</p>
          <p className="text-3xl font-bold">94.2%</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Tendance Mensuelle
            </h3>
            <button className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center">
              <Download className="w-4 h-4 mr-1" />
              Exporter
            </button>
          </div>
          
          <div className="h-64 flex items-center justify-center">
            <BarChart3 className="w-16 h-16 text-gray-300 dark:text-gray-600" />
            <span className="ml-4 text-gray-500 dark:text-gray-400">Graphique en cours de développement</span>
          </div>

          {/* Monthly Data */}
          <div className="grid grid-cols-4 gap-4 mt-6">
            {analyticsData.monthlyTrend.map((month, index) => (
              <div key={month.month} className="text-center">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{month.month}</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {month.prints.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">€{month.cost}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Top Printers */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Imprimantes les plus actives
            </h3>
            <button className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
              Voir tout
            </button>
          </div>

          <div className="space-y-4">
            {analyticsData.topPrinters.map((printer, index) => (
              <div key={printer.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm
                    ${index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' : ''}
                    ${index === 1 ? 'bg-gradient-to-br from-gray-400 to-gray-600' : ''}
                    ${index === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-800' : ''}
                    ${index >= 3 ? 'bg-gradient-to-br from-gray-300 to-gray-500' : ''}
                  `}>
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {printer.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {printer.prints.toLocaleString()} impressions
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                      style={{ width: `${printer.percentage * 2}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100 w-10 text-right">
                    {printer.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Analytics Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Analyse Détaillée
          </h3>
          <div className="flex items-center space-x-3">
            <button className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors flex items-center">
              <Filter className="w-4 h-4 mr-1" />
              Filtrer
            </button>
            <button className="px-3 py-1.5 text-sm bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center">
              <Download className="w-4 h-4 mr-1" />
              Exporter
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Imprimante</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Site</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Volume</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Coût</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Efficacité</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Tendance</th>
              </tr>
            </thead>
            <tbody>
              {analyticsData.topPrinters.map((printer, index) => (
                <tr key={printer.name} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2">
                      <Printer className="w-4 h-4 text-gray-400" />
                      <span className="font-medium text-gray-900 dark:text-gray-100">{printer.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">Siège</td>
                  <td className="py-3 px-4 font-medium text-gray-900 dark:text-gray-100">
                    {printer.prints.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">€{Math.floor(printer.prints * 0.05)}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                        <div 
                          className="h-1.5 rounded-full bg-emerald-500"
                          style={{ width: `${85 + index * 2}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {85 + index * 2}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center text-emerald-600">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      <span className="text-sm font-medium">+{5 + index * 2}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
