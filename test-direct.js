const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/estadisticas',
  method: 'GET',
};

console.log('Haciendo petición HTTP directa...');

const req = http.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  console.log(`Headers:`, res.headers);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('Respuesta:', data);
  });
});

req.on('error', (e) => {
  console.error(`Error en petición: ${e.message}`);
});

req.end();