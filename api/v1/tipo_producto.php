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

// 👉 SOLO LISTAR TIPOS
$sql = "SELECT id, nombre FROM tipo_producto";
$res = $conn->query($sql);

$tipos = [];

while ($row = $res->fetch_assoc()) {
    $tipos[] = $row;
}

echo json_encode($tipos);