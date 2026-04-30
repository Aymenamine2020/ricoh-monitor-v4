package com.desktech.ricohsnmp.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * Entité représentant les données de toner d'une imprimante
 */
@Entity
@Table(name = "toner_data")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TonerData {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "printer_id", nullable = false)
    private Printer printer;

    @Column(name = "toner_black")
    private Integer tonerBlack; // 0-100%

    @Column(name = "toner_cyan")
    private Integer tonerCyan; // 0-100%

    @Column(name = "toner_magenta")
    private Integer tonerMagenta; // 0-100%

    @Column(name = "toner_yellow")
    private Integer tonerYellow; // 0-100%

    @Column(name = "black_pages_count")
    private Long blackPagesCount;

    @Column(name = "color_pages_count")
    private Long colorPagesCount;

    @Column(name = "total_pages_count")
    private Long totalPagesCount;

    @Column(name = "drum_black_remaining")
    private Integer drumBlackRemaining; // 0-100%

    @Column(name = "drum_cyan_remaining")
    private Integer drumCyanRemaining; // 0-100%

    @Column(name = "drum_magenta_remaining")
    private Integer drumMagentaRemaining; // 0-100%

    @Column(name = "drum_yellow_remaining")
    private Integer drumYellowRemaining; // 0-100%

    @Column(name = "maintenance_kit_remaining")
    private Integer maintenanceKitRemaining; // 0-100%

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    // Méthodes utilitaires
    public boolean isLowToner() {
        return (tonerBlack != null && tonerBlack < 20) ||
               (tonerCyan != null && tonerCyan < 20) ||
               (tonerMagenta != null && tonerMagenta < 20) ||
               (tonerYellow != null && tonerYellow < 20);
    }

    public boolean isVeryLowToner() {
        return (tonerBlack != null && tonerBlack < 10) ||
               (tonerCyan != null && tonerCyan < 10) ||
               (tonerMagenta != null && tonerMagenta < 10) ||
               (tonerYellow != null && tonerYellow < 10);
    }
}
