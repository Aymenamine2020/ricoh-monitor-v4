package com.desktech.ricohmonitor.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "counters")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Counter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "printer_id", nullable = false)
    @ToString.Exclude
    private Printer printer;

    @Column(name = "bw_count")
    @Builder.Default
    private Integer bwCount = 0;          // Compteur Noir & Blanc

    @Column(name = "color_count")
    @Builder.Default
    private Integer colorCount = 0;       // Compteur Couleur

    @Column(name = "total_count")
    @Builder.Default
    private Integer totalCount = 0;       // Total pages

    @Column(name = "toner_black")
    @Builder.Default
    private Integer tonerBlack = 0;       // Niveau toner noir (%)

    @Column(name = "toner_cyan")
    @Builder.Default
    private Integer tonerCyan = 0;

    @Column(name = "toner_magenta")
    @Builder.Default
    private Integer tonerMagenta = 0;

    @Column(name = "toner_yellow")
    @Builder.Default
    private Integer tonerYellow = 0;

    @Column(name = "collected_at")
    @Builder.Default
    private LocalDateTime collectedAt = LocalDateTime.now();
}
