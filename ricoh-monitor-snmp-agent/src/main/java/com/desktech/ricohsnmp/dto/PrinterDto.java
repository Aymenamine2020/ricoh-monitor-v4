package com.desktech.ricohsnmp.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO pour transfert des données d'imprimante
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PrinterDto {

    private Long id;
    private String ipAddress;
    private String name;
    private String model;
    private String serialNumber;
    private String macAddress;
    private String status;
    private String location;
    private String site;
    private LocalDateTime lastSeen;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Données de toner
    private Integer tonerBlack;
    private Integer tonerCyan;
    private Integer tonerMagenta;
    private Integer tonerYellow;
    // Champs spécifiques pour imprimantes double noir
    private Integer tonerBlackLeft;
    private Integer tonerBlackRight;
    private Long blackPagesCount;
    private Long colorPagesCount;
    private Long totalPagesCount;
    private Boolean lowToner;
    private Boolean veryLowToner;
    
    // Méthodes utilitaires
    public static PrinterDto fromEntity(com.desktech.ricohsnmp.entity.Printer printer) {
        PrinterDto dto = new PrinterDto();
        dto.setId(printer.getId());
        dto.setIpAddress(printer.getIpAddress());
        dto.setName(printer.getName());
        dto.setModel(printer.getModel());
        dto.setSerialNumber(printer.getSerialNumber());
        dto.setMacAddress(printer.getMacAddress());
        dto.setStatus(printer.getStatus());
        dto.setLocation(printer.getLocation());
        dto.setSite(printer.getSite());
        dto.setLastSeen(printer.getLastSeen());
        dto.setIsActive(printer.getIsActive());
        dto.setCreatedAt(printer.getCreatedAt());
        dto.setUpdatedAt(printer.getUpdatedAt());
        
        // Ajouter les données de toner si disponibles
        if (printer.getTonerData() != null) {
            var tonerData = printer.getTonerData();
            dto.setTonerBlack(tonerData.getTonerBlack());
            
            // Pour les imprimantes DUAL_BLACK, cacher tonerCyan et utiliser tonerBlackLeft/Right
            // tonerCyan dans la base = tonerBlackRight, mais on ne l'affiche pas comme "cyan"
            if (tonerData.getTonerCyan() != null && tonerData.getTonerMagenta() == null && tonerData.getTonerYellow() == null) {
                // C'est probablement une imprimante DUAL_BLACK, on cache tonerCyan
                dto.setTonerCyan(null);
            } else {
                dto.setTonerCyan(tonerData.getTonerCyan());
            }
            
            dto.setTonerMagenta(tonerData.getTonerMagenta());
            dto.setTonerYellow(tonerData.getTonerYellow());
            
            // Pour les imprimantes DUAL_BLACK, ajouter les champs spécifiques
            if (tonerData.getTonerCyan() != null && tonerData.getTonerMagenta() == null && tonerData.getTonerYellow() == null) {
                // C'est une imprimante DUAL_BLACK
                dto.setTonerBlackLeft(tonerData.getTonerBlack());    // Gauche = tonerBlack
                dto.setTonerBlackRight(tonerData.getTonerCyan());    // Droite = tonerCyan (stocké comme cyan en base)
            }
            
            dto.setBlackPagesCount(tonerData.getBlackPagesCount());
            dto.setColorPagesCount(tonerData.getColorPagesCount());
            dto.setTotalPagesCount(tonerData.getTotalPagesCount());
            dto.setLowToner(tonerData.isLowToner());
            dto.setVeryLowToner(tonerData.isVeryLowToner());
        }
        
        return dto;
    }
}
