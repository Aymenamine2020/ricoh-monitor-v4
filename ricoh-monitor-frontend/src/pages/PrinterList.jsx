import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Printer, ChevronRight, Droplet, Search } from 'lucide-react';
import AlertBadge from '../components/AlertBadge';
import api from '../api/axiosConfig';

export default function PrinterList() {
  const [printers, setPrinters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPrinters();
  }, []);

  const fetchPrinters = async () => {
    try {
      const response = await api.get('/printers');
      setPrinters(response.data);
    } catch (error) {
      console.error('Failed to fetch printers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPrinters = printers.filter(p => 
    (p.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p.ipAddress || '').includes(searchTerm) ||
    (p.model || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-indigo-700">Liste des imprimantes</h1>
          <p className="text-slate-500 mt-1">Gérez l'ensemble de votre parc d'équipements.</p>
        </div>
        
        <div className="relative w-full sm:w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Rechercher..."
            className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-xl leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Équipement
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Réseau
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  État
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Compteurs
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Niveau Toner
                </th>
                <th scope="col" className="relative px-6 py-4">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-slate-500">
                    Chargement des données...
                  </td>
                </tr>
              ) : filteredPrinters.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-slate-500">
                    Aucune imprimante trouvée.
                  </td>
                </tr>
              ) : (
                filteredPrinters.map((printer) => (
                  <tr key={printer.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-slate-100 rounded-lg flex items-center justify-center">
                          <Printer className="h-5 w-5 text-slate-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-slate-900">{printer.name || printer.model}</div>
                          <div className="text-xs text-slate-500">{printer.model}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-slate-900 font-mono">{printer.ipAddress}</div>
                      <div className="text-xs text-slate-500 font-mono">{printer.macAddress || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <AlertBadge status={printer.status} tonerLevel={printer.lastTonerBlack ?? printer.tonerBlack ?? 0} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-slate-900 font-medium">{((printer.lastBwCount ?? printer.blackPagesCount ?? printer.bwCount ?? 0) + (printer.lastColorCount ?? printer.colorPagesCount ?? printer.colorCount ?? 0)).toLocaleString()} total</div>
                      <div className="text-xs text-slate-500">
                        {(printer.lastColorCount ?? printer.colorPagesCount ?? printer.colorCount ?? 0) > 0 ? `${printer.lastBwCount ?? printer.blackPagesCount ?? printer.bwCount ?? 0} NB / ${printer.lastColorCount ?? printer.colorPagesCount ?? printer.colorCount ?? 0} Coul.` : `${printer.lastBwCount ?? printer.blackPagesCount ?? printer.bwCount ?? 0} N&B`}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center w-full max-w-xs">
                        <Droplet className={`h-4 w-4 mr-2 ${((printer.lastTonerBlack ?? printer.tonerBlack) !== undefined && (printer.lastTonerBlack ?? printer.tonerBlack) < 20) ? 'text-rose-500' : 'text-slate-800'}`} />
                        <div className="w-24 bg-slate-200 rounded-full h-1.5 mr-2">
                          <div 
                            className={`h-1.5 rounded-full ${((printer.lastTonerBlack ?? printer.tonerBlack) !== undefined && (printer.lastTonerBlack ?? printer.tonerBlack) < 20) ? 'bg-rose-500' : 'bg-slate-800'}`}
                            style={{ width: `${printer.lastTonerBlack ?? printer.tonerBlack ?? 0}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-slate-600 font-medium">{printer.lastTonerBlack ?? printer.tonerBlack ?? 0}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link to={`/printers/${printer.id}`} className="inline-flex items-center text-indigo-600 hover:text-indigo-900 bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors group">
                        Détails
                        <ChevronRight className="ml-1 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination mock */}
        <div className="bg-white px-4 py-3 border-t border-slate-200 flex items-center justify-between sm:px-6">
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-slate-700">
                Affichage de <span className="font-medium">1</span> à <span className="font-medium">{filteredPrinters.length}</span> sur <span className="font-medium">{filteredPrinters.length}</span> résultats
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-slate-300 bg-white text-sm font-medium text-slate-500 hover:bg-slate-50" disabled>
                  Précédent
                </button>
                <button className="relative inline-flex items-center px-4 py-2 border border-slate-300 bg-indigo-50 text-sm font-medium text-indigo-600">
                  1
                </button>
                <button className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-slate-300 bg-white text-sm font-medium text-slate-500 hover:bg-slate-50" disabled>
                  Suivant
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
