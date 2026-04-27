import { Link } from 'react-router-dom';
import { FileText, ChevronRight, Droplet } from 'lucide-react';
import AlertBadge from './AlertBadge';

export default function PrinterCard({ printer }) {
  // Mock data if some fields are missing from backend
  const blackToner = printer.tonerBlack !== undefined ? printer.tonerBlack : 80;
  const cyanToner = printer.tonerCyan !== undefined ? printer.tonerCyan : 65;
  const bwCount = printer.bwCount !== undefined ? printer.bwCount : 12450;
  const colorCount = printer.colorCount !== undefined ? printer.colorCount : 3210;

  return (
    <div className="group bg-white rounded-2xl shadow-sm border border-slate-200 p-5 transition-all duration-300 hover:shadow-md hover:border-indigo-200 hover:-translate-y-1">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-semibold text-slate-900 text-lg group-hover:text-indigo-600 transition-colors">
            {printer.model || printer.name || 'Imprimante Ricoh'}
          </h3>
          <p className="text-sm text-slate-500 font-mono mt-0.5">{printer.ipAddress}</p>
        </div>
        <AlertBadge status={printer.status} tonerLevel={blackToner} />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-5">
        <div className="bg-slate-50 rounded-lg p-3">
          <div className="flex items-center text-xs text-slate-500 mb-1">
            <FileText className="w-3.5 h-3.5 mr-1" />
            Pages N&B
          </div>
          <div className="font-semibold text-slate-900">{bwCount.toLocaleString()}</div>
        </div>
        <div className="bg-slate-50 rounded-lg p-3">
          <div className="flex items-center text-xs text-slate-500 mb-1">
            <FileText className="w-3.5 h-3.5 mr-1 text-blue-500" />
            Pages Couleur
          </div>
          <div className="font-semibold text-slate-900">{colorCount.toLocaleString()}</div>
        </div>
      </div>

      <div className="mb-5 space-y-3">
        <div>
          <div className="flex justify-between text-xs font-medium mb-1.5">
            <span className="flex items-center text-slate-700">
              <Droplet className="w-3.5 h-3.5 mr-1 text-slate-800" /> Noir
            </span>
            <span className={blackToner < 20 ? 'text-rose-600' : 'text-slate-600'}>{blackToner}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-2 rounded-full transition-all duration-1000 ${blackToner < 20 ? 'bg-rose-500' : 'bg-slate-800'}`}
              style={{ width: `${blackToner}%` }}
            ></div>
          </div>
        </div>
        
        {/* Only show color toner if it has color count > 0 or it's a color printer */}
        {(colorCount > 0 || cyanToner !== undefined) && (
          <div>
            <div className="flex justify-between text-xs font-medium mb-1.5">
              <span className="flex items-center text-slate-700">
                <Droplet className="w-3.5 h-3.5 mr-1 text-cyan-500" /> Cyan
              </span>
              <span className={cyanToner < 20 ? 'text-rose-600' : 'text-slate-600'}>{cyanToner}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div 
                className={`h-2 rounded-full transition-all duration-1000 ${cyanToner < 20 ? 'bg-rose-500' : 'bg-cyan-500'}`}
                style={{ width: `${cyanToner}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>

      <Link 
        to={`/printers/${printer.id}`}
        className="flex items-center justify-center w-full py-2.5 px-4 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-colors group/btn"
      >
        Voir l'historique
        <ChevronRight className="w-4 h-4 ml-1.5 transition-transform group-hover/btn:translate-x-1" />
      </Link>
    </div>
  );
}
