# 🛠️ Guide de Dépannage - Desktech Monitor Pro

## 🔍 Problème : Page blanche sur localhost:5174

### ✅ Solutions corrigées automatiquement

J'ai déjà résolu les problèmes suivants qui causaient la page blanche :

1. **Imports incorrects** : Corrigé les imports de `axiosConfig` (extension .js au lieu de .jsx)
2. **Extensions de fichiers** : Uniformisé les extensions pour éviter les erreurs d'importation
3. **Imports manquants** : Ajouté les imports API nécessaires

### 🚀 Étapes pour démarrer l'application

#### 1. Installation des dépendances
```bash
cd ricoh-monitor-frontend
npm install
```

#### 2. Démarrage du serveur de développement
```bash
npm run dev
```

#### 3. Accès à l'application
- Ouvrez votre navigateur sur : `http://localhost:5173` (port par défaut Vite)
- Si le port 5173 est occupé, Vite utilisera automatiquement 5174, 5175, etc.

### 🔧 Si vous avez toujours une page blanche

#### Vérifier la console du navigateur
1. Faites un clic droit sur la page blanche
2. Sélectionnez "Inspecter" ou "Inspecter l'élément"
3. Allez dans l'onglet "Console"
4. Regardez s'il y a des erreurs rouges

#### Erreurs courantes et solutions

**Erreur : "Cannot find module"**
```bash
# Solution : Réinstaller les dépendances
npm install
```

**Erreur : "Module not found: Can't resolve"**
```bash
# Solution : Nettoyer et réinstaller
rm -rf node_modules package-lock.json
npm install
```

**Erreur de port**
```bash
# Solution : Spécifier un port différent
npm run dev -- --port 3000
```

### 🌐 Vérifier le backend

L'application frontend essaie de se connecter à : `http://localhost:8081/api`

Assurez-vous que le backend Spring Boot est démarré :

#### 1. Changer de port pour le backend
Si le port 8081 est occupé :

**Dans `src/main/resources/application.properties` :**
```properties
server.port=8082
```

#### 2. Mettre à jour le frontend
**Dans `src/api/axiosConfig.js` :**
```javascript
const api = axios.create({
  baseURL: 'http://localhost:8082/api', // Changé de 8081 à 8082
  headers: {
    'Content-Type': 'application/json',
  },
});
```

### 🔍 Débogage étape par étape

#### Étape 1 : Vérifier les dépendances
```bash
npm list
```

#### Étape 2 : Vérifier les fichiers critiques
Les fichiers suivants doivent exister :
- `src/App.jsx`
- `src/main.jsx`
- `src/index.css`
- `src/context/AuthContext.jsx`
- `src/api/axiosConfig.js`

#### Étape 3 : Tester avec un navigateur différent
Essayez avec Chrome, Firefox, ou Edge

#### Étape 4 : Mode développement
```bash
# Démarrer en mode verbose
npm run dev -- --debug
```

### 📱 Test rapide

Pour tester si l'application fonctionne sans authentification :

1. **Temporairement désactiver l'authentification**
   Dans `App.jsx`, commentez la route protégée :

```jsx
// <Route path="/" element={
//   <ProtectedRoute>
//     <ModernLayout />
//   </ProtectedRoute>
// }>
<Route path="/" element={<ModernLayout />}>
```

2. **Rediriger directement vers le dashboard**
   Dans `ModernLayout.jsx`, ajoutez au début :
```jsx
// Pour test - à supprimer après
if (!user) {
  setUser({ username: 'test', role: 'admin' });
}
```

### 🚨 Problèmes spécifiques

#### Problème avec Tailwind CSS
Si les styles ne s'appliquent pas :

```bash
# Réinstaller Tailwind
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

#### Problème avec React Router
Si la navigation ne fonctionne pas :

```bash
# Réinstaller React Router
npm install react-router-dom@latest
```

#### Problème avec les animations
Si les animations causent des problèmes :

1. Désactiver temporairement les animations dans `index.css`
2. Commenter la ligne : `@import "./styles/animations.css";`

### 📞 Obtenir de l'aide

Si après toutes ces étapes vous avez toujours des problèmes :

1. **Capture d'écran** de la console du navigateur
2. **Version de Node.js** : `node --version`
3. **Version de npm** : `npm --version`
4. **Système d'exploitation** : Windows/Mac/Linux

### 🔄 Réinitialisation complète

Si rien ne fonctionne :

```bash
# 1. Supprimer node_modules et package-lock
rm -rf node_modules package-lock.json

# 2. Vider le cache npm
npm cache clean --force

# 3. Réinstaller tout
npm install

# 4. Démarrer avec un port spécifique
npm run dev -- --port 3000 --host
```

---

## ✅ Checklist avant de commencer

- [ ] Node.js 18+ installé
- [ ] npm install exécuté sans erreurs
- [ ] Backend démarré sur un port disponible
- [ ] Port correct configuré dans axiosConfig.js
- [ ] Aucune erreur dans la console du navigateur
- [ ] Navigateur à jour

---

**Si vous suivez ces étapes, l'application devrait fonctionner parfaitement !** 🎉
