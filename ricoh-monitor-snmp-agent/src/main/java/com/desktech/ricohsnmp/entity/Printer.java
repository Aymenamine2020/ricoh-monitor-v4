package com.desktech.ricohsnmp.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Entité représentant une imprimante Ricoh
 */
@Entity
@Table(name = "printers")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Printer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ip_address", nullable = false, unique = true)
    private String ipAddress;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "model")
    private String model;

    @Column(name = "mac_address")
    private String macAddress;

    @Column(name = "status")
    private String status; // "idle", "printing", "error"

    @Column(name = "serial_number")
    private String serialNumber;

    @Column(name = "location")
    private String location;

    @Column(name = "site")
    private String site;

    @Column(name = "last_seen")
    private LocalDateTime lastSeen;

    @Column(name = "site_id")
    private Long siteId;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "printer", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<TonerData> tonerDataList;

    public TonerData getTonerData() {
        if (tonerDataList != null && !tonerDataList.isEmpty()) {
            // Pour l'instant, on retourne la dernière entrée ajoutée ou la première
            return tonerDataList.get(0);
        }
        return null;
    }
}
