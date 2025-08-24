// testimonioController.js
const db = require('../config/db');

const testimonioController = {
    // Crear un nuevo testimonio
    createTestimonio: async (req, res) => {
        try {
            const { persona_id, ubicacion, fecha, descripcion, nombre_testigo, telefono_testigo, email_testigo } = req.body;
            
            // Validación de campos obligatorios
            if (!persona_id || !ubicacion || !fecha || !descripcion || !nombre_testigo || !telefono_testigo) {
                return res.status(400).json({ error: 'Faltan campos obligatorios' });
            }

            const query = `
                INSERT INTO testimonios (
                    persona_id, ubicacion, fecha, descripcion, nombre_testigo, telefono_testigo, email_testigo
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
            `;

            const [result] = await db.query(query, [
                persona_id, ubicacion, fecha, descripcion, nombre_testigo, telefono_testigo, email_testigo || null
            ]);

            res.status(201).json({ message: '✅ Testimonio creado exitosamente', id: result.insertId });
        } catch (error) {
            console.error('🚨 Error al crear testimonio:', error);
            res.status(500).json({ error: 'Error interno del servidor' });
        }
    },

    // Obtener todos los testimonios
    getTestimonios: async (req, res) => {
        try {
            const query = `
                SELECT t.*, p.nombre AS persona_nombre
                FROM testimonios t
                JOIN personas p ON t.persona_id = p.id
                ORDER BY t.fecha DESC
            `;
            const [rows] = await db.query(query);
            res.status(200).json({ testimonios: rows });
        } catch (error) {
            console.error('🚨 Error al obtener testimonios:', error);
            res.status(500).json({ error: 'Error interno del servidor' });
        }
    },

    // Contar todos los testimonios
    countTestimonios: async () => {
        try {
            const [rows] = await db.query('SELECT COUNT(*) AS total FROM testimonios');
            return rows[0].total;
        } catch (error) {
            console.error('🚨 Error al contar testimonios:', error);
            throw error; // Se lanza para que lo maneje quien llame a esta función
        }
    }
};

module.exports = testimonioController;
