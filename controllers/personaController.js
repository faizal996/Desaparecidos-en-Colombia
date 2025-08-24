// personaController.js
const db = require('../config/db');
const testimonioController = require('./testimonioController');

const personaController = {
    // Crear un nuevo reporte de persona desaparecida
    crearReporte: async (req, res, next) => {
        try {
            const {
                nombre,
                edad,
                genero,
                estatura,
                complexion,
                tez,
                cabello,
                departamento_origen,
                departamento_desaparicion,
                fecha_desaparicion,
                vestimenta,
                senales,
                descripcion,
                nombre_familiar,
                telefono_familiar,
                email_familiar,
                parentesco
            } = req.body;

            const foto_url = req.file ? req.file.path : null;

            // Validación de campos obligatorios
            if (!nombre || !edad || !genero || !complexion || !tez ||
                !departamento_origen || !departamento_desaparicion || !fecha_desaparicion ||
                !vestimenta || !descripcion || !nombre_familiar || !telefono_familiar || !parentesco) {
                return res.status(400).json({ error: 'Faltan campos obligatorios' });
            }

            const query = `
                INSERT INTO personas (
                    nombre, edad, genero, estatura, complexion, tez, cabello,
                    departamento_origen, departamento_desaparicion, fecha_desaparicion,
                    vestimenta, senales, descripcion, nombre_familiar, telefono_familiar,
                    email_familiar, parentesco, foto_url
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            const [result] = await db.query(query, [
                nombre, edad, genero, estatura || null, complexion, tez, cabello || null,
                departamento_origen, departamento_desaparicion, fecha_desaparicion,
                vestimenta, senales || null, descripcion, nombre_familiar, telefono_familiar,
                email_familiar || null, parentesco, foto_url
            ]);

            res.status(201).json({ message: 'Reporte creado exitosamente', id: result.insertId });

        } catch (error) {
            console.error('🚨 Error al crear el reporte:', error);
            next(error);
        }
    },

    // Obtener una persona por ID
    getPersonaById: async (req, res) => {
        try {
            const { id } = req.params;
            const [rows] = await db.query('SELECT * FROM personas WHERE id = ?', [id]);

            if (!rows || rows.length === 0) {
                return res.status(404).json({ error: 'Persona no encontrada' });
            }

            res.status(200).json({ persona: rows[0] });

        } catch (error) {
            console.error('🚨 Error al obtener persona por ID:', error);
            res.status(500).json({ error: 'Error interno del servidor' });
        }
    },

    // Buscar personas con filtros
    buscarPersonas: async (req, res) => {
        try {
            const { nombre, departamento, edad } = req.query;
            let query = 'SELECT * FROM personas WHERE 1=1';
            const params = [];

            if (nombre) {
                query += ' AND nombre LIKE ?';
                params.push(`%${nombre}%`);
            }

            if (departamento) {
                query += ' AND departamento_desaparicion = ?';
                params.push(departamento);
            }

            if (edad) {
                const [min, max] = edad.split('-').map(Number);
                if (max) {
                    query += ' AND edad BETWEEN ? AND ?';
                    params.push(min, max);
                } else {
                    query += ' AND edad >= ?';
                    params.push(min);
                }
            }

            const [rows] = await db.query(query, params);
            res.status(200).json({ personas: rows });

        } catch (error) {
            console.error('🚨 Error al buscar personas:', error);
            res.status(500).json({ error: 'Error interno del servidor' });
        }
    },

    // Obtener estadísticas combinadas
    getEstadisticas: async (req, res) => {
        console.log('🔍 Iniciando getEstadisticas...');
        try {
            // 1. Total de personas desaparecidas
            const [totalPersonas] = await db.query('SELECT COUNT(*) as total FROM personas');
            
            // 2. Total de testimonios
            const [totalTestimonios] = await db.query('SELECT COUNT(*) as total FROM testimonios');
            
            // 3. Personas por estado (todas pendientes si no hay campo estado)
            const personasPorEstado = [
                { estado: 'Pendiente', cantidad: totalPersonas[0].total }
            ];
            
            // 4. Personas por departamento de desaparición
            const [personasPorDepartamento] = await db.query(`
                SELECT 
                    departamento_desaparicion as departamento,
                    COUNT(*) as cantidad
                FROM personas 
                GROUP BY departamento_desaparicion 
                ORDER BY cantidad DESC 
                LIMIT 10
            `);
            
            // 5. Personas por rango de edad
            const [personasPorEdad] = await db.query(`
                SELECT 
                    CASE 
                        WHEN edad < 18 THEN 'Menor de edad'
                        WHEN edad BETWEEN 18 AND 30 THEN '18-30 años'
                        WHEN edad BETWEEN 31 AND 50 THEN '31-50 años'
                        ELSE 'Mayor de 50 años'
                    END as rango_edad,
                    COUNT(*) as cantidad
                FROM personas 
                GROUP BY rango_edad
            `);
            
            // 6. Personas por género
            const [personasPorGenero] = await db.query(`
                SELECT genero, COUNT(*) as cantidad
                FROM personas 
                GROUP BY genero
            `);

            console.log('✅ Estadísticas obtenidas correctamente');
            console.log('📊 Total personas:', totalPersonas[0].total);
            console.log('📊 Total testimonios:', totalTestimonios[0].total);

            // Devolver todas las estadísticas
            res.status(200).json({
                totalPersonas: totalPersonas[0].total,
                totalTestimonios: totalTestimonios[0].total,
                personasPorEstado: personasPorEstado,
                personasPorDepartamento: personasPorDepartamento,
                personasPorEdad: personasPorEdad,
                personasPorGenero: personasPorGenero
            });

        } catch (error) {
            console.error('❌ ERROR en getEstadisticas:', error);
            console.error('❌ Mensaje:', error.message);
            console.error('❌ Stack:', error.stack);
            res.status(500).json({ error: 'Error al obtener estadísticas' });
        }
    }
};

module.exports = personaController;