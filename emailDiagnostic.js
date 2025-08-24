// emailDiagnostic.js - Diagnóstico completo del sistema de email
const sendEmail = require('./utils/sendEmail'); // Tu archivo de email
require('dotenv').config();

async function diagnosticoCompleto() {
    console.log('🔍 DIAGNÓSTICO COMPLETO DE EMAIL\n');
    
    // 1. Verificar variables de entorno
    console.log('📋 1. VERIFICANDO VARIABLES DE ENTORNO:');
    console.log(`   EMAIL_HOST: ${process.env.EMAIL_HOST || '❌ NO DEFINIDA'}`);
    console.log(`   EMAIL_PORT: ${process.env.EMAIL_PORT || '❌ NO DEFINIDA'}`);
    console.log(`   EMAIL_USER: ${process.env.EMAIL_USER || '❌ NO DEFINIDA'}`);
    console.log(`   EMAIL_PASSWORD: ${process.env.EMAIL_PASSWORD ? '✅ DEFINIDA' : '❌ NO DEFINIDA'}`);
    console.log(`   EMAIL_FROM: ${process.env.EMAIL_FROM || '❌ NO DEFINIDA'}`);

    // 2. Verificar si el archivo sendEmail.js existe y exporta correctamente
    console.log('\n📧 2. VERIFICANDO ARCHIVO sendEmail.js:');
    try {
        if (typeof sendEmail === 'function') {
            console.log('   ✅ sendEmail importado como función correctamente.');
        } else {
            console.log('   ❌ sendEmail no es una función. Tipo recibido:', typeof sendEmail);
            console.log('   💡 Asegúrate de que tu archivo utils/sendEmail.js exporte una función con `module.exports = sendEmail;`.');
            return;
        }
    } catch (error) {
        console.log('   ❌ Error al importar sendEmail:', error.message);
        console.log('   💡 Revisa la ruta en la línea `require(\'./utils/sendEmail\')`.');
        return;
    }
    
    // 3. Prueba de envío directo
    console.log('\n🧪 3. PRUEBA DE ENVÍO DIRECTO:');
    console.log('   Enviando email de prueba a:', process.env.EMAIL_USER);
    
    const htmlPrueba = `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2 style="color: #2196F3;">🧪 PRUEBA DE DIAGNÓSTICO</h2>
            <p>Si recibes este email, tu configuración está funcionando correctamente.</p>
            <div style="background: #f0f0f0; padding: 15px; margin: 10px 0;">
                <h3>Detalles de la prueba:</h3>
                <ul>
                    <li><strong>Fecha:</strong> ${new Date().toLocaleString('es-ES')}</li>
                    <li><strong>Usuario de Email:</strong> ${process.env.EMAIL_USER}</li>
                </ul>
            </div>
            <p style="color: #666;">
                <strong>Importante:</strong> Revisa también tu carpeta de SPAM si no lo ves en la bandeja principal.
            </p>
        </div>
    `;
    
    try {
        const resultado = await sendEmail(
            process.env.EMAIL_USER,
            '🧪 DIAGNÓSTICO - Prueba de configuración ' + Date.now(),
            htmlPrueba
        );
        
        if (resultado === true) {
            console.log('   ✅ EMAIL ENVIADO EXITOSAMENTE');
            console.log('   📬 Revisa tu bandeja de entrada Y la carpeta de SPAM');
            console.log('   📧 Email enviado a:', process.env.EMAIL_USER);
        } else {
            console.log('   ❌ Error en el envío. El valor de retorno no es verdadero.');
        }
        
    } catch (error) {
        console.log('   ❌ Error durante el envío:', error.message);
        console.log('   🔧 Detalles del error:', error);
    }
}

// Ejecutar diagnóstico
console.log('='.repeat(60));
console.log('           DIAGNÓSTICO DE EMAIL');
console.log('='.repeat(60));

diagnosticoCompleto().then(() => {
    console.log('\n' + '='.repeat(60));
    console.log('         DIAGNÓSTICO COMPLETADO');
    console.log('='.repeat(60));
    console.log('\n💡 SIGUIENTES PASOS:');
    console.log('1. Revisa tu email (incluye SPAM)');
    console.log('2. Si no llega, hay un problema en tu archivo .env o en el proveedor de email.');
    console.log('3. Si llega, el problema está en tu código del formulario que no está llamando al controlador.');
}).catch(error => {
    console.error('❌ Error fatal durante el diagnóstico:', error);
});