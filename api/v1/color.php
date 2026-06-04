<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

$host = "localhost";
$user = "root";
$pass = "12345"; // 👈 el mismo que usas
$db   = "rozzy_store";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    die(json_encode(["error" => "Error de conexión: " . $conn->connect_error]));
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case "GET":
        $sql = "SELECT id, descripcion FROM color ORDER BY descripcion ASC";
        $result = $conn->query($sql);

        $colores = [];
        while ($row = $result->fetch_assoc()) {
            $colores[] = [
                "id" => $row['id'],
                "descripcion" => $row['descripcion']
            ];
        }

        echo json_encode($colores);
        break;

    default:
        echo json_encode(["error" => "Método no permitido"]);
        break;
}
