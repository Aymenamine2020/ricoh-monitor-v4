# Documentation API - Ricoh SNMP Agent

## Base URL
```
http://localhost:8082/api
```

## Authentification
Aucune authentification requise (pour le moment)

## Endpoints

### Imprimantes

#### GET /printers
Récupère toutes les imprimantes avec leurs données de toner

**Réponse:**
```json
[
  {
    "id": 1,
    "ipAddress": "192.168.1.100",
    "name": "Ricoh MP 5055",
    "model": "MP 5055",
    "serialNumber": "123456789",
    "status": "online",
    "location": "Bureau A",
    "site": "Siège",
    "lastSeen": "2024-04-28T10:30:00",
    "isActive": true,
    "tonerBlack": 75,
    "tonerCyan": 60,
    "tonerMagenta": 45,
    "tonerYellow": 30,
    "blackPagesCount": 15420,
    "colorPagesCount": 8950,
    "totalPagesCount": 24370,
    "lowToner": false,
    "veryLowToner": false
  }
]
```

#### GET /printers/{id}
Récupère une imprimante spécifique

#### GET /printers/ip/{ipAddress}
Récupère une imprimante par son adresse IP

#### GET /printers/active
Récupère uniquement les imprimantes actives

#### GET /printers/status/{status}
Récupère les imprimantes par statut (online, offline, printing, error)

#### GET /printers/low-toner
Récupère les imprimantes avec faible niveau de toner (< 20%)

#### POST /printers/add?ipAddress={ip}
Ajoute ou met à jour manuellement une imprimante

#### POST /printers/{id}/refresh
Rafraîchit les données d'une imprimante spécifique

#### POST /printers/{id}/deactivate
Désactive une imprimante

#### DELETE /printers/{id}
Supprime une imprimante

### Scan et Statistiques

#### POST /printers/scan
Lance un scan réseau complet pour découvrir les imprimantes

**Réponse:**
```json
[
  {
    "id": 1,
    "ipAddress": "192.168.1.100",
    "name": "Ricoh MP 5055",
    // ... autres champs
  }
]
```

#### GET /printers/statistics
Récupère les statistiques des imprimantes

**Réponse:**
```json
{
  "totalPrinters": 10,
  "activePrinters": 8,
  "onlinePrinters": 6,
  "printingPrinters": 2,
  "offlinePrinters": 1,
  "errorPrinters": 1,
  "lowTonerPrinters": 3,
  "veryLowTonerPrinters": 1
}
```

### Santé

#### GET /printers/health
Vérifie que l'agent fonctionne correctement

**Réponse:**
```json
{
  "status": "UP",
  "service": "Ricoh SNMP Agent",
  "version": "1.0.0",
  "timestamp": "2024-04-28T10:30:00"
}
```

## Codes d'Erreur

- `200` - Succès
- `404` - Ressource non trouvée
- `400` - Requête invalide
- `500` - Erreur interne du serveur

## Configuration

La configuration se fait dans `src/main/resources/application.yml`:

```yaml
snmp:
  community: public
  timeout: 2000
  retries: 3
  port: 161

network:
  scan:
    enabled: true
    interval: 300000  # 5 minutes
    subnets:
      - "192.168.1.0/24"
      - "192.168.0.0/24"
```

## Base de Données

L'agent utilise une base de données H2 intégrée. Accès via:
- URL: http://localhost:8082/api/h2-console
- JDBC URL: `jdbc:h2:mem:ricohsnmp`
- Username: `sa`
- Password: vide

## Logs

Les logs sont affichés dans la console et peuvent être configurés dans `application.yml`.

## Intégration avec Frontend

Pour intégrer avec votre frontend React, modifiez les appels API dans `src/api/axiosConfig.js`:

```javascript
// Pour utiliser l'agent SNMP
const baseURL = 'http://localhost:8082/api';

// Exemple d'appel
const getPrinters = async () => {
  const response = await axios.get(`${baseURL}/printers`);
  return response.data;
};
```

## Dépannage

1. **Imprimante non détectée**: Vérifiez que l'imprimante est accessible et que le SNMP est activé
2. **Timeout SNMP**: Augmentez la valeur `snmp.timeout` dans la configuration
3. **Scan lent**: Réduisez la plage d'IP à scanner ou augmentez l'intervalle
4. **Base de données vide**: Lancez un scan manuel via `POST /printers/scan`
