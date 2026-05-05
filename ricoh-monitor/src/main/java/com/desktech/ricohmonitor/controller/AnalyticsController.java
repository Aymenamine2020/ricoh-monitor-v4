package com.desktech.ricohmonitor.controller;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.desktech.ricohmonitor.dto.AnalyticsDTO;
import com.desktech.ricohmonitor.entity.Counter;
import com.desktech.ricohmonitor.entity.Printer;
import com.desktech.ricohmonitor.repository.CounterRepository;
import com.desktech.ricohmonitor.repository.PrinterRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final PrinterRepository printerRepository;
    private final CounterRepository counterRepository;

    @GetMapping
    public ResponseEntity<AnalyticsDTO> getAnalytics() {
        List<Printer> printers = printerRepository.findAll();
        
        long totalPrints = 0;
        int tonerConsumption = 0;
        List<AnalyticsDTO.TopPrinterDTO> topPrinters = new ArrayList<>();
        
        for (Printer printer : printers) {
            Optional<Counter> latestCounter = counterRepository.findTopByPrinterIdOrderByCollectedAtDesc(printer.getId());
            if (latestCounter.isPresent()) {
                Counter c = latestCounter.get();
                int prints = c.getTotalCount() != null ? c.getTotalCount() : 0;
                totalPrints += prints;
                
                // Calculate average toner consumption
                int tBlack = c.getTonerBlack() != null ? c.getTonerBlack() : 0;
                int tCyan = c.getTonerCyan() != null ? c.getTonerCyan() : 0;
                int tMagenta = c.getTonerMagenta() != null ? c.getTonerMagenta() : 0;
                int tYellow = c.getTonerYellow() != null ? c.getTonerYellow() : 0;
                
                int avgToner = 100 - ((tBlack + tCyan + tMagenta + tYellow) / 4);
                tonerConsumption += avgToner;
                
                topPrinters.add(AnalyticsDTO.TopPrinterDTO.builder()
                        .name(printer.getName())
                        .prints(prints)
                        .percentage(0) // Will be updated later
                        .build());
            }
        }
        
        if (printers.size() > 0) {
            tonerConsumption = tonerConsumption / printers.size();
        }
        
        // Update percentages
        for (AnalyticsDTO.TopPrinterDTO tp : topPrinters) {
            if (totalPrints > 0) {
                tp.setPercentage((int) ((tp.getPrints() * 100.0) / totalPrints));
            }
        }
        
        // Sort top printers
        topPrinters.sort((p1, p2) -> p2.getPrints().compareTo(p1.getPrints()));
        if (topPrinters.size() > 5) {
            topPrinters = topPrinters.subList(0, 5);
        }
        
        Double costPerMonth = totalPrints * 0.05; // Dummy cost calculation
        
        // Dummy monthly trend based on totalPrints divided to look realistic
        List<AnalyticsDTO.MonthlyTrendDTO> monthlyTrend = new ArrayList<>();
        monthlyTrend.add(new AnalyticsDTO.MonthlyTrendDTO("Jan", (int)(totalPrints * 0.2), (int)(totalPrints * 0.2 * 0.05)));
        monthlyTrend.add(new AnalyticsDTO.MonthlyTrendDTO("Fév", (int)(totalPrints * 0.25), (int)(totalPrints * 0.25 * 0.05)));
        monthlyTrend.add(new AnalyticsDTO.MonthlyTrendDTO("Mar", (int)(totalPrints * 0.28), (int)(totalPrints * 0.28 * 0.05)));
        monthlyTrend.add(new AnalyticsDTO.MonthlyTrendDTO("Avr", (int)(totalPrints * 0.27), (int)(totalPrints * 0.27 * 0.05)));

        AnalyticsDTO dto = AnalyticsDTO.builder()
                .totalPrints(totalPrints)
                .printGrowth(12.5) // Static growth
                .tonerConsumption(tonerConsumption)
                .costPerMonth(costPerMonth)
                .topPrinters(topPrinters)
                .monthlyTrend(monthlyTrend)
                .build();
                
        return ResponseEntity.ok(dto);
    }
}
