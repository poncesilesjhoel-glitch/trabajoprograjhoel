-- =====================================================
-- SATD - Sistema de Apoyo a la Toma de Decisiones
-- Esquema de base de datos (MySQL 8+ / MariaDB 10.4+)
-- =====================================================

CREATE DATABASE IF NOT EXISTS satd_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE satd_db;

-- Tabla roles
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE -- admin, analista, operador
);

-- Tabla usuarios
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol_id INT NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (rol_id) REFERENCES roles(id)
);

-- Tabla activos_criticos
CREATE TABLE activos_criticos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    sector ENUM('energia', 'banca', 'telecomunicaciones', 'hidrocarburos', 'salud') NOT NULL,
    descripcion TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla incidentes
CREATE TABLE incidentes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    tipo ENUM('ransomware', 'DDoS', 'phishing', 'intrusion_SCADA', 'desinformacion') NOT NULL,
    descripcion TEXT,
    probabilidad INT NOT NULL CHECK (probabilidad BETWEEN 1 AND 5),
    impacto INT NOT NULL CHECK (impacto BETWEEN 1 AND 5),
    nivel_riesgo ENUM('Bajo', 'Medio', 'Alto', 'Critico') NOT NULL,
    estado ENUM('activo', 'en_proceso', 'resuelto', 'cerrado') DEFAULT 'activo',
    sector_afectado ENUM('energia', 'banca', 'telecomunicaciones', 'hidrocarburos', 'salud') NOT NULL,
    activo_id INT,
    usuario_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (activo_id) REFERENCES activos_criticos(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Tabla decisiones
CREATE TABLE decisiones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    incidente_id INT NOT NULL,
    usuario_id INT NOT NULL,
    decision_texto TEXT NOT NULL,
    justificacion TEXT NOT NULL,
    accion_tomada VARCHAR(200) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (incidente_id) REFERENCES incidentes(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Tabla bitacora
CREATE TABLE bitacora (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    accion VARCHAR(200) NOT NULL,
    detalle TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Indices utiles para filtros y busquedas
CREATE INDEX idx_incidentes_estado ON incidentes(estado);
CREATE INDEX idx_incidentes_sector ON incidentes(sector_afectado);
CREATE INDEX idx_incidentes_riesgo ON incidentes(nivel_riesgo);
CREATE INDEX idx_decisiones_incidente ON decisiones(incidente_id);
CREATE INDEX idx_bitacora_usuario ON bitacora(usuario_id);
