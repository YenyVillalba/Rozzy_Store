<?php
$host = "localhost";
$user = "root";       // Cambia si usas otro usuario
$password = "12345";  // Coloca tu contraseña si tiene
$database = "rozzy_store"; // Nombre real de tu BD

// Crear conexión
$conn = new mysqli($host, $user, $password, $database);

// Verificar conexión
if ($conn->connect_error) {
    die("❌ Error al conectar a MySQL: " . $conn->connect_error);
}

echo "✅ Conectado a la base de datos MySQL";
?>
