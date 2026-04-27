import { useState, useEffect } from 'react';
import { 
  Shield, 
  Lock, 
  Key, 
  AlertTriangle, 
  CheckCircle, 
  Eye, 
  EyeOff,
  RefreshCw,
  Download,
  Settings,
  Users,
  Activity,
  Clock,
  Ban,
  ShieldCheck,
  FileText,
  Database
} from 'lucide-react';
// import api from '../api/axiosConfig.js';
import toast from 'react-hot-toast';

export default function Security() {
  const [securityData, setSecurityData] = useState({
    systemHealth: {
      status: 'healthy',
      score: 92,
      lastScan: '2024-04-23T08:00:00',
      vulnerabilities: 2,
      patchesApplied: 15,
      patchesPending: 3
    },
    activeSessions: [
      {
        id: 1,
        user: 'admin',
        ip: '192.168.1.100',
        device: 'Chrome on Windows',
        location: 'Paris, France',
        startTime: '2024-04-23T08:15:00',
        lastActivity: '2024-04-23T10:45:00',
        status: 'active'
      },
      {
        id: 2,
        user: 'jmartin',
        ip: '192.168.1.101',
        device: 'Firefox on Mac',
        location: 'Lyon, France',
        startTime: '2024-04-23T09:30:00',
        lastActivity: '2024-04-23T10:30:00',
        status: 'active'
      },
      {
        id: 3,
        user: 'tbernard',
        ip: '192.168.1.102',
        device: 'Mobile App',
        location: 'Marseille, France',
        startTime: '2024-04-22T16:00:00',
        lastActivity: '2024-04-23T07:45:00',
        status: 'idle'
      }
    ],
    securityEvents: [
      {
        id: 1,
        type: 'warning',
        title: 'Tentative de connexion échouée',
        description: 'Multiple tentatives de connexion pour l\'utilisateur admin depuis IP 192.168.1.200',
        timestamp: '2024-04-23T09:15:00',
        severity: 'medium',
        resolved: false
      },
      {
        id: 2,
        type: 'info',
        title: 'Mise à jour de sécurité appliquée',
        description: 'Patch de sécurité KB2024-001 appliqué avec succès',
        timestamp: '2024-04-23T08:00:00',
        severity: 'low',
        resolved: true
      },
      {
        id: 3,
        type: 'alert',
        title: 'Accès non autorisé détecté',
        description: 'Tentative d\'accès à la section administrateur par un utilisateur non autorisé',
        timestamp: '2024-04-22T23:45:00',
        severity: 'high',
        resolved: true
      }
    ],
    apiKeys: [
      {
        id: 1,
        name: 'Agent SNMP Principal',
        key: 'sk-xxxxxxxxxxxxxxxxxx',
        permissions: ['read', 'write'],
        lastUsed: '2024-04-23T10:30:00',
        expires: '2024-12-31',
        status: 'active'
      },
      {
        id: 2,
        name: 'API Reporting',
        key: 'sk-yyyyyyyyyyyyyyyyyy',
        permissions: ['read'],
        lastUsed: '2024-04-23T09:15:00',
        expires: '2024-06-30',
        status: 'active'
      }
    ]
  });

  const [activeTab, setActiveTab] = useState('overview');
  const [showApiKey, setShowApiKey] = useState(false);

  const tabs = [
    { id: 'overview', label: 'Aperçu', icon: Shield },
    { id: 'sessions', label: 'Sessions', icon: Users },
    { id: 'events', label: 'Événements', icon: Activity },
    { id: 'apikeys', label: 'Clés API', icon: Key },
    { id: 'settings', label: 'Paramètres', icon: Settings }
  ];

  const getHealthColor = (score) => {
    if (score >= 90) return 'text-emerald-500 bg-emerald-100 dark:bg-emerald-900/30';
    if (score >= 70) return 'text-amber-500 bg-amber-100 dark:bg-amber-900/30';
    return 'text-red-500 bg-red-100 dark:bg-red-900/30';
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'text-red-500 bg-red-100 dark:bg-red-900/30';
      case 'medium': return 'text-amber-500 bg-amber-100 dark:bg-amber-900/30';
      case 'low': return 'text-blue-500 bg-blue-100 dark:bg-blue-900/30';
      default: return 'text-gray-500 bg-gray-100 dark:bg-gray-900/30';
    }
  };

  const getEventIcon = (type) => {
    switch (type) {
      case 'alert': return <AlertTriangle className="w-4 h-4" />;
      case 'warning': return <AlertTriangle className="w-4 h-4" />;
      case 'info': return <CheckCircle className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('fr-FR', { 
      day: '2-digit', 
      month: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const handleRevokeSession = (sessionId) => {
    setSecurityData(prev => ({
      ...prev,
      activeSessions: prev.activeSessions.filter(s => s.id !== sessionId)
    }));
    toast.success('Session révoquée avec succès');
  };

  const handleRegenerateKey = (keyId) => {
    toast.success('Nouvelle clé API générée');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Sécurité
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Monitoring et gestion de la sécurité du système
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center">
            <Download className="w-4 h-4 mr-2" />
            Exporter rapport
          </button>
          <button className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center">
            <RefreshCw className="w-4 h-4 mr-2" />
            Scanner maintenant
          </button>
        </div>
      </div>

      {/* Security Score Card */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 rounded-2xl text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold mb-2">Santé du système</h3>
            <p className="text-indigo-100 mb-4">
              Score de sécurité global basé sur les vulnérabilités, patches et configurations
            </p>
            <div className="flex items-center space-x-6">
              <div>
                <p className="text-4xl font-bold">{securityData.systemHealth.score}%</p>
                <p className="text-indigo-100 text-sm">Score de sécurité</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center text-sm">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  {securityData.systemHealth.patchesApplied} patches appliqués
                </div>
                <div className="flex items-center text-sm">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  {securityData.systemHealth.patchesPending} patches en attente
                </div>
                <div className="flex items-center text-sm">
                  <Shield className="w-4 h-4 mr-2" />
                  {securityData.systemHealth.vulnerabilities} vulnérabilités
                </div>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${getHealthColor(securityData.systemHealth.score)} bg-white/20 text-white backdrop-blur-sm`}>
              <ShieldCheck className="w-4 h-4 mr-2" />
              {securityData.systemHealth.status === 'healthy' ? 'Sain' : 'Attention requise'}
            </div>
            <p className="text-indigo-100 text-sm mt-2">
              Dernier scan: {formatDateTime(securityData.systemHealth.lastScan)}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-2">
        <div className="flex space-x-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex-1 flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                  ${activeTab === tab.id 
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }
                `}
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Statistiques de sécurité
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center">
                  <Users className="w-5 h-5 text-blue-500 mr-3" />
                  <span className="text-gray-700 dark:text-gray-300">Sessions actives</span>
                </div>
                <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {securityData.activeSessions.filter(s => s.status === 'active').length}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center">
                  <Key className="w-5 h-5 text-purple-500 mr-3" />
                  <span className="text-gray-700 dark:text-gray-300">Clés API actives</span>
                </div>
                <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {securityData.apiKeys.filter(k => k.status === 'active').length}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center">
                  <Activity className="w-5 h-5 text-amber-500 mr-3" />
                  <span className="text-gray-700 dark:text-gray-300">Événements récents</span>
                </div>
                <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {securityData.securityEvents.length}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center">
                  <Database className="w-5 h-5 text-emerald-500 mr-3" />
                  <span className="text-gray-700 dark:text-gray-300">Sauvegardes</span>
                </div>
                <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  12
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Actions recommandées
            </h3>
            <div className="space-y-3">
              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                <div className="flex items-start">
                  <AlertTriangle className="w-5 h-5 text-amber-600 mr-3 mt-0.5" />
                  <div>
                    <p className="font-medium text-amber-800 dark:text-amber-200">
                      Appliquer les patches en attente
                    </p>
                    <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">
                      3 patches de sécurité critiques nécessitent votre attention
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="flex items-start">
                  <Lock className="w-5 h-5 text-blue-600 mr-3 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-800 dark:text-blue-200">
                      Renforcer les mots de passe
                    </p>
                    <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                      2 utilisateurs utilisent des mots de passe faibles
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                <div className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mr-3 mt-0.5" />
                  <div>
                    <p className="font-medium text-emerald-800 dark:text-emerald-200">
                      Configuration 2FA recommandée
                    </p>
                    <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-1">
                      Activez l'authentification à deux facteurs pour une sécurité renforcée
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'sessions' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Sessions actives ({securityData.activeSessions.length})
            </h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="text-left py-3 px-6 font-medium text-gray-700 dark:text-gray-300 text-sm">Utilisateur</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-700 dark:text-gray-300 text-sm">Appareil</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-700 dark:text-gray-300 text-sm">Localisation</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-700 dark:text-gray-300 text-sm">Démarrée</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-700 dark:text-gray-300 text-sm">Statut</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-700 dark:text-gray-300 text-sm">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {securityData.activeSessions.map(session => (
                  <tr key={session.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                          {session.user.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-900 dark:text-gray-100">
                          {session.user}
                        </span>
                      </div>
                    </td>
                    
                    <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center">
                        <span className="mr-2">💻</span>
                        {session.device}
                      </div>
                    </td>
                    
                    <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center">
                        <span className="mr-2">📍</span>
                        {session.location}
                      </div>
                    </td>
                    
                    <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-400">
                      {formatDateTime(session.startTime)}
                    </td>
                    
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        session.status === 'active' 
                          ? 'text-emerald-500 bg-emerald-100 dark:bg-emerald-900/30'
                          : 'text-amber-500 bg-amber-100 dark:bg-amber-900/30'
                      }`}>
                        {session.status === 'active' ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    
                    <td className="py-4 px-6">
                      <button 
                        onClick={() => handleRevokeSession(session.id)}
                        className="p-2 text-red-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'events' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Événements de sécurité
            </h3>
          </div>
          
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {securityData.securityEvents.map(event => (
              <div key={event.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-lg ${getSeverityColor(event.severity)}`}>
                      {getEventIcon(event.type)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 dark:text-gray-100">
                        {event.title}
                      </h4>
                      <p className="text-gray-600 dark:text-gray-400 mt-1">
                        {event.description}
                      </p>
                      <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500 dark:text-gray-500">
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {formatDateTime(event.timestamp)}
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(event.severity)}`}>
                          {event.severity}
                        </span>
                        {event.resolved && (
                          <span className="flex items-center text-emerald-600">
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Résolu
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {!event.resolved && (
                    <button className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">
                      Résoudre
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'apikeys' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Clés API
              </h3>
              <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center">
                <Key className="w-4 h-4 mr-2" />
                Générer une nouvelle clé
              </button>
            </div>
          </div>
          
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {securityData.apiKeys.map(apiKey => (
              <div key={apiKey.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <h4 className="font-medium text-gray-900 dark:text-gray-100">
                        {apiKey.name}
                      </h4>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        apiKey.status === 'active' 
                          ? 'text-emerald-500 bg-emerald-100 dark:bg-emerald-900/30'
                          : 'text-gray-500 bg-gray-100 dark:bg-gray-900/30'
                      }`}>
                        {apiKey.status === 'active' ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm text-gray-500 dark:text-gray-400">Clé:</span>
                        <div className="flex items-center space-x-2">
                          <code className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm font-mono">
                            {showApiKey ? apiKey.key : apiKey.key.substring(0, 10) + '...'}
                          </code>
                          <button
                            onClick={() => setShowApiKey(!showApiKey)}
                            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                          >
                            {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-6 text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          Dernière utilisation: {formatDateTime(apiKey.lastUsed)}
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          Expiration: {formatDate(apiKey.expires)}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500 dark:text-gray-400">Permissions:</span>
                        {apiKey.permissions.map(perm => (
                          <span key={perm} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs text-gray-700 dark:text-gray-300">
                            {perm}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    <button 
                      onClick={() => handleRegenerateKey(apiKey.id)}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      Régénérer
                    </button>
                    <button className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors">
                      Révoquer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Paramètres de sécurité
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">Authentification à deux facteurs</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Renforce la sécurité des comptes</p>
                </div>
                <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-indigo-600 transition-colors">
                  <span className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform translate-x-6"></span>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">Session timeout</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Déconnexion automatique après inactivité</p>
                </div>
                <select className="px-3 py-1.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm">
                  <option>30 minutes</option>
                  <option>1 heure</option>
                  <option>2 heures</option>
                  <option>4 heures</option>
                </select>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">Journalisation des accès</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Enregistrer toutes les tentatives d'accès</p>
                </div>
                <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-indigo-600 transition-colors">
                  <span className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform translate-x-6"></span>
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Politique de mots de passe
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">Longueur minimale</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Nombre de caractères requis</p>
                </div>
                <select className="px-3 py-1.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm">
                  <option>8 caractères</option>
                  <option>10 caractères</option>
                  <option>12 caractères</option>
                </select>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">Complexité requise</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Majuscules, minuscules, chiffres, symboles</p>
                </div>
                <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-indigo-600 transition-colors">
                  <span className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform translate-x-6"></span>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">Expiration des mots de passe</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Changement périodique obligatoire</p>
                </div>
                <select className="px-3 py-1.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm">
                  <option>90 jours</option>
                  <option>180 jours</option>
                  <option>Jamais</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('fr-FR');
}
