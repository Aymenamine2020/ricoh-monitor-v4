import { useState, useEffect } from 'react';
import { 
  Users as UsersIcon, 
  UserPlus, 
  Search, 
  Filter, 
  MoreVertical,
  Edit,
  Trash2,
  Shield,
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  Settings
} from 'lucide-react';
// import api from '../api/axiosConfig.js';
import toast from 'react-hot-toast';

export default function Users() {
  const [users, setUsers] = useState([
    {
      id: 1,
      username: 'admin',
      email: 'admin@desktech.com',
      firstName: 'Jean',
      lastName: 'Dupont',
      role: 'admin',
      status: 'active',
      lastLogin: '2024-04-23T09:15:00',
      createdAt: '2024-01-15',
      phone: '+33 1 23 45 67 89',
      department: 'IT',
      permissions: ['read', 'write', 'delete', 'admin']
    },
    {
      id: 2,
      username: 'jmartin',
      email: 'j.martin@desktech.com',
      firstName: 'Julie',
      lastName: 'Martin',
      role: 'manager',
      status: 'active',
      lastLogin: '2024-04-23T08:30:00',
      createdAt: '2024-02-01',
      phone: '+33 1 23 45 67 90',
      department: 'Administration',
      permissions: ['read', 'write']
    },
    {
      id: 3,
      username: 'tbernard',
      email: 't.bernard@desktech.com',
      firstName: 'Thomas',
      lastName: 'Bernard',
      role: 'technician',
      status: 'active',
      lastLogin: '2024-04-22T16:45:00',
      createdAt: '2024-02-15',
      phone: '+33 1 23 45 67 91',
      department: 'Technique',
      permissions: ['read', 'write']
    },
    {
      id: 4,
      username: 'sleroy',
      email: 's.leroy@desktech.com',
      firstName: 'Sophie',
      lastName: 'Leroy',
      role: 'operator',
      status: 'inactive',
      lastLogin: '2024-04-20T14:20:00',
      createdAt: '2024-03-01',
      phone: '+33 1 23 45 67 92',
      department: 'Commercial',
      permissions: ['read']
    },
    {
      id: 5,
      username: 'mpetit',
      email: 'm.petit@desktech.com',
      firstName: 'Marie',
      lastName: 'Petit',
      role: 'manager',
      status: 'active',
      lastLogin: '2024-04-23T10:00:00',
      createdAt: '2024-03-15',
      phone: '+33 1 23 45 67 93',
      department: 'RH',
      permissions: ['read', 'write']
    }
  ]);

  const [filters, setFilters] = useState({
    search: '',
    role: 'all',
    status: 'all',
    department: 'all'
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const roles = [
    { value: 'admin', label: 'Administrateur', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' },
    { value: 'manager', label: 'Manager', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' },
    { value: 'technician', label: 'Technicien', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300' },
    { value: 'operator', label: 'Opérateur', color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300' }
  ];

  const departments = ['IT', 'Administration', 'Technique', 'Commercial', 'RH', 'Production'];

  const getRoleInfo = (role) => {
    return roles.find(r => r.value === role) || roles[0];
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-emerald-500 bg-emerald-100 dark:bg-emerald-900/30';
      case 'inactive': return 'text-gray-500 bg-gray-100 dark:bg-gray-900/30';
      case 'suspended': return 'text-red-500 bg-red-100 dark:bg-red-900/30';
      default: return 'text-gray-500 bg-gray-100 dark:bg-gray-900/30';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'active': return 'Actif';
      case 'inactive': return 'Inactif';
      case 'suspended': return 'Suspendu';
      default: return 'Inconnu';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4" />;
      case 'inactive': return <XCircle className="w-4 h-4" />;
      case 'suspended': return <Clock className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('fr-FR', { 
      day: '2-digit', 
      month: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.username.toLowerCase().includes(filters.search.toLowerCase()) ||
      user.email.toLowerCase().includes(filters.search.toLowerCase()) ||
      user.firstName.toLowerCase().includes(filters.search.toLowerCase()) ||
      user.lastName.toLowerCase().includes(filters.search.toLowerCase());
    
    const matchesRole = filters.role === 'all' || user.role === filters.role;
    const matchesStatus = filters.status === 'all' || user.status === filters.status;
    const matchesDepartment = filters.department === 'all' || user.department === filters.department;

    return matchesSearch && matchesRole && matchesStatus && matchesDepartment;
  });

  const stats = {
    total: users.length,
    active: users.filter(u => u.status === 'active').length,
    inactive: users.filter(u => u.status === 'inactive').length,
    admins: users.filter(u => u.role === 'admin').length,
    technicians: users.filter(u => u.role === 'technician').length
  };

  const handleUserAction = (action, user) => {
    switch (action) {
      case 'edit':
        setSelectedUser(user);
        setShowAddModal(true);
        break;
      case 'delete':
        if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur ${user.username} ?`)) {
          setUsers(users.filter(u => u.id !== user.id));
          toast.success('Utilisateur supprimé avec succès');
        }
        break;
      case 'toggleStatus':
        const newStatus = user.status === 'active' ? 'inactive' : 'active';
        setUsers(users.map(u => u.id === user.id ? { ...u, status: newStatus } : u));
        toast.success(`Statut de l'utilisateur mis à jour`);
        break;
      default:
        break;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Utilisateurs
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Gestion des comptes et permissions des utilisateurs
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
            <UserPlus className="w-4 h-4 mr-2" />
            Ajouter un utilisateur
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-4 rounded-xl text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <UsersIcon className="w-5 h-5" />
            <span className="text-2xl font-bold">{stats.total}</span>
          </div>
          <p className="text-sm text-blue-100">Total utilisateurs</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-4 rounded-xl text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <CheckCircle className="w-5 h-5" />
            <span className="text-2xl font-bold">{stats.active}</span>
          </div>
          <p className="text-sm text-emerald-100">Actifs</p>
        </div>

        <div className="bg-gradient-to-br from-gray-500 to-gray-600 p-4 rounded-xl text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <XCircle className="w-5 h-5" />
            <span className="text-2xl font-bold">{stats.inactive}</span>
          </div>
          <p className="text-sm text-gray-100">Inactifs</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-4 rounded-xl text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <Shield className="w-5 h-5" />
            <span className="text-2xl font-bold">{stats.admins}</span>
          </div>
          <p className="text-sm text-purple-100">Administrateurs</p>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-4 rounded-xl text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <Settings className="w-5 h-5" />
            <span className="text-2xl font-bold">{stats.technicians}</span>
          </div>
          <p className="text-sm text-amber-100">Techniciens</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
            value={filters.role}
            onChange={(e) => setFilters({...filters, role: e.target.value})}
            className="px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          >
            <option value="all">Tous les rôles</option>
            {roles.map(role => (
              <option key={role.value} value={role.value}>{role.label}</option>
            ))}
          </select>

          <select
            value={filters.status}
            onChange={(e) => setFilters({...filters, status: e.target.value})}
            className="px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          >
            <option value="all">Tous statuts</option>
            <option value="active">Actif</option>
            <option value="inactive">Inactif</option>
            <option value="suspended">Suspendu</option>
          </select>

          <select
            value={filters.department}
            onChange={(e) => setFilters({...filters, department: e.target.value})}
            className="px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          >
            <option value="all">Tous départements</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Users List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Liste des utilisateurs ({filteredUsers.length})
            </h3>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                <th className="text-left py-3 px-6 font-medium text-gray-700 dark:text-gray-300 text-sm">Utilisateur</th>
                <th className="text-left py-3 px-6 font-medium text-gray-700 dark:text-gray-300 text-sm">Rôle</th>
                <th className="text-left py-3 px-6 font-medium text-gray-700 dark:text-gray-300 text-sm">Département</th>
                <th className="text-left py-3 px-6 font-medium text-gray-700 dark:text-gray-300 text-sm">Statut</th>
                <th className="text-left py-3 px-6 font-medium text-gray-700 dark:text-gray-300 text-sm">Dernière connexion</th>
                <th className="text-left py-3 px-6 font-medium text-gray-700 dark:text-gray-300 text-sm">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredUsers.map(user => {
                const roleInfo = getRoleInfo(user.role);
                return (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold">
                          {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-gray-100">
                            {user.firstName} {user.lastName}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roleInfo.color}`}>
                        {roleInfo.label}
                      </span>
                    </td>

                    <td className="py-4 px-6 text-gray-600 dark:text-gray-400 text-sm">
                      {user.department}
                    </td>

                    <td className="py-4 px-6">
                      <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                        {getStatusIcon(user.status)}
                        <span className="ml-1">{getStatusText(user.status)}</span>
                      </div>
                    </td>

                    <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-400">
                      {formatDateTime(user.lastLogin)}
                    </td>

                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => handleUserAction('edit', user)}
                          className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleUserAction('toggleStatus', user)}
                          className="p-2 text-gray-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/30 rounded-lg transition-colors"
                        >
                          <Clock className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleUserAction('delete', user)}
                          className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <UsersIcon className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              Aucun utilisateur trouvé
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Aucun utilisateur ne correspond à vos critères de recherche.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
