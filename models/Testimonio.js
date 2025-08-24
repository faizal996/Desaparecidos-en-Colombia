// models/Testimonio.js
const db = require('../config/db');

const Testimonio = {};

// Crear un nuevo testimonio
Testimonio.create = (nuevoTestimonio) => {
    return new Promise((resolve, reject) => {
        const query = `
            INSERT INTO testimonios (
                persona_id, ubicacion, fecha, descripcion, nombre_testigo, telefono_testigo, email_testigo
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        const valores = [
            nuevoTestimonio.persona_id,
            nuevoTestimonio.ubicacion,
            nuevoTestimonio.fecha,
            nuevoTestimonio.descripcion,
            nuevoTestimonio.nombre_testigo,
            nuevoTestimonio.telefono_testigo,
            nuevoTestimonio.email_testigo || null
        ];
        
        db.query(query, valores, (err, result) => {
            if (err) {
                console.error('🚨 Error en el modelo al crear testimonio:', err);
                return reject(err);
            }
            resolve({ id: result.insertId, ...nuevoTestimonio });
        });
    });
};

// Obtener todos los testimonios
Testimonio.findAll = () => {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT t.*, p.nombre AS persona_nombre 
            FROM testimonios t 
            JOIN personas p ON t.persona_id = p.id 
            ORDER BY t.fecha DESC
        `;
        db.query(query, (err, results) => {
            if (err) {
                console.error('🚨 Error en el modelo al obtener testimonios:', err);
                return reject(err);
            }
            resolve(results);
        });
    });
};

module.exports = Testimonio;
