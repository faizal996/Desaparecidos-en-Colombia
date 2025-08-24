-- Base de datos para Desaparecidos en Colombia
-- Compatible con XAMPP/phpMyAdmin

-- Crear la base de datos
CREATE DATABASE IF NOT EXISTS desaparecidos_colombia CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE desaparecidos_colombia;

-- Tabla de personas desaparecidas
CREATE TABLE personas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(255) NOT NULL,
    edad INT NOT NULL,
    genero ENUM('masculino', 'femenino', 'otro') NOT NULL,
    estatura INT NULL COMMENT 'Estatura en centímetros',
    complexion ENUM('delgado', 'normal', 'robusto', 'obeso') NOT NULL,
    tez ENUM('blanca', 'morena', 'trigueña', 'negra', 'indigena') NOT NULL,
    cabello ENUM('negro', 'castaño', 'rubio', 'pelirrojo', 'canoso', 'calvo') NULL,
    
    -- Ubicación
    departamento_origen VARCHAR(100) NOT NULL,
    departamento_desaparicion VARCHAR(100) NOT NULL,
    fecha_desaparicion DATE NOT NULL,
    
    -- Descripción
    vestimenta TEXT NOT NULL,
    senales TEXT NULL COMMENT 'Señas particulares: cicatrices, tatuajes, etc.',
    descripcion TEXT NOT NULL,
    
    -- Información del familiar
    nombre_familiar VARCHAR(255) NOT NULL,
    telefono_familiar VARCHAR(20) NOT NULL,
    email_familiar VARCHAR(255) NULL,
    parentesco ENUM('padre', 'madre', 'hermano', 'hijo', 'conyuge', 'abuelo', 'tio', 'primo', 'amigo', 'otro') NOT NULL,
    
    -- Archivos y estado
    foto_url VARCHAR(500) NULL,
    estado ENUM('desaparecido', 'encontrado', 'inactivo') DEFAULT 'desaparecido',
    fecha_reporte TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_encontrado TIMESTAMP NULL,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Índices para búsquedas
    INDEX idx_nombre (nombre),
    INDEX idx_departamento_origen (departamento_origen),
    INDEX idx_departamento_desaparicion (departamento_desaparicion),
    INDEX idx_fecha_desaparicion (fecha_desaparicion),
    INDEX idx_estado (estado),
    INDEX idx_edad (edad),
    INDEX idx_genero (genero)
);

-- Tabla de testimonios/avistamientos
CREATE TABLE testimonios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    persona_id INT NOT NULL,
    ubicacion VARCHAR(255) NOT NULL COMMENT 'Lugar donde se vio a la persona',
    fecha DATE NOT NULL COMMENT 'Fecha del avistamiento',
    descripcion TEXT NOT NULL COMMENT 'Descripción del avistamiento',
    
    -- Información del testigo
    nombre_testigo VARCHAR(255) NOT NULL,
    telefono_testigo VARCHAR(20) NOT NULL,
    email_testigo VARCHAR(255) NULL,
    
    -- Metadata
    fecha_testimonio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    verificado BOOLEAN DEFAULT FALSE,
    activo BOOLEAN DEFAULT TRUE,
    
    -- Relación con personas
    FOREIGN KEY (persona_id) REFERENCES personas(id) ON DELETE CASCADE,
    
    -- Índices
    INDEX idx_persona_id (persona_id),
    INDEX idx_fecha (fecha),
    INDEX idx_ubicacion (ubicacion),
    INDEX idx_fecha_testimonio (fecha_testimonio)
);

-- Tabla de departamentos (para referencia y validación)
CREATE TABLE departamentos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    codigo VARCHAR(10) NOT NULL UNIQUE,
    region VARCHAR(50) NOT NULL,
    activo BOOLEAN DEFAULT TRUE
);

-- Insertar departamentos de Colombia
INSERT INTO departamentos (nombre, codigo, region) VALUES
('Amazonas', 'AMA', 'Amazonía'),
('Antioquia', 'ANT', 'Andina'),
('Arauca', 'ARA', 'Orinoquía'),
('Atlántico', 'ATL', 'Caribe'),
('Bolívar', 'BOL', 'Caribe'),
('Boyacá', 'BOY', 'Andina'),
('Caldas', 'CAL', 'Andina'),
('Caquetá', 'CAQ', 'Amazonía'),
('Casanare', 'CAS', 'Orinoquía'),
('Cauca', 'CAU', 'Pacífica'),
('Cesar', 'CES', 'Caribe'),
('Chocó', 'CHO', 'Pacífica'),
('Córdoba', 'COR', 'Caribe'),
('Cundinamarca', 'CUN', 'Andina'),
('Guainía', 'GUA', 'Amazonía'),
('Guaviare', 'GUV', 'Amazonía'),
('Huila', 'HUI', 'Andina'),
('La Guajira', 'LAG', 'Caribe'),
('Magdalena', 'MAG', 'Caribe'),
('Meta', 'MET', 'Orinoquía'),
('Nariño', 'NAR', 'Pacífica'),
('Norte de Santander', 'NSA', 'Andina'),
('Putumayo', 'PUT', 'Amazonía'),
('Quindío', 'QUI', 'Andina'),
('Risaralda', 'RIS', 'Andina'),
('San Andrés y Providencia', 'SAP', 'Insular'),
('Santander', 'SAN', 'Andina'),
('Sucre', 'SUC', 'Caribe'),
('Tolima', 'TOL', 'Andina'),
('Valle del Cauca', 'VAC', 'Pacífica'),
('Vaupés', 'VAU', 'Amazonía'),
('Vichada', 'VIC', 'Orinoquía');

-- Tabla de usuarios administradores (opcional para futuras funcionalidades)
CREATE TABLE usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    rol ENUM('admin', 'moderador', 'operador') DEFAULT 'operador',
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultimo_acceso TIMESTAMP NULL,
    
    INDEX idx_email (email),
    INDEX idx_rol (rol)
);

-- Tabla de configuración del sistema
CREATE TABLE configuracion (
    id INT PRIMARY KEY AUTO_INCREMENT,
    clave VARCHAR(100) NOT NULL UNIQUE,
    valor TEXT,
    descripcion TEXT,
    tipo ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string',
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insertar configuraciones básicas
INSERT INTO configuracion (clave, valor, descripcion, tipo) VALUES
('sitio_nombre', 'Desaparecidos Colombia', 'Nombre del sitio web', 'string'),
('email_contacto', 'contacto@desaparecidos.gov.co', 'Email de contacto principal', 'string'),
('telefono_emergencia', '123', 'Número de emergencia', 'string'),
('max_file_size', '5242880', 'Tamaño máximo de archivo en bytes (5MB)', 'number'),
('testimonios_requieren_aprobacion', 'false', 'Si los testimonios requieren aprobación antes de mostrarse', 'boolean');

-- Tabla de logs/auditoría (opcional)
CREATE TABLE logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tabla_afectada VARCHAR(50),
    registro_id INT,
    accion ENUM('INSERT', 'UPDATE', 'DELETE'),
    datos_anteriores JSON NULL,
    datos_nuevos JSON NULL,
    ip_usuario VARCHAR(45),
    user_agent TEXT,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_tabla_registro (tabla_afectada, registro_id),
    INDEX idx_fecha (fecha)
);

-- Vista para estadísticas rápidas
CREATE VIEW estadisticas_generales AS
SELECT 
    (SELECT COUNT(*) FROM personas WHERE estado = 'desaparecido') as total_desaparecidos,
    (SELECT COUNT(*) FROM personas WHERE estado = 'encontrado') as total_encontrados,
    (SELECT COUNT(*) FROM testimonios WHERE activo = TRUE) as total_testimonios,
    (SELECT COUNT(*) FROM personas WHERE fecha_reporte >= DATE_SUB(NOW(), INTERVAL 30 DAY)) as reportes_ultimo_mes,
    (SELECT COUNT(*) FROM testimonios WHERE fecha_testimonio >= DATE_SUB(NOW(), INTERVAL 30 DAY)) as testimonios_ultimo_mes;

-- Vista para reportes por departamento
CREATE VIEW reportes_por_departamento AS
SELECT 
    departamento_desaparicion as departamento,
    COUNT(*) as total_casos,
    COUNT(CASE WHEN estado = 'desaparecido' THEN 1 END) as casos_activos,
    COUNT(CASE WHEN estado = 'encontrado' THEN 1 END) as casos_resueltos,
    AVG(edad) as edad_promedio
FROM personas 
GROUP BY departamento_desaparicion
ORDER BY total_casos DESC;

-- Procedimiento almacenado para búsqueda avanzada
DELIMITER //
CREATE PROCEDURE BuscarPersonas(
    IN p_nombre VARCHAR(255),
    IN p_departamento VARCHAR(100),
    IN p_edad_min INT,
    IN p_edad_max INT,
    IN p_genero VARCHAR(20),
    IN p_limite INT
)
BEGIN
    SET @sql = 'SELECT * FROM personas WHERE estado = "desaparecido"';
    
    IF p_nombre IS NOT NULL AND p_nombre != '' THEN
        SET @sql = CONCAT(@sql, ' AND nombre LIKE "%', p_nombre, '%"');
    END IF;
    
    IF p_departamento IS NOT NULL AND p_departamento != '' THEN
        SET @sql = CONCAT(@sql, ' AND (departamento_origen = "', p_departamento, '" OR departamento_desaparicion = "', p_departamento, '")');
    END IF;
    
    IF p_edad_min IS NOT NULL THEN
        SET @sql = CONCAT(@sql, ' AND edad >= ', p_edad_min);
    END IF;
    
    IF p_edad_max IS NOT NULL THEN
        SET @sql = CONCAT(@sql, ' AND edad <= ', p_edad_max);
    END IF;
    
    IF p_genero IS NOT NULL AND p_genero != '' THEN
        SET @sql = CONCAT(@sql, ' AND genero = "', p_genero, '"');
    END IF;
    
    SET @sql = CONCAT(@sql, ' ORDER BY fecha_reporte DESC LIMIT ', IFNULL(p_limite, 50));
    
    PREPARE stmt FROM @sql;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
END //
DELIMITER ;

-- Triggers para auditoría automática
DELIMITER //

-- Trigger para INSERT en personas
CREATE TRIGGER personas_insert_log AFTER INSERT ON personas
FOR EACH ROW
BEGIN
    INSERT INTO logs (tabla_afectada, registro_id, accion, datos_nuevos, fecha)
    VALUES ('personas', NEW.id, 'INSERT', JSON_OBJECT(
        'nombre', NEW.nombre,
        'edad', NEW.edad,
        'departamento_desaparicion', NEW.departamento_desaparicion,
        'estado', NEW.estado
    ), NOW());
END //

-- Trigger para UPDATE en personas
CREATE TRIGGER personas_update_log AFTER UPDATE ON personas
FOR EACH ROW
BEGIN
    INSERT INTO logs (tabla_afectada, registro_id, accion, datos_anteriores, datos_nuevos, fecha)
    VALUES ('personas', NEW.id, 'UPDATE', 
        JSON_OBJECT('estado_anterior', OLD.estado),
        JSON_OBJECT('estado_nuevo', NEW.estado),
        NOW());
END //

DELIMITER ;

-- Índices adicionales para optimización
CREATE INDEX idx_personas_busqueda ON personas(nombre, departamento_desaparicion, edad, estado);
CREATE INDEX idx_testimonios_persona_fecha ON testimonios(persona_id, fecha_testimonio);

-- Insertar datos de ejemplo (opcional para testing)
INSERT INTO personas (
    nombre, edad, genero, estatura, complexion, tez, cabello,
    departamento_origen, departamento_desaparicion, fecha_desaparicion,
    vestimenta, senales, descripcion, nombre_familiar, telefono_familiar,
    email_familiar, parentesco, estado
) VALUES 
(
    'María Rodríguez García', 25, 'femenino', 165, 'normal', 'morena', 'negro',
    'cundinamarca', 'cundinamarca', '2024-01-15',
    'Jeans azules, camiseta blanca con rayas rojas, tenis blancos',
    'Cicatriz pequeña en la mejilla izquierda, lunar en el cuello',
    'Desapareció cuando salía del trabajo en el centro de Bogotá',
    'Carlos Rodríguez', '3101234567',
    'carlos.rodriguez@email.com', 'padre', 'desaparecido'
),
(
    'Juan Carlos Pérez', 34, 'masculino', 175, 'robusto', 'trigueña', 'castaño',
    'antioquia', 'antioquia', '2024-02-20',
    'Pantalón negro, camisa a cuadros azul y blanco, botas cafés',
    'Tatuaje de águila en el brazo derecho',
    'Salió de su casa en Medellín y no regresó',
    'Ana Pérez', '3009876543',
    NULL, 'conyuge', 'desaparecido'
);

-- Comentarios finales
-- Este script crea una base de datos completa para el sistema de personas desaparecidas
-- Incluye tablas principales, índices para optimización, vistas para reportes,
-- procedimientos almacenados y triggers para auditoría
-- 
-- Para usar en XAMPP:
-- 1. Abre phpMyAdmin
-- 2. Crea una nueva base de datos llamada 'desaparecidos_colombia'
-- 3. Importa este archivo SQL
-- 4. Configura las credenciales en el archivo .env del proyecto Node.js