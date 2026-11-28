USE project_db;

-- Admin korisnik (lozinka: Admin123!)
INSERT IGNORE INTO users (username, email, password_hash, role) VALUES
('admin', 'admin@pulsegrid.com', '$2b$12$irvmiRI5b227AdNG5wrDy.jvlHKnn/.5.2K7qN5DGbvEcXn/BQp7.', 'admin');

-- Obicni korisnici (lozinka: User1234!)
INSERT IGNORE INTO users (username, email, password_hash, role) VALUES
('igrac1', 'igrac1@pulsegrid.com', '$2b$12$xbKn29XLozNYok6SQaX21ucHTudEQJxEz5hdRjj6DijkEcxTG89ji', 'user'),
('igrac2', 'igrac2@pulsegrid.com', '$2b$12$xbKn29XLozNYok6SQaX21ucHTudEQJxEz5hdRjj6DijkEcxTG89ji', 'user');

-- Igre
INSERT IGNORE INTO games (name, genre, max_players_per_team) VALUES
('League of Legends', 'MOBA', 5),
('Valorant', 'FPS', 5),
('CS2', 'FPS', 5),
('Dota 2', 'MOBA', 5);

-- Timovi
INSERT IGNORE INTO teams (name, tag, description, created_by) VALUES
('Team Alpha', 'ALPHA', 'Profesionalni esports tim', 1),
('Team Beta', 'BETA', 'Amaterski tim', 2),
('Team Gamma', 'GAMMA', 'Competitive tim', 3);

-- Clanovi timova
INSERT IGNORE INTO team_members (team_id, user_id, role) VALUES
(1, 1, 'captain'),
(2, 2, 'captain'),
(3, 3, 'captain'),
(1, 2, 'member');

-- Turniri
INSERT IGNORE INTO tournaments (game_id, name, format, max_teams, registration_deadline, start_date, prize_pool, status) VALUES
(1, 'LoL Spring Cup 2026', 'single_elimination', 8, '2026-06-01 23:59:00', '2026-06-05 12:00:00', 5000, 'registration_open'),
(2, 'Valorant Open 2026', 'double_elimination', 16, '2026-06-15 23:59:00', '2026-06-20 12:00:00', 10000, 'upcoming'),
(3, 'CS2 Championship', 'round_robin', 8, '2026-05-30 23:59:00', '2026-06-03 12:00:00', 3000, 'registration_open');

-- Prijave timova na turnire
INSERT IGNORE INTO tournament_registrations (team_id, tournament_id, status) VALUES
(1, 1, 'confirmed'),
(2, 1, 'confirmed'),
(3, 1, 'pending'),
(1, 3, 'confirmed'),
(2, 3, 'confirmed');