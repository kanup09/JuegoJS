CREATE DATABASE IF NOT EXISTS abismo_de_los_ecos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE abismo_de_los_ecos;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  esencia_oscura INT NOT NULL DEFAULT 0,
  piso_maximo INT NOT NULL DEFAULT 1,
  mejora_hp INT NOT NULL DEFAULT 0,
  mejora_ataque INT NOT NULL DEFAULT 0,
  mejora_oro INT NOT NULL DEFAULT 0,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS catalogo_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  tipo ENUM('arma', 'armadura', 'pocion', 'reliquia') NOT NULL,
  valor_efecto INT NOT NULL,
  rareza ENUM('comun', 'raro', 'maldito') NOT NULL,
  precio_base INT NOT NULL
);

CREATE TABLE IF NOT EXISTS partidas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  piso_actual INT NOT NULL DEFAULT 1,
  hp_actual INT NOT NULL,
  hp_max INT NOT NULL,
  ataque_base INT NOT NULL,
  defensa_base INT NOT NULL,
  oro INT NOT NULL DEFAULT 0,
  estado ENUM('activa', 'muerta', 'victoria') NOT NULL DEFAULT 'activa',
  tipo_sala ENUM('combate', 'evento', 'mercader', 'tumba') NOT NULL,
  datos_sala JSON NOT NULL,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_partidas_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  INDEX idx_partidas_usuario_estado (usuario_id, estado),
  INDEX idx_partidas_piso (piso_actual)
);

CREATE TABLE IF NOT EXISTS inventario_partida (
  id INT AUTO_INCREMENT PRIMARY KEY,
  partida_id INT NOT NULL,
  item_id INT NOT NULL,
  equipado BOOLEAN NOT NULL DEFAULT FALSE,
  cantidad INT NOT NULL DEFAULT 1,
  CONSTRAINT fk_inventario_partida
    FOREIGN KEY (partida_id) REFERENCES partidas(id) ON DELETE CASCADE,
  CONSTRAINT fk_inventario_item
    FOREIGN KEY (item_id) REFERENCES catalogo_items(id),
  INDEX idx_inventario_partida_item (partida_id, item_id)
);

CREATE TABLE IF NOT EXISTS tumbas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_caido_id INT NOT NULL,
  piso INT NOT NULL,
  epitafio VARCHAR(140) NOT NULL,
  poder_espectro INT NOT NULL,
  item_botin_id INT NULL,
  saqueada BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tumbas_usuario
    FOREIGN KEY (usuario_caido_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_tumbas_item
    FOREIGN KEY (item_botin_id) REFERENCES catalogo_items(id) ON DELETE SET NULL,
  INDEX idx_tumbas_piso_saqueada (piso, saqueada, usuario_caido_id)
);
