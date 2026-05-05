import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Printer, Activity, Droplet, FileText, Calendar, Network, Info } from 'lucide-react';
import CounterChart from '../components/CounterChart';
import AlertBadge from '../components/AlertBadge';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';

export default function PrinterDetail() {
  const { id } = useParams();
  const [printer, setPrinter] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPrinterDetails();
  }, [id]);

  const fetchPrinterDetails = async () => {
    try {
      const pRes = await api.get(`/printers/${id}`);
      setPrinter(pRes.data);
      const hRes = await api.get(`/printers/${id}/history`);
      setHistory(hRes.data);
    } catch (error) {
      console.error(error);
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !printer) return <div className="p-10 text-center text-slate-500">Chargement...</div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/printers" className="p-2 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
            {printer.model || printer.name}
            <AlertBadge status={printer.status} tonerLevel={printer.lastTonerBlack} />
          </h1>
          <p className="text-slate-500 mt-1 flex items-center gap-2 text-sm">
            <Network className="w-4 h-4" /> {printer.ipAddress}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Info & Toner */}
        <div className="space-y-6">
          {/* System Info */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2 mb-4">
              <Info className="w-5 h-5 text-indigo-500" />
              Informations Système
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 text-sm">Modèle</span>
                <span className="font-medium text-slate-900 text-sm">{printer.model}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 text-sm">N° de Série</span>
                <span className="font-medium text-slate-900 text-sm">{printer.serialNumber || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 text-sm">Adresse IP</span>
                <span className="font-mono text-slate-900 text-sm">{printer.ipAddress}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 text-sm">Adresse MAC</span>
                <span className="font-mono text-slate-900 text-sm uppercase">{printer.macAddress || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500 text-sm">Dernière collecte</span>
                <span className="font-medium text-slate-900 text-sm">
                  {printer.updatedAt ? new Date(printer.updatedAt).toLocaleString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Consumables */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2 mb-5">
              <Droplet className="w-5 h-5 text-indigo-500" />
              Consommables
            </h3>
            
            <div className="space-y-5">
              {/* Black */}
              <div>
                <div className="flex justify-between text-sm font-medium mb-1.5">
                  <span className="flex items-center text-slate-700">
                    <div className="w-3 h-3 rounded-full bg-slate-800 mr-2"></div> Noir
                  </span>
                  <span className={(printer.lastTonerBlack || 100) < 20 ? 'text-rose-600' : 'text-slate-600'}>
                    {printer.lastTonerBlack || 100}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5">
                  <div className={`h-2.5 rounded-full ${(printer.lastTonerBlack || 100) < 20 ? 'bg-rose-500' : 'bg-slate-800'}`} style={{ width: `${printer.lastTonerBlack || 100}%` }}></div>
                </div>
              </div>

              {/* Cyan */}
              {(printer.lastTonerCyan !== undefined || (printer.lastColorCount || 0) > 0) && (
                <div>
                  <div className="flex justify-between text-sm font-medium mb-1.5">
                    <span className="flex items-center text-slate-700">
                      <div className="w-3 h-3 rounded-full bg-cyan-500 mr-2"></div> Cyan
                    </span>
                    <span className={(printer.lastTonerCyan || 100) < 20 ? 'text-rose-600' : 'text-slate-600'}>
                      {printer.lastTonerCyan || 100}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div className={`h-2.5 rounded-full ${(printer.lastTonerCyan || 100) < 20 ? 'bg-rose-500' : 'bg-cyan-500'}`} style={{ width: `${printer.lastTonerCyan || 100}%` }}></div>
                  </div>
                </div>
              )}

              {/* Magenta */}
              <div>
                <div className="flex justify-between text-sm font-medium mb-1.5">
                  <span className="flex items-center text-slate-700">
                    <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div> Magenta
                  </span>
                  <span className={(printer.lastTonerMagenta || 100) < 20 ? 'text-red-600' : 'text-slate-600'}>
                    {printer.lastTonerMagenta || 100}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-4">
                  <div 
                    style={{ 
                      backgroundColor: '#ef4444',
                      height: '16px',
                      borderRadius: '9999px',
                      width: `${printer.lastTonerMagenta || 100}%`
                    }}
                  ></div>
                </div>
              </div>

              {/* Yellow */}
              {(printer.lastTonerYellow !== undefined || (printer.lastColorCount || 0) > 0) && (
                <div>
                  <div className="flex justify-between text-sm font-medium mb-1.5">
                    <span className="flex items-center text-slate-700">
                      <div className="w-3 h-3 rounded-full bg-yellow-400 mr-2"></div> Jaune
                    </span>
                    <span className={(printer.lastTonerYellow || 100) < 20 ? 'text-rose-600' : 'text-slate-600'}>
                      {printer.lastTonerYellow || 100}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div className={`h-2.5 rounded-full ${(printer.lastTonerYellow || 100) < 20 ? 'bg-rose-500' : 'bg-yellow-400'}`} style={{ width: `${printer.lastTonerYellow || 100}%` }}></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Counters & Chart */}
        <div className="lg:col-span-2 space-y-6">
          {/* Counters Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="flex items-center text-sm font-medium text-slate-500 mb-2">
                <FileText className="w-4 h-4 mr-2" /> Total Pages
              </div>
              <div className="text-3xl font-bold text-slate-900">
                {((printer.lastBwCount || 0) + (printer.lastColorCount || 0)).toLocaleString()}
              </div>
            </div>
            
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm border-l-4 border-l-slate-800">
              <div className="flex items-center text-sm font-medium text-slate-500 mb-2">
                <FileText className="w-4 h-4 mr-2 text-slate-800" /> Pages N&B
              </div>
              <div className="text-3xl font-bold text-slate-900">
                {(printer.lastBwCount || 0).toLocaleString()}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm border-l-4 border-l-blue-500">
              <div className="flex items-center text-sm font-medium text-slate-500 mb-2">
                <FileText className="w-4 h-4 mr-2 text-blue-500" /> Pages Couleur
              </div>
              <div className="text-3xl font-bold text-slate-900">
                {(printer.lastColorCount || 0).toLocaleString()}
              </div>
            </div>
          </div>

          {/* History Chart */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Activity className="w-5 h-5 text-indigo-500" />
                Évolution des compteurs
              </h3>
              <div className="flex items-center text-sm text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                <Calendar className="w-4 h-4 mr-1.5" /> 30 derniers jours
              </div>
            </div>
            
            <CounterChart historyData={history} />
          </div>
        </div>
      </div>
    </div>
  );
}
