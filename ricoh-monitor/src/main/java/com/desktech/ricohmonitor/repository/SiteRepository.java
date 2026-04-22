// ===== SiteRepository.java =====
package com.desktech.ricohmonitor.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.desktech.ricohmonitor.entity.Site;

public interface SiteRepository extends JpaRepository<Site, Long> {
    Optional<Site> findByApiToken(String apiToken);
}
