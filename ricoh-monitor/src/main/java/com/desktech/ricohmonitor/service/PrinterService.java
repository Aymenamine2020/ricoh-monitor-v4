package com.desktech.ricohmonitor.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.desktech.ricohmonitor.entity.Counter;
import com.desktech.ricohmonitor.entity.Printer;
import com.desktech.ricohmonitor.repository.CounterRepository;
import com.desktech.ricohmonitor.repository.PrinterRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Service de gestion des imprimantes.
 * Fournit les données pour le dashboard et les endpoints /api/printers.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PrinterService {

    private final PrinterRepository printerRepository;
    private final CounterRepository counterRepository;

    // ── Liste toutes les imprimantes avec leur dernier compteur ──────────
    public List<Map<String, Object>> getAllPrintersWithLastCounter() {
        List<Printer> printers = printerRepository.findAll();
        return printers.stream().map(this::buildPrinterMap).toList();
    }

    // ── Détail d'une imprimante ───────────────────────────────────────────
    public Map<String, Object> getPrinterById(Long id) {
        Printer printer = printerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Imprimante introuvable avec l'ID : " + id));
        return buildPrinterMap(printer);
    }

    // ── Historique des compteurs d'une imprimante ─────────────────────────
    public List<Counter> getHistory(Long printerId, LocalDateTime from, LocalDateTime to) {
        // Vérifier que l'imprimante existe
        printerRepository.findById(printerId)
            .orElseThrow(() -> new RuntimeException("Imprimante introuvable : " + printerId));

        if (from != null && to != null) {
            return counterRepository.findByPrinterIdAndPeriod(printerId, from, to);
        }
        return counterRepository.findByPrinterIdOrderByCollectedAtDesc(printerId);
    }

    // ── Filtrer les imprimantes ───────────────────────────────────────────
    public List<Map<String, Object>> filterPrinters(String status, String search) {
        List<Printer> printers = printerRepository.findByFilters(status, search);
        return printers.stream().map(this::buildPrinterMap).toList();
    }

    // ── Statistiques globales pour le tableau de bord ─────────────────────
    public Map<String, Object> getDashboardStats() {
        LocalDateTime startOfMonth = LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalPrinters",   printerRepository.count());
        stats.put("onlinePrinters",  printerRepository.countByStatus("idle"));
        stats.put("errorPrinters",   printerRepository.countByStatus("error"));
        stats.put("lowTonerPrinters", printerRepository.findWithLowToner(20).size());
        stats.put("monthlyBwPages",  counterRepository.sumBwCountSince(startOfMonth));
        stats.put("monthlyColorPages", counterRepository.sumColorCountSince(startOfMonth));
        return stats;
    }

    // ── Construction de la map réponse d'une imprimante ───────────────────
    private Map<String, Object> buildPrinterMap(Printer printer) {
        Map<String, Object> map = new HashMap<>();
        map.put("id",         printer.getId());
        map.put("ipAddress",  printer.getIpAddress());
        map.put("macAddress", printer.getMacAddress());
        map.put("name",       printer.getName());
        map.put("model",      printer.getModel());
        map.put("serialNumber", printer.getSerialNumber());
        map.put("status",     printer.getStatus());
        map.put("siteName",   printer.getSite() != null ? printer.getSite().getName() : null);
        map.put("updatedAt",  printer.getUpdatedAt());

        // Ajouter le dernier compteur connu
        Optional<Counter> lastCounter =
            counterRepository.findTopByPrinterIdOrderByCollectedAtDesc(printer.getId());

        if (lastCounter.isPresent()) {
            Counter c = lastCounter.get();
            map.put("lastBwCount",      c.getBwCount());
            map.put("lastColorCount",   c.getColorCount());
            map.put("lastTotalCount",   c.getTotalCount());
            map.put("lastTonerBlack",   c.getTonerBlack());
            map.put("lastTonerCyan",    c.getTonerCyan());
            map.put("lastTonerMagenta", c.getTonerMagenta());
            map.put("lastTonerYellow",  c.getTonerYellow());
            map.put("lastCollectedAt",  c.getCollectedAt());
        }
        return map;
    }
}
