-- =====================================================
-- SATD - Datos de ejemplo (seed)
-- Ejecutar despues de schema.sql
--
-- Credenciales de prueba:
--   admin@satd.local    / Admin123!     (rol admin)
--   analista@satd.local / Analista123!  (rol analista)
--   operador@satd.local / Operador123!  (rol operador)
--
-- Matriz de riesgo (probabilidad x impacto):
--   1-4 Bajo | 5-9 Medio | 10-16 Alto | 17-25 Critico
-- =====================================================

USE satd_db;

INSERT INTO roles (nombre) VALUES
('admin'),
('analista'),
('operador');

INSERT INTO usuarios (nombre, email, password, rol_id) VALUES
('Administrador SATD', 'admin@satd.local', '$2a$10$gIGdf0ALbURNfQjWfXARUOLisvbnLC6WHfcMaPmDIgOeOp1iPhbIK', 1),
('Ana Analista', 'analista@satd.local', '$2a$10$MrY9iwBM4ODWLi.wOVhe2.5CPzJaN79lluJ3mKXXyGXGVWdYitTxe', 2),
('Omar Operador', 'operador@satd.local', '$2a$10$dEF4hyJFVverC135a5cOoePyoXMtLyGms.CyA5Du4YiHlY3pK1fUC', 3);

INSERT INTO activos_criticos (nombre, sector, descripcion) VALUES
('Red de Distribución Eléctrica Nacional', 'energia', 'Infraestructura de transmisión y distribución eléctrica con sistemas SCADA asociados.'),
('Plataforma de Banca en Línea', 'banca', 'Portal transaccional de banca personal y empresarial de alcance nacional.'),
('Backbone de Fibra Óptica', 'telecomunicaciones', 'Troncal principal de comunicaciones del país y nodos de interconexión.'),
('Oleoducto Principal', 'hidrocarburos', 'Sistema de transporte de crudo con estaciones de bombeo automatizadas.'),
('Sistema de Gestión Hospitalaria', 'salud', 'Historia clínica electrónica y sistemas de soporte vital conectados en red.'),
('Centro de Datos SCADA', 'energia', 'Centro de control y adquisición de datos para la red energética.');

INSERT INTO incidentes
(titulo, tipo, descripcion, probabilidad, impacto, nivel_riesgo, estado, sector_afectado, activo_id, usuario_id) VALUES
('Ransomware en red hospitalaria', 'ransomware',
 'Cifrado de servidores de historia clínica detectado en el hospital regional. Se exige rescate en criptomonedas.',
 4, 5, 'Critico', 'activo', 'salud', 5, 2),
('DDoS contra banca en línea', 'DDoS',
 'Ataque volumétrico sostenido contra la plataforma transaccional. Latencia elevada y caídas intermitentes.',
 5, 4, 'Critico', 'en_proceso', 'banca', 2, 2),
('Intrusión SCADA en subestación eléctrica', 'intrusion_SCADA',
 'Accesos no autorizados al HMI de una subestación. Posible manipulación de consignas de control.',
 3, 5, 'Alto', 'activo', 'energia', 6, 2),
('Campaña de phishing a empleados telco', 'phishing',
 'Correos suplantando al área de TI para robo de credenciales VPN. 12 empleados reportaron el mensaje.',
 4, 3, 'Alto', 'en_proceso', 'telecomunicaciones', 3, 2),
('Desinformación sobre suministro de combustible', 'desinformacion',
 'Campaña coordinada en redes sociales anunciando desabastecimiento falso de hidrocarburos.',
 3, 3, 'Medio', 'activo', 'hidrocarburos', 4, 2),
('Phishing dirigido a ejecutivos bancarios', 'phishing',
 'Intento de whaling contra la alta gerencia del banco. Sin credenciales comprometidas confirmadas.',
 2, 3, 'Medio', 'resuelto', 'banca', 2, 2),
('DDoS menor a portal de salud pública', 'DDoS',
 'Ataque de baja intensidad al portal informativo del ministerio. Mitigado por el proveedor de CDN.',
 2, 2, 'Bajo', 'cerrado', 'salud', NULL, 2),
('Ransomware contenido en sistema de facturación', 'ransomware',
 'Cifrado limitado a un servidor de facturación aislado. Respaldos íntegros permitieron restauración.',
 2, 4, 'Medio', 'resuelto', 'energia', 1, 2);

INSERT INTO decisiones (incidente_id, usuario_id, decision_texto, justificacion, accion_tomada) VALUES
(1, 2,
 'Aislar el segmento hospitalario afectado y activar el plan de continuidad con historias clínicas en papel.',
 'Riesgo crítico (20/25) con impacto directo en la atención de pacientes. No se recomienda pagar el rescate.',
 'Aislamiento de red y activación de contingencia'),
(2, 1,
 'Contratar mitigación DDoS con el proveedor upstream y activar rate limiting en el balanceador.',
 'Ataque volumétrico activo (20/25) que compromete la disponibilidad del servicio financiero esencial.',
 'Mitigación upstream y rate limiting activados'),
(3, 2,
 'Segmentar la red OT/IT y auditar accesos al HMI antes de restablecer conectividad.',
 'Riesgo alto (15/25) sobre infraestructura crítica; la manipulación de consignas puede causar daño físico.',
 'Segmentación OT/IT y auditoría de accesos');

INSERT INTO bitacora (usuario_id, accion, detalle) VALUES
(1, 'Inicio de sesión', 'Usuario admin@satd.local autenticado'),
(2, 'Creación de incidente', 'Incidente #1 "Ransomware en red hospitalaria" (riesgo Critico)'),
(2, 'Registro de decisión', 'Decisión #1 sobre incidente #1: "Aislamiento de red y activación de contingencia"'),
(1, 'Registro de decisión', 'Decisión #2 sobre incidente #2: "Mitigación upstream y rate limiting activados"'),
(2, 'Cambio de estado de incidente', 'Incidente #2 pasó a estado "en_proceso"');
