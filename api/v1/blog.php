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
// GET — listar artículos (público) o uno por id
// ----------------------------------------------------------------
if ($method === 'GET') {

    // Un artículo específico
    if (isset($_GET['id'])) {
        $id   = intval($_GET['id']);
        $stmt = $conn->prepare("
            SELECT b.*, u.nombre AS autor
            FROM blog b
            LEFT JOIN usuario u ON b.id_usuario = u.id
            WHERE b.id = ? AND b.activo = 1
        ");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $art = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if ($art) {
            echo json_encode(["status" => "success", "articulo" => $art]);
        } else {
            echo json_encode(["status" => "error", "message" => "Artículo no encontrado"]);
        }
        exit;
    }

    // Todos los artículos activos (para el blog público)
    $categoria = $_GET['categoria'] ?? null;

    if ($categoria) {
        $stmt = $conn->prepare("
            SELECT b.id, b.titulo, b.resumen, b.imagen, b.categoria, b.fecha,
                   u.nombre AS autor
            FROM blog b
            LEFT JOIN usuario u ON b.id_usuario = u.id
            WHERE b.activo = 1 AND b.categoria = ?
            ORDER BY b.fecha DESC
        ");
        $stmt->bind_param("s", $categoria);
        $stmt->execute();
        $res = $stmt->get_result();
    } else {
        // Admin puede ver todos (activos e inactivos) con ?admin=1
        if (isset($_GET['admin'])) {
            $res = $conn->query("
                SELECT b.id, b.titulo, b.resumen, b.imagen, b.categoria,
                       b.activo, b.fecha, u.nombre AS autor
                FROM blog b
                LEFT JOIN usuario u ON b.id_usuario = u.id
                ORDER BY b.fecha DESC
            ");
        } else {
            $res = $conn->query("
                SELECT b.id, b.titulo, b.resumen, b.imagen, b.categoria, b.fecha,
                       u.nombre AS autor
                FROM blog b
                LEFT JOIN usuario u ON b.id_usuario = u.id
                WHERE b.activo = 1
                ORDER BY b.fecha DESC
            ");
        }
    }

    $articulos = [];
    while ($row = $res->fetch_assoc()) {
        $articulos[] = $row;
    }

    echo json_encode(["status" => "success", "articulos" => $articulos]);
    exit;
}

// ----------------------------------------------------------------
// POST — crear artículo (con imagen opcional)
// ----------------------------------------------------------------
if ($method === 'POST') {

    // Detectar si viene FormData o JSON
    $esFormData = isset($_SERVER["CONTENT_TYPE"]) &&
                  strpos($_SERVER["CONTENT_TYPE"], "multipart/form-data") !== false;

    if ($esFormData) {
        $data = $_POST;
    } else {
        $data = json_decode(file_get_contents("php://input"), true);
    }

    if (empty(trim($data['titulo'] ?? ''))) {
        echo json_encode(["status" => "error", "message" => "El título es obligatorio"]);
        exit;
    }

    $titulo     = trim($data['titulo']);
    $resumen    = trim($data['resumen']    ?? '');
    $contenido  = trim($data['contenido'] ?? '');
    $categoria  = trim($data['categoria'] ?? 'Tendencias');
    $activo     = intval($data['activo']   ?? 1);
    $id_usuario = intval($data['id_usuario'] ?? 0) ?: null;
    $imagen     = null;

    // Subir imagen si viene
    if (!empty($_FILES['imagen']['tmp_name'])) {
        $ext      = pathinfo($_FILES['imagen']['name'], PATHINFO_EXTENSION);
        $nombre   = time() . '_blog_' . uniqid() . '.' . $ext;
        $destino  = "uploads/" . $nombre;
        if (move_uploaded_file($_FILES['imagen']['tmp_name'], $destino)) {
            $imagen = $destino;
        }
    } elseif (!empty($data['imagen'])) {
        $imagen = trim($data['imagen']);
    }

    $stmt = $conn->prepare("
        INSERT INTO blog (titulo, resumen, contenido, imagen, categoria, activo, id_usuario)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->bind_param("sssssii", $titulo, $resumen, $contenido, $imagen, $categoria, $activo, $id_usuario);

    if ($stmt->execute()) {
        echo json_encode([
            "status"  => "success",
            "message" => "Artículo creado",
            "id"      => $conn->insert_id
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => $stmt->error]);
    }
    $stmt->close();
    exit;
}

// ----------------------------------------------------------------
// PUT — editar artículo
// ----------------------------------------------------------------
if ($method === 'PUT') {
    parse_str($_SERVER['QUERY_STRING'] ?? '', $query);
    $id = intval($query['id'] ?? 0);

    if (!$id) {
        echo json_encode(["status" => "error", "message" => "ID no especificado"]);
        exit;
    }

    $data      = json_decode(file_get_contents("php://input"), true);
    $titulo    = trim($data['titulo']    ?? '');
    $resumen   = trim($data['resumen']   ?? '');
    $contenido = trim($data['contenido'] ?? '');
    $categoria = trim($data['categoria'] ?? 'Tendencias');
    $activo    = intval($data['activo']  ?? 1);
    $imagen    = trim($data['imagen']    ?? '');

    if ($imagen) {
        $stmt = $conn->prepare("
            UPDATE blog SET titulo=?, resumen=?, contenido=?, imagen=?, categoria=?, activo=?
            WHERE id=?
        ");
        $stmt->bind_param("sssssii", $titulo, $resumen, $contenido, $imagen, $categoria, $activo, $id);
    } else {
        $stmt = $conn->prepare("
            UPDATE blog SET titulo=?, resumen=?, contenido=?, categoria=?, activo=?
            WHERE id=?
        ");
        $stmt->bind_param("sssiii", $titulo, $resumen, $contenido, $categoria, $activo, $id);
    }

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Artículo actualizado"]);
    } else {
        echo json_encode(["status" => "error", "message" => $stmt->error]);
    }
    $stmt->close();
    exit;
}

// ----------------------------------------------------------------
// DELETE — eliminar artículo
// ----------------------------------------------------------------
if ($method === 'DELETE') {
    parse_str($_SERVER['QUERY_STRING'] ?? '', $query);
    $id = intval($query['id'] ?? 0);

    if (!$id) {
        echo json_encode(["status" => "error", "message" => "ID no especificado"]);
        exit;
    }

    $stmt = $conn->prepare("DELETE FROM blog WHERE id = ?");
    $stmt->bind_param("i", $id);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Artículo eliminado"]);
    } else {
        echo json_encode(["status" => "error", "message" => $stmt->error]);
    }
    $stmt->close();
    exit;
}

echo json_encode(["status" => "error", "message" => "Método no soportado"]);
?>
