import { useState } from 'react';
import { Mail, Calendar, Clock, FileText, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axiosConfig';

export default function ReportPanel() {
  const [email, setEmail] = useState('');
  const [format, setFormat] = useState('pdf');
  const [frequency, setFrequency] = useState('weekly');
  const [loading, setLoading] = useState(false);

  const handleSchedule = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Veuillez entrer une adresse email');
      return;
    }

    setLoading(true);
    try {
      await api.post('/scheduler/create', {
        emailTo: email,
        format,
        frequency
      });
      toast.success('Rapport planifié avec succès !');
      setEmail('');
    } catch (error) {
      toast.error('Erreur lors de la planification du rapport');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (type) => {
    try {
      toast.loading(`Préparation du fichier ${type.toUpperCase()}...`, { id: 'download' });
      const response = await api.get(`/reports/${type}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `rapport_ricoh.${type === 'excel' ? 'xlsx' : 'pdf'}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success(`Fichier ${type.toUpperCase()} téléchargé !`, { id: 'download' });
    } catch (error) {
      console.error(error);
      toast.error(`Erreur lors du téléchargement du ${type.toUpperCase()}`, { id: 'download' });
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100 bg-slate-50/50">
        <h2 className="text-lg font-semibold text-slate-900 flex items-center">
          <FileText className="w-5 h-5 mr-2 text-indigo-500" />
          Rapports & Exports
        </h2>
        <p className="text-sm text-slate-500 mt-1">Générez des rapports instantanés ou planifiez des envois automatiques.</p>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Direct Download Section */}
          <div>
            <h3 className="text-sm font-medium text-slate-900 mb-4 flex items-center">
              <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs mr-2">1</span>
              Téléchargement immédiat
            </h3>
            <div className="space-y-3">
              <button 
                onClick={() => handleDownload('pdf')}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 hover:shadow-sm transition-all group"
              >
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center mr-3 group-hover:scale-110 transition-transform">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-slate-900">Rapport PDF</div>
                    <div className="text-xs text-slate-500">Document formaté prêt à imprimer</div>
                  </div>
                </div>
                <div className="text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">Télécharger</div>
              </button>

              <button 
                onClick={() => handleDownload('excel')}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 hover:shadow-sm transition-all group"
              >
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center mr-3 group-hover:scale-110 transition-transform">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-slate-900">Export Excel</div>
                    <div className="text-xs text-slate-500">Données brutes pour analyse</div>
                  </div>
                </div>
                <div className="text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity">Télécharger</div>
              </button>
            </div>
          </div>

          {/* Schedule Section */}
          <div>
            <h3 className="text-sm font-medium text-slate-900 mb-4 flex items-center">
              <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs mr-2">2</span>
              Planification automatique
            </h3>
            <form onSubmit={handleSchedule} className="space-y-4 bg-slate-50 p-5 rounded-xl border border-slate-100">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5 flex items-center">
                  <Mail className="w-3.5 h-3.5 mr-1" /> Destinataire
                </label>
                <input
                  type="email"
                  required
                  placeholder="admin@desktech.com"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5 flex items-center">
                    <FileText className="w-3.5 h-3.5 mr-1" /> Format
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                  >
                    <option value="pdf">PDF</option>
                    <option value="excel">Excel</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5 flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1" /> Fréquence
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                  >
                    <option value="daily">Quotidien</option>
                    <option value="weekly">Hebdomadaire</option>
                    <option value="monthly">Mensuel</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 flex items-center justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 transition-colors"
              >
                {loading ? (
                  <Clock className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 mr-2" />
                )}
                Planifier l'envoi
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
