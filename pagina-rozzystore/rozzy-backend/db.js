const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',        // Cambia si usas otro usuario
  password: '12345',        // Coloca tu contraseña si tiene
  database: 'rozzy_store' // Reemplaza con el nombre real de tu BD
});

connection.connect((err) => {
  if (err) {
    console.error('❌ Error al conectar a MySQL:', err);
    return;
  }
  console.log('✅ Conectado a la base de datos MySQL');
});

module.exports = connection;
