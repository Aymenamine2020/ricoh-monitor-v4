import { Search, Filter, X } from 'lucide-react';

export default function ModernFilterBar({ filters, setFilters }) {
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      status: 'all',
      tonerLow: false,
      site: 'all'
    });
  };

  const sites = ['Siège', 'Annexe', 'Production', 'Commercial'];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Search */}
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom, IP, modèle ou site..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 text-gray-900 placeholder-gray-500"
            />
          </div>
        </div>

        {/* Status Filter */}
        <div className="lg:w-48">
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent text-gray-900"
          >
            <option value="all">Tous statuts</option>
            <option value="printing">En cours</option>
            <option value="idle">Veille</option>
            <option value="error">Erreur</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>

        {/* Site Filter */}
        <div className="lg:w-48">
          <select
            value={filters.site}
            onChange={(e) => handleFilterChange('site', e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent text-gray-900"
          >
            <option value="all">Tous sites</option>
            {sites.map(site => (
              <option key={site} value={site}>{site}</option>
            ))}
          </select>
        </div>

        {/* Toner Alert Filter */}
        <div className="flex items-center">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={filters.tonerLow}
              onChange={(e) => handleFilterChange('tonerLow', e.target.checked)}
              className="w-4 h-4 text-blue-900 bg-gray-100 border-gray-300 rounded focus:ring-blue-900 focus:ring-2"
            />
            <span className="ml-2 text-sm font-medium text-gray-700">
              Alertes toner
            </span>
          </label>
        </div>

        {/* Clear Filters */}
        {(filters.search || filters.status !== 'all' || filters.tonerLow || filters.site !== 'all') && (
          <button
            onClick={clearFilters}
            className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors flex items-center"
          >
            <X className="w-4 h-4 mr-2" />
            Effacer
          </button>
        )}
      </div>
    </div>
  );
}
