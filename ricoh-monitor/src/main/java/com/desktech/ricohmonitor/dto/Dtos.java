package com.desktech.ricohmonitor.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

// ── PrinterDTO — réponse imprimante ─────────────────────────────────────
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
class PrinterDTO {
    private Long id;
    private String ipAddress;
    private String macAddress;
    private String name;
    private String model;
    private String serialNumber;
    private String status;
    private String siteName;
    private LocalDateTime updatedAt;
    // Dernier compteur connu
    private Integer lastBwCount;
    private Integer lastColorCount;
    private Integer lastTotalCount;
    private Integer lastTonerBlack;
    private Integer lastTonerCyan;
    private Integer lastTonerMagenta;
    private Integer lastTonerYellow;
}

// ── CounterDTO — entrée d'historique ────────────────────────────────────
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
class CounterDTO {
    private Long id;
    private Long printerId;
    private Integer bwCount;
    private Integer colorCount;
    private Integer totalCount;
    private Integer tonerBlack;
    private Integer tonerCyan;
    private Integer tonerMagenta;
    private Integer tonerYellow;
    private LocalDateTime collectedAt;
}

// ── CollectRequest — données envoyées par l'agent SNMP ──────────────────
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
class PrinterData {
    private String ipAddress;
    private String macAddress;
    private String name;
    private String model;
    private String serialNumber;
    private String status;
    private Integer bwCount;
    private Integer colorCount;
    private Integer totalCount;
    private Integer tonerBlack;
    private Integer tonerCyan;
    private Integer tonerMagenta;
    private Integer tonerYellow;
    private LocalDateTime collectedAt;
}

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
class CollectRequest {
    private List<PrinterData> printers;
}

// ── DashboardStats — statistiques globales pour le tableau de bord ──────
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
class DashboardStats {
    private long totalPrinters;
    private long onlinePrinters;
    private long errorPrinters;
    private long lowTonerPrinters;
    private long monthlyBwPages;
    private long monthlyColorPages;
}

// ── ScheduledReportRequest — création d'une planification ───────────────
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
class ScheduledReportRequest {
    private String emailTo;
    private String format;     // pdf ou excel
    private String frequency;  // daily, weekly, monthly
}

// ── ApiResponse — réponse générique de l'API ────────────────────────────
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
class ApiResponse {
    private boolean success;
    private String message;
    private Object data;

    public static ApiResponse ok(String message, Object data) {
        return ApiResponse.builder().success(true).message(message).data(data).build();
    }

    public static ApiResponse error(String message) {
        return ApiResponse.builder().success(false).message(message).build();
    }
}
