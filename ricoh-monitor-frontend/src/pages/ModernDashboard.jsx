import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Activity, 
  AlertTriangle, 
  RefreshCw,
  Download,
  Calendar,
  Filter,
  Printer,
  CheckCircle,
  FileText
} from 'lucide-react';
import ModernPrinterCard from '../components/ModernPrinterCard';
import ModernFilterBar from '../components/ModernFilterBar';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';

export default function ModernDashboard() {
  const [printers, setPrinters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('7j');
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    tonerLow: false,
    site: 'all'
  });

  // Chargement des données depuis l'API
  useEffect(() => {
    fetchPrinters();
  }, []);

  const fetchPrinters = async () => {
    try {
      setLoading(true);
      const response = await api.get('/printers');
      // Transformer les données de l'API pour correspondre au format attendu
      const formattedPrinters = response.data.map(printer => ({
        id: printer.id,
        name: printer.name,
        model: printer.model,
        ipAddress: printer.ipAddress,
        status: printer.status || 'unknown',
        bwCount: printer.blackPagesCount || printer.bwCount || 0,
        colorCount: printer.colorPagesCount || printer.colorCount || 0,
        tonerBlack: printer.tonerBlack || printer.tonerBlackLeft || 0,
        tonerCyan: printer.tonerCyan || 0,
        tonerMagenta: printer.tonerMagenta || 0,
        tonerYellow: printer.tonerYellow || 0,
        tonerBlackLeft: printer.tonerBlackLeft,
        tonerBlackRight: printer.tonerBlackRight,
        site: printer.site || 'Non défini',
        location: printer.location,
        lastUpdate: printer.lastSeen || printer.updatedAt,
        uptime: 99.0,
        serialNumber: printer.serialNumber,
        macAddress: printer.macAddress
      }));
      setPrinters(formattedPrinters);
      setLoading(false);
    } catch (error) {
      console.error('Erreur lors du chargement des imprimantes:', error);
      toast.error('Erreur lors du chargement des données');
      setPrinters([]);
      setLoading(false);
    }
  };

  const filteredPrinters = printers.filter(printer => {
    const matchesSearch = !filters.search || 
      printer.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      printer.ipAddress.includes(filters.search) ||
      printer.model.toLowerCase().includes(filters.search.toLowerCase()) ||
      printer.site.toLowerCase().includes(filters.search.toLowerCase());
    
    const matchesStatus = filters.status === 'all' || printer.status === filters.status;
    const matchesTonerLow = !filters.tonerLow || 
      (printer.tonerBlack < 30 || printer.tonerCyan < 30 || 
       printer.tonerMagenta < 30 || printer.tonerYellow < 30);
    const matchesSite = filters.site === 'all' || printer.site === filters.site;

    return matchesSearch && matchesStatus && matchesTonerLow && matchesSite;
  });

  const totalPrinters = printers.length;
  const availablePrinters = printers.filter(p => p.status !== 'error').length;
  const alertPrinters = printers.filter(p => (p.tonerBlack || 100) < 20 || (p.tonerCyan || 100) < 20 || (p.tonerMagenta || 100) < 20 || (p.tonerYellow || 100) < 20).length;
  const availabilityRate = totalPrinters > 0 ? Math.round((availablePrinters / totalPrinters) * 100) : 0;
  const totalPages = printers.reduce((sum, p) => sum + (p.bwCount || 0) + (p.colorCount || 0), 0);
  
  
  const handleRefresh = async () => {
    toast.loading('Actualisation des données...');
    await fetchPrinters();
    toast.success('Données actualisées avec succès');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Tableau de bord
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Vue d'ensemble de votre parc d'imprimantes
          </p>
        </div>
        
        <div className="flex items-center space-x-4 mt-4 sm:mt-0">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-gray-100"
          >
            <option value="24h">Dernières 24h</option>
            <option value="7j">7 derniers jours</option>
            <option value="30j">30 derniers jours</option>
            <option value="90j">90 derniers jours</option>
          </select>
          
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-lg transition-all duration-200 flex items-center"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Actualiser
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-2xl text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Printer className="w-6 h-6" />
            </div>
            <div className="flex items-center text-sm">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span>+12%</span>
            </div>
          </div>
          <p className="text-blue-100 text-sm font-medium mb-1">Total Imprimantes</p>
          <p className="text-3xl font-bold">{totalPrinters}</p>
          <div className="mt-3 flex items-center text-xs text-blue-100">
            <Calendar className="w-3 h-3 mr-1" />
            {selectedPeriod}
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 rounded-2xl text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div className="flex items-center text-sm">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span>+5%</span>
            </div>
          </div>
          <p className="text-emerald-100 text-sm font-medium mb-1">Disponibilité</p>
          <p className="text-3xl font-bold">{availabilityRate}%</p>
          <div className="mt-3 flex items-center text-xs text-emerald-100">
            <Users className="w-3 h-3 mr-1" />
            {availablePrinters} actives
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-6 rounded-2xl text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="flex items-center text-sm">
              <TrendingDown className="w-4 h-4 mr-1" />
              <span>-8%</span>
            </div>
          </div>
          <p className="text-amber-100 text-sm font-medium mb-1">Alertes Actives</p>
          <p className="text-3xl font-bold">{alertPrinters}</p>
          <div className="mt-3 flex items-center text-xs text-amber-100">
            <AlertTriangle className="w-3 h-3 mr-1" />
            {selectedPeriod}
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-2xl text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <FileText className="w-6 h-6" />
            </div>
            <div className="flex items-center text-sm">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span>+18%</span>
            </div>
          </div>
          <p className="text-purple-100 text-sm font-medium mb-1">Pages Imprimées</p>
          <p className="text-3xl font-bold">{totalPages.toLocaleString()}</p>
          <div className="mt-3 flex items-center text-xs text-purple-100">
            <Calendar className="w-3 h-3 mr-1" />
            {selectedPeriod}
          </div>
        </div>

              </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Répartition par statut</h3>
          <div className="h-64 flex items-center justify-center">
            <div className="text-center text-gray-500 dark:text-gray-400">
              <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <Activity className="w-8 h-8 text-gray-400 dark:text-gray-500" />
              </div>
              <p>Graphique en cours de développement</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Tendances d'utilisation</h3>
          <div className="h-64 flex items-center justify-center">
            <div className="text-center text-gray-500 dark:text-gray-400">
              <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-gray-400 dark:text-gray-500" />
              </div>
              <p>Graphique en cours de développement</p>
            </div>
          </div>
        </div>
      </div>

      <ModernFilterBar filters={filters} setFilters={setFilters} />

      {/* Printers Grid */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Équipements détectés
          </h2>
          <div className="flex items-center space-x-4 mt-4 sm:mt-0">
            <span className="text-sm bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 py-2 px-4 rounded-full font-medium">
              {filteredPrinters.length} résultat{filteredPrinters.length > 1 ? 's' : ''}
            </span>
            <button className="text-sm text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 font-medium flex items-center">
              <Download className="w-4 h-4 mr-1" />
              Exporter
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : filteredPrinters.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <Activity className="w-10 h-10 text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              Aucune imprimante trouvée
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Modifiez vos filtres ou assurez-vous que l'agent SNMP est en cours d'exécution.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredPrinters.map(printer => (
              <ModernPrinterCard key={printer.id} printer={printer} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
