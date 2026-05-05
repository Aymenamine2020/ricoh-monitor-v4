import { useState } from 'react';
import {
  Printer,
  AlertTriangle,
  CheckCircle,
  Clock,
  MoreVertical,
  Activity,
  Wifi,
  WifiOff,
  Settings,
  Eye,
  Download,
  RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function ModernPrinterCard({ printer }) {
  const [showMenu, setShowMenu] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const getStatusColor = (status) => {
    switch (status) {
      case 'printing': return 'text-green-600 bg-green-100';
      case 'idle': return 'text-blue-900 bg-blue-100';
      case 'offline': return 'text-gray-600 bg-gray-200';
      case 'error': return 'text-red-600 bg-red-100';
      case 'maintenance': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'printing': return <Activity className="w-4 h-4" />;
      case 'idle': return <Clock className="w-4 h-4" />;
      case 'offline': return <WifiOff className="w-4 h-4" />;
      case 'error': return <AlertTriangle className="w-4 h-4" />;
      case 'maintenance': return <Settings className="w-4 h-4" />;
      default: return <Printer className="w-4 h-4" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'printing': return 'En cours';
      case 'idle': return 'Veille';
      case 'offline': return 'Hors ligne';
      case 'error': return 'Erreur';
      case 'maintenance': return 'Maintenance';
      default: return 'Inconnu';
    }
  };

  const getTonerColor = (level) => {
    if (level >= 70) return 'bg-green-600';
    if (level >= 40) return 'bg-orange-600';
    if (level >= 20) return 'bg-orange-500';
    return 'bg-red-600';
  };

  const getTonerWidth = (level) => {
    return `${Math.max(level, 5)}%`;
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setShowMenu(false);
    // Simulate refresh
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success('Données actualisées');
    }, 2000);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="group relative bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
      {/* Gradient Border */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-blue-800 to-red-600 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

      {/* Card Content */}
      <div className="relative bg-white rounded-xl">
        {/* Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                {printer.name}
              </h3>
              <p className="text-sm text-gray-500">
                {printer.model}
              </p>
            </div>

            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {/* Dropdown Menu */}
              {showMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center">
                    <Eye className="w-4 h-4 mr-2" />
                    Voir détails
                  </button>
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center">
                    <Download className="w-4 h-4 mr-2" />
                    Exporter rapport
                  </button>
                  <button
                    onClick={handleRefresh}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                  >
                    <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                    Actualiser
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Status Badge */}
          <div className="flex items-center">
            <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${getStatusColor(printer.status)}`}>
              {getStatusIcon(printer.status)}
              <span className="ml-2">{getStatusText(printer.status)}</span>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* IP Address */}
          <div className="flex items-center justify-between">
            <div className="flex items-center text-sm text-gray-600">
              <Wifi className="w-4 h-4 mr-2" />
              {printer.ipAddress}
            </div>
            <div className="text-xs text-gray-500">
              {printer.site}
            </div>
          </div>

          {/* Counters */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">N&B</p>
              <p className="text-lg font-semibold text-gray-900">
                {printer.blackPagesCount?.toLocaleString() || 0}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Couleur</p>
              <p className="text-lg font-semibold text-gray-900">
                {printer.colorPagesCount?.toLocaleString() || 0}
              </p>
            </div>
          </div>

          {/* Toner Levels - Affichage adaptatif selon le type d'imprimante */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-gray-700">Niveaux de toner</p>

            {/* DUAL_BLACK: Imprimante N&B uniquement avec 2 toners noirs */}
            {(printer.tonerBlackLeft !== undefined && printer.tonerBlackLeft !== null) || 
             (printer.tonerBlackRight !== undefined && printer.tonerBlackRight !== null) ? (
              <>
                {/* Toner Noir Principal */}
                {printer.tonerBlack !== undefined && printer.tonerBlack !== null && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-600 font-medium">Noir</span>
                      <span className="font-medium text-gray-900">{printer.tonerBlack}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${getTonerColor(printer.tonerBlack)}`}
                        style={{ width: getTonerWidth(printer.tonerBlack) }}
                      ></div>
                    </div>
                  </div>
                )}
                
                {/* Toner Noir Gauche */}
                {printer.tonerBlackLeft !== undefined && printer.tonerBlackLeft !== null && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-600">Noir Gauche</span>
                      <span className="font-medium text-gray-900">{printer.tonerBlackLeft}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${getTonerColor(printer.tonerBlackLeft)}`}
                        style={{ width: getTonerWidth(printer.tonerBlackLeft) }}
                      ></div>
                    </div>
                  </div>
                )}
                
                {/* Toner Noir Droite */}
                {printer.tonerBlackRight !== undefined && printer.tonerBlackRight !== null && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-600">Noir Droite</span>
                      <span className="font-medium text-gray-900">{printer.tonerBlackRight}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${getTonerColor(printer.tonerBlackRight)}`}
                        style={{ width: getTonerWidth(printer.tonerBlackRight) }}
                      ></div>
                    </div>
                  </div>
                )}
                {/* Pas de toners couleur pour DUAL_BLACK */}
              </>
            ) : (
              <>
                {/* COULEUR: Imprimante avec tous les toners */}
                
                {/* Toner Noir */}
                {printer.tonerBlack !== undefined && printer.tonerBlack !== null && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-600 font-medium">Noir</span>
                      <span className="font-medium text-gray-900">{printer.tonerBlack}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${getTonerColor(printer.tonerBlack)}`}
                        style={{ width: getTonerWidth(printer.tonerBlack) }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Toners Couleur - affichés même si 0% */}
                {printer.tonerCyan !== undefined && printer.tonerCyan !== null && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-600">Cyan</span>
                      <span className="font-medium text-gray-900">{printer.tonerCyan}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all duration-300 bg-cyan-500"
                        style={{ width: getTonerWidth(printer.tonerCyan) }}
                      ></div>
                    </div>
                  </div>
                )}

                {printer.tonerMagenta !== undefined && printer.tonerMagenta !== null && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-600">Magenta</span>
                      <span className="font-medium text-gray-900">{printer.tonerMagenta}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all duration-300 bg-pink-500"
                        style={{ width: getTonerWidth(printer.tonerMagenta) }}
                      ></div>
                    </div>
                  </div>
                )}

                {printer.tonerYellow !== undefined && printer.tonerYellow !== null && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-600">Jaune</span>
                      <span className="font-medium text-gray-900">{printer.tonerYellow}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all duration-300 bg-yellow-500"
                        style={{ width: getTonerWidth(printer.tonerYellow) }}
                      ></div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center">
                <Clock className="w-3 h-3 mr-1" />
                {formatDate(printer.lastUpdate)}
              </div>
              {printer.uptime && (
                <div className="flex items-center">
                  <Activity className="w-3 h-3 mr-1" />
                  {printer.uptime}% uptime
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
