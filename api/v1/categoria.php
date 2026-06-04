<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

$host = "localhost";
$user = "root";
$pass = "12345";
$db   = "rozzy_store";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    echo json_encode(["error" => "Error de conexión"]);
    exit;
}

$sql = "
SELECT 
  c.id,
  c.descripcion,
  (
    SELECT pt.imagen
    FROM producto p
    INNER JOIN producto_color_talla pt 
      ON pt.producto_id = p.id
    WHERE p.id_categoria = c.id
      AND pt.imagen IS NOT NULL
    LIMIT 1                     
  ) AS imagen
FROM categoria c
ORDER BY c.descripcion";

$result = $conn->query($sql);

$categorias = [];

while ($row = $result->fetch_assoc()) {
  $categorias[] = $row;
}

echo json_encode($categorias);
