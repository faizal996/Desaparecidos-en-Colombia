// config/db.js
const mysql = require('mysql2/promise'); // Usamos la versión con promesas
require('dotenv').config();

// Configuración del pool de conexiones
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Listener para capturar errores del pool en tiempo de ejecución
pool.on('error', (err) => {
    console.error('❌ ERROR DEL POOL DE LA BASE DE DATOS:', err);
});

// Probar la conexión al pool
pool.getConnection()
    .then(connection => {
        console.log('✅ Conectado al pool de la base de datos MySQL');
        connection.release(); // Liberamos la conexión
    })
    .catch(err => {
        console.error('❌ Error al conectar al pool de la base de datos:', err.code);
        console.error('Asegúrate de que MySQL esté corriendo en XAMPP.');
        process.exit(1); // Detiene la aplicación si la conexión falla
    });

module.exports = pool;