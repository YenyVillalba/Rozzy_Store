<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

header("Content-Type: application/json");
require_once "./../../conexion/conexion.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data["accion"])) {
    echo json_encode(["status" => "error", "message" => "No se especificó la acción"]);
    exit;
}

$accion = strtolower(trim($data["accion"]));


// ------------------------ LISTAR ------------------------
if ($accion === "listar") {

    $sql = "SELECT v.id, 
                   u.nombre AS cliente, 
                   u.apellido, 
                   CONCAT(p.referencia, ' - ', p.descripcion) AS producto, 
                   v.cantidad, 
                   v.precio_unitario, 
                   v.precio_total, 
                   v.fecha
            FROM ventas v
            INNER JOIN usuario u ON v.id_usuario = u.id
            INNER JOIN producto p ON v.id_producto = p.id
            ORDER BY v.fecha DESC";

    $result = $conn->query($sql);

    $ventas = [];
    while ($row = $result->fetch_assoc()) {
        $ventas[] = $row;
    }

    echo json_encode(["status" => "success", "ventas" => $ventas]);
}


// ------------------------ AGREGAR ------------------------
elseif ($accion === "agregar") {

    $id_usuario = intval($data["id_usuario"]);
    $id_producto = intval($data["id_producto"]);
    $cantidad = intval($data["cantidad"]);
    $precio_unitario = floatval($data["precio_unitario"]);
    $precio_total = $cantidad * $precio_unitario;

    $stmt = $conn->prepare("INSERT INTO ventas (id_usuario, id_producto, cantidad, precio_unitario, precio_total, fecha) 
                            VALUES (?, ?, ?, ?, ?, NOW())");

    $stmt->bind_param("iiidd", $id_usuario, $id_producto, $cantidad, $precio_unitario, $precio_total);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Venta registrada con éxito"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Error al registrar"]);
    }

    $stmt->close();
}


// ------------------------ RESUMEN ------------------------
elseif ($accion === "resumen") {

    $sql_mas = "SELECT p.descripcion, SUM(v.cantidad) AS total
                FROM ventas v
                INNER JOIN producto p ON v.id_producto = p.id
                GROUP BY v.id_producto
                ORDER BY total DESC
                LIMIT 1";

    $mas_vendido = $conn->query($sql_mas)->fetch_assoc();

    $sql_menos = "SELECT p.descripcion, SUM(v.cantidad) AS total
                  FROM ventas v
                  INNER JOIN producto p ON v.id_producto = p.id
                  GROUP BY v.id_producto
                  ORDER BY total ASC
                  LIMIT 1";

    $menos_vendido = $conn->query($sql_menos)->fetch_assoc();

    $sql_nuevos = "SELECT COUNT(*) AS total 
                   FROM usuario 
                   WHERE fecha_registro >= DATE_SUB(NOW(), INTERVAL 7 DAY)";

    $nuevos = $conn->query($sql_nuevos)->fetch_assoc();

    $sql_activos = "SELECT COUNT(DISTINCT id_usuario) AS total 
                    FROM ventas";

    $activos = $conn->query($sql_activos)->fetch_assoc();

    echo json_encode([
        "status" => "success",
        "mas_vendido" => $mas_vendido,
        "menos_vendido" => $menos_vendido,
        "nuevos_usuarios" => $nuevos["total"],
        "usuarios_activos" => $activos["total"]
    ]);
}


// ------------------------ ERROR ------------------------
else {
    echo json_encode(["status" => "error", "message" => "Acción no válida"]);
}
?>