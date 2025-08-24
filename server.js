// =======================================================
// 1. Módulos y configuración inicial
// =======================================================
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

console.log('🔍 Cargando dotenv...');
require('dotenv').config();

console.log('🔍 Cargando CloudinaryStorage...');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;

console.log('🔍 Cargando conexión a BD...');
let db;
try {
    db = require('./config/db'); 
    console.log('✅ Conexión a BD cargada correctamente');
} catch (dbError) {
    console.error('❌ Error cargando conexión a BD:', dbError);
}

console.log('🔍 Cargando controladores...');
let personaController, testimonioController;
try {
    personaController = require('./controllers/personaController');
    console.log('✅ PersonaController cargado correctamente');
    
    // Debug: Verificar que getEstadisticas existe
    console.log('🔍 DEBUG - Verificando getEstadisticas:', typeof personaController.getEstadisticas);
    if (typeof personaController.getEstadisticas !== 'function') {
        console.error('❌ DEBUG - getEstadisticas no es una función!');
    }
} catch (personaError) {
    console.error('❌ Error cargando PersonaController:', personaError);
}

try {
    testimonioController = require('./controllers/testimonioController');
    console.log('✅ TestimonioController cargado correctamente');
} catch (testimonioError) {
    console.error('❌ Error cargando TestimonioController:', testimonioError);
}

const app = express();
const PORT = process.env.PORT || 3000;

// =======================================================
// 2. Configuración de Cloudinary y Multer
// =======================================================
console.log('🔍 Configurando Cloudinary...');
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

console.log('🔍 Configurando middleware...');
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

console.log('🔍 Configurando multer...');
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'desaparecidos',
        allowed_formats: ['jpg', 'png', 'jpeg', 'gif'],
        public_id: (req, file) => 'persona-' + Date.now()
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }
});

// =======================================================
// 3. Rutas de la API (con controladores)
// =======================================================
console.log('🔍 Configurando rutas...');

// Middleware de logging para todas las peticiones
app.use((req, res, next) => {
    console.log(`🌍 PETICIÓN RECIBIDA: ${req.method} ${req.url} - ${new Date().toISOString()}`);
    next();
});

// Rutas de Personas
if (personaController) {
    console.log('🔍 Configurando ruta /api/estadisticas...');
    
    // Ruta con debug completo
    app.get('/api/estadisticas', (req, res, next) => {
        console.log('🎯 DEBUG - Petición recibida en /api/estadisticas');
        console.log('🔍 DEBUG - Tipo de getEstadisticas:', typeof personaController.getEstadisticas);
        console.log('🔍 DEBUG - PersonaController existe:', !!personaController);
        
        try {
            if (typeof personaController.getEstadisticas === 'function') {
                console.log('✅ DEBUG - Llamando a getEstadisticas...');
                personaController.getEstadisticas(req, res, next);
            } else {
                console.error('❌ DEBUG - getEstadisticas no es función');
                res.status(500).json({ 
                    error: 'getEstadisticas no está definida correctamente',
                    debug: {
                        type: typeof personaController.getEstadisticas,
                        controller: !!personaController
                    }
                });
            }
        } catch (error) {
            console.error('❌ DEBUG - Error al llamar getEstadisticas:', error);
            console.error('❌ DEBUG - Stack:', error.stack);
            next(error);
        }
    });

    app.post('/api/personas', upload.single('foto'), personaController.crearReporte);
    app.get('/api/personas/buscar', personaController.buscarPersonas);
    app.get('/api/personas/:id', personaController.getPersonaById);
} else {
    console.error('❌ PersonaController no está disponible, no se pueden configurar las rutas');
}

// Rutas de Testimonios
if (testimonioController) {
    app.post('/api/testimonios', testimonioController.createTestimonio);
    app.get('/api/testimonios', testimonioController.getTestimonios);
} else {
    console.error('❌ TestimonioController no está disponible');
}

// =======================================================
// 4. Manejo de errores
// =======================================================

// Middleware de errores de multer y generales
app.use((error, req, res, next) => {
    console.error('🚨 DEBUG - Error en middleware:', error);
    console.error('🚨 DEBUG - Stack completo:', error.stack);

    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'El archivo es demasiado grande. Máximo 5MB.' });
        }
    }

    // Devolver error detallado para depuración
    return res.status(500).json({
        error: error.message || 'Error interno del servidor',
        debug: {
            message: error.message,
            stack: error.stack
        }
    });
});

// Ruta 404
app.use((req, res) => {
    console.log(`🚨 DEBUG - Ruta no encontrada: ${req.method} ${req.url}`);
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// =======================================================
// 5. Inicio del servidor
// =======================================================
app.listen(PORT, () => {
    console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
    console.log('🔍 DEBUG - Estado de los controladores:');
    console.log(`   - PersonaController: ${personaController ? 'OK' : 'ERROR'}`);
    console.log(`   - TestimonioController: ${testimonioController ? 'OK' : 'ERROR'}`);
    console.log(`   - DB: ${db ? 'OK' : 'ERROR'}`);
    
    // Debug adicional - ESTO ES NUEVO Y DEBE APARECER
    if (personaController) {
        console.log('🔍 DEBUG - Funciones disponibles en PersonaController:');
        console.log(`   - crearReporte: ${typeof personaController.crearReporte}`);
        console.log(`   - getPersonaById: ${typeof personaController.getPersonaById}`);
        console.log(`   - buscarPersonas: ${typeof personaController.buscarPersonas}`);
        console.log(`   - getEstadisticas: ${typeof personaController.getEstadisticas}`);
        console.log('🔍 DEBUG - getEstadisticas función completa:', personaController.getEstadisticas ? 'SÍ EXISTE' : 'NO EXISTE');
    }
    
    console.log('🎯 DEBUG - Servidor listo para recibir peticiones a /api/estadisticas');
});