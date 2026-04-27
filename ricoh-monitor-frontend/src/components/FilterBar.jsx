import { Search, Filter, AlertTriangle } from 'lucide-react';

export default function FilterBar({ filters, setFilters }) {
  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
      <div className="flex w-full md:w-auto flex-1 gap-4">
        {/* Search Input */}
        <div className="relative flex-1 md:max-w-xs">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Rechercher par IP ou modèle..."
            className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-xl leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>

        {/* Status Filter */}
        <div className="relative flex-shrink-0">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Filter className="h-4 w-4 text-slate-400" />
          </div>
          <select
            className="block w-full pl-10 pr-8 py-2 border border-slate-200 rounded-xl leading-5 bg-slate-50 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors appearance-none text-slate-700"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="all">Tous les états</option>
            <option value="idle">En ligne</option>
            <option value="printing">En impression</option>
            <option value="error">En erreur</option>
          </select>
        </div>

        {/* Toner Alert Filter */}
        <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-700 hover:text-slate-900 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 transition-colors">
          <input
            type="checkbox"
            className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
            checked={filters.tonerLow}
            onChange={(e) => setFilters({ ...filters, tonerLow: e.target.checked })}
          />
          <AlertTriangle className={`w-4 h-4 ${filters.tonerLow ? 'text-amber-500' : 'text-slate-400'}`} />
          Toner faible (&lt;20%)
        </label>
      </div>

      <div className="flex gap-2 w-full md:w-auto">
        <button className="flex-1 md:flex-none justify-center bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow-sm">
          Exporter PDF
        </button>
        <button className="flex-1 md:flex-none justify-center bg-white border border-slate-200 text-emerald-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-colors shadow-sm">
          Exporter Excel
        </button>
      </div>
    </div>
  );
}
