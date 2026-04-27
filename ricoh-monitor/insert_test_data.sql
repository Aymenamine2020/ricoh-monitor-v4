-- 1. Insérer quelques imprimantes (liées au site avec id = 1)
INSERT INTO `printers` (`created_at`, `ip_address`, `mac_address`, `model`, `name`, `status`, `updated_at`, `site_id`) VALUES
(NOW(), '192.168.1.30', '00:11:22:33:44:55', 'Ricoh IM C2000', 'Compta', 'idle', NOW(), 1),
(NOW(), '192.168.1.31', '00:11:22:33:44:56', 'Ricoh MP C3004', 'Direction', 'printing', NOW(), 1),
(NOW(), '192.168.1.32', '00:11:22:33:44:57', 'Ricoh MP 4055', 'RH', 'error', NOW(), 1),
(NOW(), '192.168.1.33', '00:11:22:33:44:58', 'Ricoh SP C360', 'Atelier', 'idle', NOW(), 1);

-- Récupération des IDs générés pour insérer les compteurs
-- On part du principe que c'est une table vide avec AUTO_INCREMENT qui démarre à 1

-- 2. Insérer des compteurs pour l'imprimante 1 (Compta)
INSERT INTO `counters` (`bw_count`, `collected_at`, `color_count`, `toner_black`, `toner_cyan`, `toner_magenta`, `toner_yellow`, `total_count`, `printer_id`) VALUES
(8200, DATE_SUB(NOW(), INTERVAL 1 DAY), 1400, 50, 65, 75, 60, 9600, 1),
(8230, NOW(), 1450, 45, 60, 70, 55, 9680, 1);

-- 3. Insérer des compteurs pour l'imprimante 2 (Direction)
INSERT INTO `counters` (`bw_count`, `collected_at`, `color_count`, `toner_black`, `toner_cyan`, `toner_magenta`, `toner_yellow`, `total_count`, `printer_id`) VALUES
(12300, DATE_SUB(NOW(), INTERVAL 1 DAY), 3100, 85, 80, 90, 95, 15400, 2),
(12450, NOW(), 3210, 80, 75, 85, 90, 15660, 2);

-- 4. Insérer des compteurs pour l'imprimante 3 (RH - Imprimante N&B, pas de couleur)
INSERT INTO `counters` (`bw_count`, `collected_at`, `color_count`, `toner_black`, `toner_cyan`, `toner_magenta`, `toner_yellow`, `total_count`, `printer_id`) VALUES
(5050, DATE_SUB(NOW(), INTERVAL 1 DAY), 0, 20, 0, 0, 0, 5050, 3),
(5100, NOW(), 0, 15, 0, 0, 0, 5100, 3);

-- 5. Insérer des compteurs pour l'imprimante 4 (Atelier)
INSERT INTO `counters` (`bw_count`, `collected_at`, `color_count`, `toner_black`, `toner_cyan`, `toner_magenta`, `toner_yellow`, `total_count`, `printer_id`) VALUES
(2200, DATE_SUB(NOW(), INTERVAL 1 DAY), 750, 15, 15, 20, 25, 2950, 4),
(2300, NOW(), 800, 10, 10, 15, 20, 3100, 4);
