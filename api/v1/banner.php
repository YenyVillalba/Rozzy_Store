<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$host = "localhost";
$user = "root";
$pass = "12345";
$db   = "rozzy_store";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    echo json_encode(["error" => "Error de conexión"]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

// ─── GET: listar banners ──────────────────────────────────────────────────────
if ($method === 'GET') {
    $soloActivos = isset($_GET['activos']) ? (int)$_GET['activos'] : 0;

    if ($soloActivos) {
        $sql = "SELECT id, imagen, activo FROM banner WHERE activo = 1";
    } else {
        $sql = "SELECT id, imagen, activo FROM banner";
    }

    $result = $conn->query($sql);

    if (!$result) {
        echo json_encode(["error" => "Error al consultar banners: " . $conn->error]);
        exit;
    }

    $banners = [];
    while ($row = $result->fetch_assoc()) {
        $banners[] = $row;
    }

    echo json_encode($banners);
    exit;
}

// ─── POST: crear banner ───────────────────────────────────────────────────────
if ($method === 'POST') {
    $activo = isset($_POST['activo']) ? (int)$_POST['activo'] : 1;
    $imagen = '';

    if (!isset($_FILES['imagen']) || $_FILES['imagen']['error'] !== 0) {
        echo json_encode(["error" => "Imagen requerida"]);
        exit;
    }

    $uploadDir = __DIR__ . '/uploads/';
    $ext       = pathinfo($_FILES['imagen']['name'], PATHINFO_EXTENSION);
    $filename  = time() . '_banner_' . uniqid() . '.' . $ext;
    $destino   = $uploadDir . $filename;

    if (!move_uploaded_file($_FILES['imagen']['tmp_name'], $destino)) {
        echo json_encode(["error" => "No se pudo guardar la imagen"]);
        exit;
    }

    $imagen = $filename;

    $stmt = $conn->prepare("INSERT INTO banner (imagen, activo) VALUES (?, ?)");
    $stmt->bind_param("si", $imagen, $activo);

    if ($stmt->execute()) {
        echo json_encode(["success" => true, "id" => $stmt->insert_id, "imagen" => $imagen]);
    } else {
        echo json_encode(["error" => "Error al crear banner: " . $stmt->error]);
    }

    $stmt->close();
    exit;
}

// ─── PUT: actualizar activo (o reemplazar imagen) ─────────────────────────────
if ($method === 'PUT') {
    $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

    if (!$id) {
        echo json_encode(["error" => "ID requerido"]);
        exit;
    }

    $campos  = [];
    $tipos   = "";
    $valores = [];

    // Actualizar campo activo desde JSON
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    if (strpos($contentType, 'application/json') !== false) {
        $data   = json_decode(file_get_contents("php://input"), true);
        $activo = isset($data['activo']) ? (int)$data['activo'] : null;

        if ($activo !== null) {
            $campos[]  = "activo = ?";
            $tipos    .= "i";
            $valores[] = $activo;
        }
    }

    // Reemplazar imagen desde form-data
    if (isset($_FILES['imagen']) && $_FILES['imagen']['error'] === 0) {
        // Borrar imagen anterior
        $res = $conn->query("SELECT imagen FROM banner WHERE id = $id");
        if ($res && $row = $res->fetch_assoc()) {
            $imgPath = __DIR__ . '/uploads/' . $row['imagen'];
            if ($row['imagen'] && file_exists($imgPath)) {
                unlink($imgPath);
            }
        }

        $uploadDir = __DIR__ . '/uploads/';
        $ext       = pathinfo($_FILES['imagen']['name'], PATHINFO_EXTENSION);
        $filename  = time() . '_banner_' . uniqid() . '.' . $ext;
        $destino   = $uploadDir . $filename;

        if (move_uploaded_file($_FILES['imagen']['tmp_name'], $destino)) {
            $campos[]  = "imagen = ?";
            $tipos    .= "s";
            $valores[] = $filename;
        } else {
            echo json_encode(["error" => "No se pudo guardar la imagen"]);
            exit;
        }
    }

    if (empty($campos)) {
        echo json_encode(["error" => "No hay campos para actualizar"]);
        exit;
    }

    $tipos   .= "i";
    $valores[] = $id;

    $sql  = "UPDATE banner SET " . implode(", ", $campos) . " WHERE id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param($tipos, ...$valores);

    if ($stmt->execute()) {
        echo json_encode(["success" => true]);
    } else {
        echo json_encode(["error" => "Error al actualizar: " . $stmt->error]);
    }

    $stmt->close();
    exit;
}

// ─── DELETE: eliminar banner ──────────────────────────────────────────────────
if ($method === 'DELETE') {
    $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

    if (!$id) {
        echo json_encode(["error" => "ID requerido"]);
        exit;
    }

    // Borrar imagen del disco
    $res = $conn->query("SELECT imagen FROM banner WHERE id = $id");
    if ($res && $row = $res->fetch_assoc()) {
        $imgPath = __DIR__ . '/uploads/' . $row['imagen'];
        if ($row['imagen'] && file_exists($imgPath)) {
            unlink($imgPath);
        }
    }

    $stmt = $conn->prepare("DELETE FROM banner WHERE id = ?");
    $stmt->bind_param("i", $id);

    if ($stmt->execute()) {
        echo json_encode(["success" => true]);
    } else {
        echo json_encode(["error" => "Error al eliminar: " . $stmt->error]);
    }

    $stmt->close();
    exit;
}

echo json_encode(["error" => "Método no permitido"]);
