// models/Persona.js
const db = require('../config/db'); // Conexión DB

const Persona = {};

// Obtener estadísticas
Persona.getStats = () => {
    return new Promise((resolve, reject) => {
        const queries = [
            'SELECT COUNT(*) AS total_reportes FROM personas WHERE estado = "desaparecido"',
            'SELECT COUNT(*) AS total_encontrados FROM personas WHERE estado = "encontrado"',
            'SELECT COUNT(*) AS total_testimonios FROM testimonios'
        ];

        Promise.all(
            queries.map(query => {
                return new Promise((res, rej) => {
                    db.query(query, (err, results) => {
                        if (err) return rej(err);
                        res(results[0]); // results[0] siempre es un objeto con el alias
                    });
                });
            })
        )
        .then(results => {
            resolve({
                total_reportes: results[0]?.total_reportes || 0,
                total_encontrados: results[1]?.total_encontrados || 0,
                total_testimonios: results[2]?.total_testimonios || 0
            });
        })
        .catch(err => {
            console.error("🚨 Error en Persona.getStats:", err);
            reject(err);
        });
    });
};

// Crear una nueva persona
Persona.create = (datosPersona) => {
    return new Promise((resolve, reject) => {
        const query = `
            INSERT INTO personas (
                nombre, edad, genero, estatura, complexion, tez, cabello, 
                departamento_origen, departamento_desaparicion, fecha_desaparicion, 
                vestimenta, senales, descripcion, nombre_familiar, telefono_familiar, 
                email_familiar, parentesco, foto_url, fecha_reporte, estado
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), 'desaparecido')
        `;
        
        const valores = [
            datosPersona.nombre, datosPersona.edad, datosPersona.genero, datosPersona.estatura || null, 
            datosPersona.complexion, datosPersona.tez, datosPersona.cabello || null,
            datosPersona.departamento_origen, datosPersona.departamento_desaparicion, 
            datosPersona.fecha_desaparicion, datosPersona.vestimenta, datosPersona.senales || null, 
            datosPersona.descripcion, datosPersona.nombre_familiar, datosPersona.telefono_familiar, 
            datosPersona.email_familiar || null, datosPersona.parentesco, datosPersona.foto_url
        ];

        db.query(query, valores, (err, result) => {
            if (err) {
                console.error("🚨 Error en Persona.create:", err);
                return reject(err);
            }
            resolve(result);
        });
    });
};

// Buscar personas por filtros
Persona.find = (filtros) => {
    return new Promise((resolve, reject) => {
        let query = 'SELECT * FROM personas WHERE estado = "desaparecido"';
        const params = [];

        if (filtros.nombre) {
            query += ' AND nombre LIKE ?';
            params.push(`%${filtros.nombre}%`);
        }
        if (filtros.departamento && filtros.departamento !== 'todos') {
            query += ' AND departamento_desaparicion = ?';
            params.push(filtros.departamento);
        }
        if (filtros.edad) {
            const [minEdad, maxEdad] = filtros.edad.split('-').map(Number);
            if (maxEdad) {
                query += ' AND edad BETWEEN ? AND ?';
                params.push(minEdad, maxEdad);
            } else {
                query += ' AND edad >= ?';
                params.push(minEdad);
            }
        }

        db.query(query, params, (err, results) => {
            if (err) {
                console.error("🚨 Error en Persona.find:", err);
                return reject(err);
            }
            resolve(results);
        });
    });
};

// Buscar persona por ID
Persona.findById = (id) => {
    return new Promise((resolve, reject) => {
        const query = 'SELECT * FROM personas WHERE id = ?';
        db.query(query, [id], (err, results) => {
            if (err) {
                console.error("🚨 Error en Persona.findById:", err);
                return reject(err);
            }
            resolve(results[0] || null);
        });
    });
};

module.exports = Persona;
