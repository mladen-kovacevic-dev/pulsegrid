-- ============================================================
--  PulseGrid — Distribuirana platforma za organizaciju esports turnira
--  Šema baze podataka | Kontrolna tačka 1
-- ============================================================

CREATE DATABASE IF NOT EXISTS project_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE project_db;

-- ------------------------------------------------------------
-- 1. KORISNICI
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id           INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
  username     VARCHAR(40)     NOT NULL UNIQUE,
  email        VARCHAR(120)    NOT NULL UNIQUE,
  password_hash VARCHAR(255)    NOT NULL,
  role         ENUM('user','admin') DEFAULT 'user',
  is_active     TINYINT(1)      DEFAULT 1,
  created_at    DATETIME        DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  full_name     VARCHAR(100)    NULL,
  avatar        MEDIUMTEXT      NULL,
  
  CONSTRAINT chk_username CHECK (CHAR_LENGTH(username) >= 3)
);

-- ------------------------------------------------------------
-- 2. KATALOG IGARA
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS games (
  id                   INT UNSIGNED   AUTO_INCREMENT PRIMARY KEY,
  name                 VARCHAR(120)   NOT NULL UNIQUE,
  logo                 TEXT           NULL,
  genre                VARCHAR(60)    NULL,
  max_players_per_team TINYINT UNSIGNED NOT NULL DEFAULT 5,
  created_at           DATETIME       DEFAULT CURRENT_TIMESTAMP,
  updated_at           DATETIME       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT chk_max_players CHECK (max_players_per_team >= 1)
);

-- ------------------------------------------------------------
-- 3. TIMOVI
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS teams (
  id          INT UNSIGNED   AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(80)    NOT NULL,
  tag         VARCHAR(6)     NOT NULL UNIQUE,
  logo        TEXT           NULL,
  description TEXT           NULL,
  created_by  INT UNSIGNED   NOT NULL,
  created_at  DATETIME       DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_teams_creator FOREIGN KEY (created_by) REFERENCES users(id),
  CONSTRAINT chk_team_name    CHECK (CHAR_LENGTH(name) BETWEEN 2 AND 80),
  CONSTRAINT chk_team_tag     CHECK (CHAR_LENGTH(tag)  BETWEEN 2 AND 6)
);

-- ------------------------------------------------------------
-- M:N RELACIJA 1 — Igrači ↔ Timovi
-- Vezna tabela: team_members
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS team_members (
  user_id   INT UNSIGNED   NOT NULL,
  team_id   INT UNSIGNED   NOT NULL,
  role      ENUM('captain','member') NOT NULL DEFAULT 'member',
  joined_at DATETIME       DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (user_id, team_id),
  CONSTRAINT fk_tm_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_tm_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- 4. POZIVNICE ZA TIM
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS team_invitations (
  id           INT UNSIGNED   AUTO_INCREMENT PRIMARY KEY,
  team_id      INT UNSIGNED   NOT NULL,
  invited_by   INT UNSIGNED   NOT NULL,
  invited_user INT UNSIGNED   NOT NULL,
  status       ENUM('pending','accepted','declined') DEFAULT 'pending',
  created_at   DATETIME       DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_inv_team  FOREIGN KEY (team_id)      REFERENCES teams(id) ON DELETE CASCADE,
  CONSTRAINT fk_inv_by    FOREIGN KEY (invited_by)   REFERENCES users(id),
  CONSTRAINT fk_inv_user  FOREIGN KEY (invited_user) REFERENCES users(id),
  CONSTRAINT uq_invitation UNIQUE (team_id, invited_user),
  CONSTRAINT chk_no_self_invite CHECK (invited_by <> invited_user)
);

-- ------------------------------------------------------------
-- 5. TURNIRI
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tournaments (
  id                    INT UNSIGNED   AUTO_INCREMENT PRIMARY KEY,
  game_id               INT UNSIGNED   NOT NULL,
  name                  VARCHAR(120)   NOT NULL,
  format                ENUM('single_elimination','double_elimination','round_robin') NOT NULL,
  max_teams             SMALLINT UNSIGNED NOT NULL DEFAULT 8,
  registration_deadline DATETIME       NOT NULL,
  start_date            DATETIME       NOT NULL,
  prize_pool            DECIMAL(12,2)  NULL DEFAULT 0.00,
  status                ENUM('upcoming','registration_open','registration_closed','ongoing','completed','cancelled')
                        NOT NULL DEFAULT 'upcoming',
  created_at            DATETIME       DEFAULT CURRENT_TIMESTAMP,
  updated_at            DATETIME       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_tournament_game FOREIGN KEY (game_id) REFERENCES games(id),
  CONSTRAINT chk_tournament_name CHECK (CHAR_LENGTH(name) BETWEEN 3 AND 120),
  CONSTRAINT chk_max_teams      CHECK (max_teams >= 4 AND max_teams <= 256),
  CONSTRAINT chk_dates          CHECK (registration_deadline < start_date)
);

-- ------------------------------------------------------------
-- M:N RELACIJA 2 — Timovi ↔ Turniri
-- Vezna tabela: tournament_registrations
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tournament_registrations (
  team_id         INT UNSIGNED   NOT NULL,
  tournament_id   INT UNSIGNED   NOT NULL,
  registered_at   DATETIME       DEFAULT CURRENT_TIMESTAMP,
  status          ENUM('pending','confirmed','disqualified') NOT NULL DEFAULT 'pending',
  seed            SMALLINT UNSIGNED NULL,

  PRIMARY KEY (team_id, tournament_id),
  CONSTRAINT fk_tr_team       FOREIGN KEY (team_id)       REFERENCES teams(id)       ON DELETE CASCADE,
  CONSTRAINT fk_tr_tournament FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
  CONSTRAINT chk_seed_positive CHECK (seed IS NULL OR seed >= 1)
);

-- ------------------------------------------------------------
-- 6. MEČEVI
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS matches (
  id            INT UNSIGNED   AUTO_INCREMENT PRIMARY KEY,
  tournament_id INT UNSIGNED   NOT NULL,
  team1_id      INT UNSIGNED   NOT NULL,
  team2_id      INT UNSIGNED   NOT NULL,
  round         TINYINT UNSIGNED NOT NULL DEFAULT 1,
  score         VARCHAR(20)    NULL,
  status        ENUM('scheduled','ongoing','completed') NOT NULL DEFAULT 'scheduled',
  winner_id     INT UNSIGNED   NULL,
  scheduled_at  DATETIME       NULL,
  created_at    DATETIME       DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_match_tournament FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
  CONSTRAINT fk_match_team1      FOREIGN KEY (team1_id)      REFERENCES teams(id),
  CONSTRAINT fk_match_team2      FOREIGN KEY (team2_id)      REFERENCES teams(id),
  CONSTRAINT fk_match_winner     FOREIGN KEY (winner_id)     REFERENCES teams(id),
  CONSTRAINT chk_teams_different CHECK (team1_id <> team2_id),
  CONSTRAINT chk_winner_valid CHECK (winner_id IS NULL OR winner_id IN (team1_id, team2_id)),
  CONSTRAINT chk_completed_has_winner CHECK (status <> 'completed' OR winner_id IS NOT NULL)
);

-- ------------------------------------------------------------
-- M:N RELACIJA 3 — Igrači ↔ Mečevi
-- Vezna tabela: match_players
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS match_players (
  user_id           INT UNSIGNED NOT NULL,
  match_id          INT UNSIGNED NOT NULL,
  team_id           INT UNSIGNED NOT NULL,
  performance_notes TEXT         NULL,

  PRIMARY KEY (user_id, match_id),
  CONSTRAINT fk_mp_user  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
  CONSTRAINT fk_mp_match FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
  CONSTRAINT fk_mp_team  FOREIGN KEY (team_id)  REFERENCES teams(id),
  CONSTRAINT fk_mp_team_member
  FOREIGN KEY (user_id, team_id)
  REFERENCES team_members(user_id, team_id)
  ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- M:N RELACIJA 4 — Igrači ↔ Turniri (praćenje / watchlist)
-- Vezna tabela: user_watchlist
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_watchlist (
  user_id       INT UNSIGNED NOT NULL,
  tournament_id INT UNSIGNED NOT NULL,
  added_at      DATETIME     DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (user_id, tournament_id),
  CONSTRAINT fk_wl_user       FOREIGN KEY (user_id)       REFERENCES users(id)       ON DELETE CASCADE,
  CONSTRAINT fk_wl_tournament FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- 7. AUDIT LOG
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_log (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NULL,
  action     VARCHAR(80)  NOT NULL,
  entity     VARCHAR(40)  NULL,
  entity_id  INT UNSIGNED NULL,
  meta       JSON         NULL,
  ip_address VARCHAR(45)  NULL,
  created_at DATETIME     DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================================
--  Indeksi za optimizaciju čestih upita
-- ============================================================
CREATE INDEX idx_teams_created_by          ON teams(created_by);
CREATE INDEX idx_team_members_team         ON team_members(team_id);
CREATE INDEX idx_team_members_user         ON team_members(user_id);
CREATE INDEX idx_tournaments_game          ON tournaments(game_id);
CREATE INDEX idx_tournaments_status        ON tournaments(status);
CREATE INDEX idx_tournament_reg_tournament ON tournament_registrations(tournament_id);
CREATE INDEX idx_matches_tournament        ON matches(tournament_id);
CREATE INDEX idx_matches_status            ON matches(status);
CREATE INDEX idx_match_players_match       ON match_players(match_id);
CREATE INDEX idx_watchlist_user            ON user_watchlist(user_id);
CREATE INDEX idx_audit_log_user            ON audit_log(user_id);
CREATE INDEX idx_audit_log_created         ON audit_log(created_at);
