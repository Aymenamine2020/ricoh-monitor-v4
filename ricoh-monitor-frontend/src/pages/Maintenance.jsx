import { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Wrench, 
  Plus,
  Filter,
  Search,
  Download,
  Edit,
  Trash2,
  Eye,
  Users,
  PenTool,
  Zap,
  FileText
} from 'lucide-react';
// import api from '../api/axiosConfig.js';
import toast from 'react-hot-toast';

export default function Maintenance() {
  const [maintenanceTasks, setMaintenanceTasks] = useState([
    {
      id: 1,
      title: 'Remplacement toner noir - Imprimante Compta',
      printer: 'Compta',
      type: 'toner',
      priority: 'high',
      status: 'pending',
      scheduledDate: '2024-04-25',
      assignedTo: 'Technique A',
      estimatedTime: '30 min',
      description: 'Le toner noir est à 15%, remplacement nécessaire'
    },
    {
      id: 2,
      title: 'Maintenance préventive - Ricoh MP C3004',
      printer: 'Direction',
      type: 'preventive',
      priority: 'medium',
      status: 'scheduled',
      scheduledDate: '2024-04-28',
      assignedTo: 'Technique B',
      estimatedTime: '2 heures',
      description: 'Maintenance trimestrielle planifiée'
    },
    {
      id: 3,
      title: 'Résolution erreur papier - Imprimante RH',
      printer: 'RH',
      type: 'repair',
      priority: 'high',
      status: 'in_progress',
      scheduledDate: '2024-04-23',
      assignedTo: 'Technique C',
      estimatedTime: '45 min',
      description: 'Bourrage papier fréquent, diagnostic nécessaire'
    },
    {
      id: 4,
      title: 'Nettoyage têtes impression - Atelier',
      printer: 'Atelier',
      type: 'cleaning',
      priority: 'low',
      status: 'completed',
      scheduledDate: '2024-04-20',
      assignedTo: 'Technique A',
      estimatedTime: '1 heure',
      description: 'Nettoyage des têtes pour améliorer la qualité d\'impression'
    }
  ]);

  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    priority: 'all',
    type: 'all',
    technician: 'all'
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const technicians = ['Technique A', 'Technique B', 'Technique C', 'Technique D'];
  const taskTypes = ['toner', 'preventive', 'repair', 'cleaning', 'upgrade'];

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-amber-500 bg-amber-100 dark:bg-amber-900/30';
      case 'scheduled': return 'text-blue-500 bg-blue-100 dark:bg-blue-900/30';
      case 'in_progress': return 'text-purple-500 bg-purple-100 dark:bg-purple-900/30';
      case 'completed': return 'text-emerald-500 bg-emerald-100 dark:bg-emerald-900/30';
      case 'cancelled': return 'text-red-500 bg-red-100 dark:bg-red-900/30';
      default: return 'text-gray-500 bg-gray-100 dark:bg-gray-900/30';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-500 bg-red-100 dark:bg-red-900/30';
      case 'medium': return 'text-amber-500 bg-amber-100 dark:bg-amber-900/30';
      case 'low': return 'text-emerald-500 bg-emerald-100 dark:bg-emerald-900/30';
      default: return 'text-gray-500 bg-gray-100 dark:bg-gray-900/30';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'toner': return <Zap className="w-4 h-4" />;
      case 'preventive': return <Calendar className="w-4 h-4" />;
      case 'repair': return <Wrench className="w-4 h-4" />;
      case 'cleaning': return <PenTool className="w-4 h-4" />;
      case 'upgrade': return <AlertTriangle className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'scheduled': return 'Planifié';
      case 'in_progress': return 'En cours';
      case 'completed': return 'Terminé';
      case 'cancelled': return 'Annulé';
      default: return 'Inconnu';
    }
  };

  const getPriorityText = (priority) => {
    switch (priority) {
      case 'high': return 'Haute';
      case 'medium': return 'Moyenne';
      case 'low': return 'Basse';
      default: return 'Normale';
    }
  };

  const getTypeText = (type) => {
    switch (type) {
      case 'toner': return 'Toner';
      case 'preventive': return 'Préventive';
      case 'repair': return 'Réparation';
      case 'cleaning': return 'Nettoyage';
      case 'upgrade': return 'Mise à jour';
      default: return 'Autre';
    }
  };

  const filteredTasks = maintenanceTasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(filters.search.toLowerCase()) ||
                         task.printer.toLowerCase().includes(filters.search.toLowerCase()) ||
                         task.description.toLowerCase().includes(filters.search.toLowerCase());
    
    const matchesStatus = filters.status === 'all' || task.status === filters.status;
    const matchesPriority = filters.priority === 'all' || task.priority === filters.priority;
    const matchesType = filters.type === 'all' || task.type === filters.type;
    const matchesTechnician = filters.technician === 'all' || task.assignedTo === filters.technician;

    return matchesSearch && matchesStatus && matchesPriority && matchesType && matchesTechnician;
  });

  const stats = {
    total: maintenanceTasks.length,
    pending: maintenanceTasks.filter(t => t.status === 'pending').length,
    inProgress: maintenanceTasks.filter(t => t.status === 'in_progress').length,
    completed: maintenanceTasks.filter(t => t.status === 'completed').length,
    highPriority: maintenanceTasks.filter(t => t.priority === 'high').length
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Maintenance
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Gestion des tâches de maintenance et interventions
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center">
            <Download className="w-4 h-4 mr-2" />
            Exporter
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle tâche
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-4 rounded-xl text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <Calendar className="w-5 h-5" />
            <span className="text-2xl font-bold">{stats.total}</span>
          </div>
          <p className="text-sm text-blue-100">Total tâches</p>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-4 rounded-xl text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-5 h-5" />
            <span className="text-2xl font-bold">{stats.pending}</span>
          </div>
          <p className="text-sm text-amber-100">En attente</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-4 rounded-xl text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <Wrench className="w-5 h-5" />
            <span className="text-2xl font-bold">{stats.inProgress}</span>
          </div>
          <p className="text-sm text-purple-100">En cours</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-4 rounded-xl text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <CheckCircle className="w-5 h-5" />
            <span className="text-2xl font-bold">{stats.completed}</span>
          </div>
          <p className="text-sm text-emerald-100">Terminées</p>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 p-4 rounded-xl text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <AlertTriangle className="w-5 h-5" />
            <span className="text-2xl font-bold">{stats.highPriority}</span>
          </div>
          <p className="text-sm text-red-100">Haute priorité</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={filters.search}
              onChange={(e) => setFilters({...filters, search: e.target.value})}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>

          <select
            value={filters.status}
            onChange={(e) => setFilters({...filters, status: e.target.value})}
            className="px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          >
            <option value="all">Tous statuts</option>
            <option value="pending">En attente</option>
            <option value="scheduled">Planifié</option>
            <option value="in_progress">En cours</option>
            <option value="completed">Terminé</option>
          </select>

          <select
            value={filters.priority}
            onChange={(e) => setFilters({...filters, priority: e.target.value})}
            className="px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          >
            <option value="all">Toutes priorités</option>
            <option value="high">Haute</option>
            <option value="medium">Moyenne</option>
            <option value="low">Basse</option>
          </select>

          <select
            value={filters.type}
            onChange={(e) => setFilters({...filters, type: e.target.value})}
            className="px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          >
            <option value="all">Tous types</option>
            {taskTypes.map(type => (
              <option key={type} value={type}>{getTypeText(type)}</option>
            ))}
          </select>

          <select
            value={filters.technician}
            onChange={(e) => setFilters({...filters, technician: e.target.value})}
            className="px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          >
            <option value="all">Tous techniciens</option>
            {technicians.map(tech => (
              <option key={tech} value={tech}>{tech}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tasks List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Tâches de maintenance ({filteredTasks.length})
            </h3>
            <div className="flex items-center space-x-2">
              <button className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                Vue calendrier
              </button>
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {filteredTasks.map(task => (
            <div key={task.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                      {task.title}
                    </h4>
                    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                      {getPriorityText(task.priority)}
                    </div>
                    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                      {getStatusText(task.status)}
                    </div>
                  </div>

                  <p className="text-gray-600 dark:text-gray-400 mb-3">{task.description}</p>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(task.scheduledDate).toLocaleDateString('fr-FR')}
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {task.estimatedTime}
                    </div>
                    <div className="flex items-center">
                      <Users className="w-4 h-4 mr-1" />
                      {task.assignedTo}
                    </div>
                    <div className="flex items-center">
                      {getTypeIcon(task.type)}
                      <span className="ml-1">{getTypeText(task.type)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  <button className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredTasks.length === 0 && (
          <div className="text-center py-12">
            <Wrench className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              Aucune tâche trouvée
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Aucune tâche ne correspond à vos critères de recherche.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
