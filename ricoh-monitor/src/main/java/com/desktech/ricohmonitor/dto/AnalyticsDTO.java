package com.desktech.ricohmonitor.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsDTO {
    private Long totalPrints;
    private Double printGrowth;
    private Integer tonerConsumption;
    private Double costPerMonth;
    private List<TopPrinterDTO> topPrinters;
    private List<MonthlyTrendDTO> monthlyTrend;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopPrinterDTO {
        private String name;
        private Integer prints;
        private Integer percentage;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlyTrendDTO {
        private String month;
        private Integer prints;
        private Integer cost;
    }
}
