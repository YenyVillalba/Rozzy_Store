<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

header("Content-Type: application/json");
require_once "./../../conexion/conexion.php";

$method = $_SERVER['REQUEST_METHOD'];

// ----------------------------------------------------------------
// GET — listar ofertas vigentes (público) o todas (admin)
// ----------------------------------------------------------------
if ($method === 'GET') {

    // Una oferta específica
    if (isset($_GET['id'])) {
        $id   = intval($_GET['id']);
        $stmt = $conn->prepare("
            SELECT o.*, 
                   p.descripcion AS producto_nombre,
                   p.id_precio   AS precio_original,
                   MAX(pct.imagen) AS imagen
            FROM oferta o
            INNER JOIN producto p ON o.id_producto = p.id
            LEFT JOIN producto_color_talla pct ON pct.producto_id = p.id
            WHERE o.id = ?
            GROUP BY o.id
        ");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if ($row) {
            $row['precio_oferta'] = round(
                $row['precio_original'] * (1 - $row['porcentaje_descuento'] / 100)
            );
            echo json_encode(["status" => "success", "oferta" => $row]);
        } else {
            echo json_encode(["status" => "error", "message" => "No encontrada"]);
        }
        exit;
    }

    // Admin ve todas
    if (isset($_GET['admin'])) {
        $sql = "
            SELECT o.id, o.id_producto, o.porcentaje_descuento, o.descripcion,
                   o.fecha_desde, o.fecha_hasta,
                   p.descripcion AS producto_nombre,
                   p.id_precio   AS precio_original,
                   MAX(pct.imagen) AS imagen
            FROM oferta o
            INNER JOIN producto p ON o.id_producto = p.id
            LEFT JOIN producto_color_talla pct ON pct.producto_id = p.id
            GROUP BY o.id
            ORDER BY o.fecha_desde DESC
        ";
        $res = $conn->query($sql);
    } else {
        // Público: solo ofertas vigentes hoy
        $hoy = date('Y-m-d H:i:s');
        $stmt = $conn->prepare("
            SELECT o.id, o.id_producto, o.porcentaje_descuento, o.descripcion,
                   o.fecha_desde, o.fecha_hasta,
                   p.descripcion AS producto_nombre,
                   p.id_precio   AS precio_original,
                   MAX(pct.imagen) AS imagen
            FROM oferta o
            INNER JOIN producto p ON o.id_producto = p.id
            LEFT JOIN producto_color_talla pct ON pct.producto_id = p.id
            WHERE o.fecha_desde <= ? AND o.fecha_hasta >= ?
            GROUP BY o.id
            ORDER BY o.porcentaje_descuento DESC
        ");        $stmt->bind_param("ss", $hoy, $hoy);
        $stmt->execute();
        $res = $stmt->get_result();
    }

    $ofertas = [];
    while ($row = $res->fetch_assoc()) {
        // Calcular precio con descuento
        $row['precio_oferta'] = round(
            $row['precio_original'] * (1 - $row['porcentaje_descuento'] / 100)
        );
        $ofertas[] = $row;
    }

    echo json_encode(["status" => "success", "ofertas" => $ofertas]);
    exit;
}

// ----------------------------------------------------------------
// POST — crear oferta
// ----------------------------------------------------------------
if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);

    if (empty($data['id_producto']) || empty($data['porcentaje_descuento'])
        || empty($data['fecha_desde']) || empty($data['fecha_hasta'])) {
        echo json_encode(["status" => "error", "message" => "Faltan campos obligatorios"]);
        exit;
    }

    $id_producto          = intval($data['id_producto']);
    $porcentaje_descuento = floatval($data['porcentaje_descuento']);
    $fecha_desde          = $data['fecha_desde'];
    $fecha_hasta          = $data['fecha_hasta'];
    $descripcion          = trim($data['descripcion'] ?? '');
    $id_usuario           = intval($data['id_usuario'] ?? 0) ?: null;

    $stmt = $conn->prepare("
        INSERT INTO oferta (id_producto, porcentaje_descuento, descripcion, fecha_desde, fecha_hasta, id_usuario)
        VALUES (?, ?, ?, ?, ?, ?)
    ");
    $stmt->bind_param("idsssi",
        $id_producto, $porcentaje_descuento, $descripcion,
        $fecha_desde, $fecha_hasta, $id_usuario
    );

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Oferta creada", "id" => $conn->insert_id]);
    } else {
        echo json_encode(["status" => "error", "message" => $stmt->error]);
    }
    $stmt->close();
    exit;
}

// ----------------------------------------------------------------
// PUT — editar oferta
// ----------------------------------------------------------------
if ($method === 'PUT') {
    parse_str($_SERVER['QUERY_STRING'] ?? '', $query);
    $id   = intval($query['id'] ?? 0);
    $data = json_decode(file_get_contents("php://input"), true);

    if (!$id) {
        echo json_encode(["status" => "error", "message" => "ID no especificado"]);
        exit;
    }

    $porcentaje_descuento = floatval($data['porcentaje_descuento'] ?? 0);
    $fecha_desde          = $data['fecha_desde'] ?? '';
    $fecha_hasta          = $data['fecha_hasta'] ?? '';
    $descripcion          = trim($data['descripcion'] ?? '');

    $stmt = $conn->prepare("
        UPDATE oferta
        SET porcentaje_descuento=?, descripcion=?, fecha_desde=?, fecha_hasta=?
        WHERE id=?
    ");
    $stmt->bind_param("dsssi",
        $porcentaje_descuento, $descripcion, $fecha_desde, $fecha_hasta, $id
    );

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Oferta actualizada"]);
    } else {
        echo json_encode(["status" => "error", "message" => $stmt->error]);
    }
    $stmt->close();
    exit;
}

// ----------------------------------------------------------------
// DELETE — eliminar oferta
// ----------------------------------------------------------------
if ($method === 'DELETE') {
    parse_str($_SERVER['QUERY_STRING'] ?? '', $query);
    $id = intval($query['id'] ?? 0);

    if (!$id) {
        echo json_encode(["status" => "error", "message" => "ID no especificado"]);
        exit;
    }

    $stmt = $conn->prepare("DELETE FROM oferta WHERE id = ?");
    $stmt->bind_param("i", $id);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Oferta eliminada"]);
    } else {
        echo json_encode(["status" => "error", "message" => $stmt->error]);
    }
    $stmt->close();
    exit;
}

echo json_encode(["status" => "error", "message" => "Método no soportado"]);
?>
