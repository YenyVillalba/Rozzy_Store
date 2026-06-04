<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");

$host = "localhost";
$user = "root";      // tu usuario MySQL
$pass = "12345";     // tu contraseña
$db   = "rozzy_store"; // tu base de datos

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    die(json_encode(["error" => "Error de conexión: " . $conn->connect_error]));
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    // 📌 Listar proveedores
    case "GET":
        $result = $conn->query("SELECT * FROM proveedor");
        $proveedores = [];
        while ($row = $result->fetch_assoc()) {
            $proveedores[] = $row;
        }
        echo json_encode($proveedores);
        break;

    // 📌 Agregar proveedor
    case "POST":
    $data = json_decode(file_get_contents("php://input"), true);

    if (!isset($data['nombre'])) {
        echo json_encode(["error" => "Nombre obligatorio"]);
        exit;
    }

    $stmt = $conn->prepare(
        "INSERT INTO proveedor (nombre, referencia, direccion) VALUES (?, ?, ?)"
    );

    $stmt->bind_param(
        "sss",
        $data['nombre'],
        $data['referencia'],
        $data['direccion']
    );

    if ($stmt->execute()) {
        echo json_encode([
            "id" => $conn->insert_id,
            "mensaje" => "Proveedor creado correctamente"
        ]);
    } else {
        echo json_encode(["error" => "Error al guardar proveedor"]);
    }
    break;

    // 📌 Eliminar proveedor
    case "DELETE":
        parse_str($_SERVER['QUERY_STRING'], $query);
        $id = $query['id'] ?? null;

        if ($id) {
            $stmt = $conn->prepare("DELETE FROM proveedor WHERE id=?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            echo json_encode(["mensaje" => "Proveedor eliminado"]);
        } else {
            echo json_encode(["error" => "Falta el id"]);
        }
        break;

    // 📌 Editar proveedor
    case "PUT":
    parse_str($_SERVER['QUERY_STRING'], $query);
    $id = $query['id'] ?? null;
    $data = json_decode(file_get_contents("php://input"), true);

    if ($id) {
        $stmt = $conn->prepare(
            "UPDATE proveedor SET nombre=?, referencia=?, direccion=? WHERE id=?"
        );
        $stmt->bind_param(
            "sssi",
            $data['nombre'],
            $data['referencia'],
            $data['direccion'],
            $id
        );
        $stmt->execute();

        echo json_encode(["mensaje" => "Proveedor actualizado"]);
    } else {
        echo json_encode(["error" => "Falta el id"]);
    }
    break;
}
