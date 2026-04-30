# Ricoh SNMP Agent

Agent SNMP pour la surveillance des imprimantes Ricoh

## Architecture

```
ricoh-monitor-snmp-agent/
├── src/main/java/com/desktech/ricohsnmp/
│   ├── agent/
│   │   ├── SnmpAgentApplication.java
│   │   ├── config/
│   │   │   └── SnmpConfig.java
│   │   ├── service/
│   │   │   ├── SnmpService.java
│   │   │   ├── NetworkScannerService.java
│   │   │   └── PrinterDataService.java
│   │   ├── controller/
│   │   │   └── PrinterController.java
│   │   ├── entity/
│   │   │   ├── Printer.java
│   │   │   └── TonerData.java
│   │   ├── repository/
│   │   │   ├── PrinterRepository.java
│   │   │   └── TonerDataRepository.java
│   │   └── dto/
│   │       └── PrinterDto.java
├── src/main/resources/
│   ├── application.yml
│   └── static/
└── pom.xml
```

## Fonctionnalités

- Scanner réseau pour découvrir les imprimantes Ricoh
- Collecte des données SNMP (toner, compteurs, statuts)
- API REST pour le frontend
- Base de données intégrée (H2)
- Alertes automatiques

## Démarrage

```bash
mvn spring-boot:run
```

## API Endpoints

- `GET /api/printers` - Liste des imprimantes
- `GET /api/printers/{id}/toner` - Niveaux de toner
- `GET /api/printers/scan` - Scanner réseau
