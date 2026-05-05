import { useState, useEffect } from 'react';
import { Printer, AlertTriangle, FileText, CheckCircle, Activity, Loader2 } from 'lucide-react';
import PrinterCard from '../components/PrinterCard';
import FilterBar from '../components/FilterBar';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const [printers, setPrinters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    tonerLow: false
  });

  useEffect(() => {
    fetchPrinters();
  }, []);

  const fetchPrinters = async () => {
    try {
      const response = await api.get('/printers');
      setPrinters(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch printers:', error);
      toast.error('Erreur lors du chargement des données');
      setLoading(false);
      setPrinters([]);
    }
  };

  // Stats calculation
  const totalPrinters = printers.length;
  const errorPrinters = printers.filter(p => p.status === 'error').length;
  const tonerAlerts = printers.filter(p => {
    const black = p.lastTonerBlack ?? p.tonerBlack;
    const cyan = p.lastTonerCyan ?? p.tonerCyan;
    return (black !== undefined && black < 20) || (cyan !== undefined && cyan < 20);
  }).length;
  const totalPages = printers.reduce((acc, p) => acc + (p.lastBwCount ?? p.blackPagesCount ?? p.bwCount ?? 0) + (p.lastColorCount ?? p.colorPagesCount ?? p.colorCount ?? 0), 0);

  // Filtering
  const filteredPrinters = printers.filter(p => {
    const matchesSearch = (p.name || '').toLowerCase().includes(filters.search.toLowerCase()) || 
                          (p.ipAddress || '').includes(filters.search) ||
                          (p.model || '').toLowerCase().includes(filters.search.toLowerCase());
    
    const matchesStatus = filters.status === 'all' || p.status === filters.status;
    
    const black = p.lastTonerBlack ?? p.tonerBlack;
    const cyan = p.lastTonerCyan ?? p.tonerCyan;
    const matchesToner = !filters.tonerLow || 
                         (black !== undefined && black < 20) || 
                         (cyan !== undefined && cyan < 20);

    return matchesSearch && matchesStatus && matchesToner;
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
        <p className="text-slate-500 font-medium">Chargement des données du parc...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Vue d'ensemble</h1>
          <p className="text-slate-500 mt-1">Gérez et supervisez l'état de votre parc d'imprimantes Ricoh.</p>
        </div>
        <div className="hidden sm:flex items-center px-3 py-1.5 bg-white border border-slate-200 rounded-lg shadow-sm">
          <Activity className="w-4 h-4 text-emerald-500 mr-2" />
          <span className="text-sm font-medium text-slate-700">Agent en ligne</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center mr-4">
            <Printer className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Imprimantes</p>
            <p className="text-2xl font-bold text-slate-900">{totalPrinters}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center">
          <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center mr-4">
            <AlertTriangle className="w-6 h-6 text-rose-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">En erreur</p>
            <p className="text-2xl font-bold text-slate-900">{errorPrinters}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center">
          <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center mr-4">
            <AlertTriangle className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Alertes Toner</p>
            <p className="text-2xl font-bold text-slate-900">{tonerAlerts}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center mr-4">
            <FileText className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Pages Imprimées</p>
            <p className="text-2xl font-bold text-slate-900">{totalPages.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <FilterBar filters={filters} setFilters={setFilters} />

      {/* Printers Grid */}
      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-lg font-semibold text-slate-900">Équipements détectés</h2>
        <span className="text-sm bg-slate-100 text-slate-600 py-1 px-2.5 rounded-full font-medium">
          {filteredPrinters.length} résultat{filteredPrinters.length > 1 ? 's' : ''}
        </span>
      </div>

      {filteredPrinters.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center shadow-sm">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Printer className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-900 mb-1">Aucune imprimante trouvée</h3>
          <p className="text-slate-500">Modifiez vos filtres ou assurez-vous que l'agent SNMP est en cours d'exécution.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredPrinters.map(printer => (
            <PrinterCard key={printer.id} printer={printer} />
          ))}
        </div>
      )}
    </div>
  );
}
