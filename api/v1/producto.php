<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");

$host = "localhost";
$user = "root";
$pass = "12345";
$db   = "rozzy_store";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    die(json_encode(["error" => "Error de conexión: " . $conn->connect_error]));
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

/* =====================================================
   📌 GET
===================================================== */
case "GET":

    // 🔹 Obtener producto con variantes
    if (isset($_GET['opcion']) && isset($_GET['id'])) {
        $id = intval($_GET['id']);

        $consulta = "
            SELECT 
                p.id, 
                p.referencia, 
                p.descripcion AS producto_descripcion,
                p.id_categoria, 
                p.id_proveedor,
                pr.nombre AS proveedor,
                p.id_precio,
                v.stock,
                col.id AS color_id,
                col.descripcion AS color_nombre,
                t.id AS talla_id,
                t.Descripcion AS talla_nombre,
                v.imagen
            FROM producto p
            LEFT JOIN producto_color_talla v ON v.producto_id = p.id
            LEFT JOIN color col ON col.id = v.color_id
            LEFT JOIN talla t ON t.id = v.talla_id
            LEFT JOIN proveedor pr ON pr.id = p.id_proveedor
            WHERE p.id = $id
            ORDER BY col.descripcion, t.Descripcion
        ";

        $result = $conn->query($consulta);
        $variantes = [];

        while ($row = $result->fetch_assoc()) {
            $variantes[] = $row;
        }

        echo json_encode($variantes);
        exit;
    }

    // 🔹 Obtener UN producto por ID
if (isset($_GET['id']) && !isset($_GET['opcion'])) {
    $id = intval($_GET['id']);

    $sql = "
        SELECT 
            p.id,
            p.referencia,
            p.descripcion,
            p.id_categoria,
            p.id_proveedor,
            pr.nombre AS proveedor,
            p.id_precio,
            MAX(v.imagen) AS imagen
        FROM producto p
        LEFT JOIN producto_color_talla v 
            ON v.producto_id = p.id
        LEFT JOIN proveedor pr 
            ON pr.id = p.id_proveedor
        WHERE p.id = $id
        GROUP BY 
            p.id,
            p.referencia,
            p.descripcion,
            p.id_categoria,
            p.id_proveedor,
            pr.nombre,
            p.id_precio
    ";

    $result = $conn->query($sql);

    if ($row = $result->fetch_assoc()) {
        echo json_encode($row);
    } else {
        echo json_encode(["error" => "Producto no encontrado"]);
    }

    exit;
}


    // 🔹 Listar productos
    $sql = "
SELECT 
    p.id,
    p.referencia,
    p.descripcion,
    p.id_categoria,
    p.id_proveedor,
    pr.nombre AS proveedor,
    p.id_precio,
    COALESCE(SUM(v.stock), 0) AS stock,
    MAX(v.imagen) AS imagen
FROM producto p
LEFT JOIN producto_color_talla v 
    ON v.producto_id = p.id
LEFT JOIN proveedor pr 
    ON pr.id = p.id_proveedor
GROUP BY 
    p.id,
    p.referencia,
    p.descripcion,
    p.id_categoria,
    p.id_proveedor,
    pr.nombre,
    p.id_precio
";


    $result = $conn->query($sql);
    $productos = [];

    while ($row = $result->fetch_assoc()) {
        $productos[] = $row;
    }

    echo json_encode($productos);
    exit;


/* =====================================================
   📌 POST (crear producto + variantes + imágenes)
===================================================== */
case "POST":

    // 1️⃣ Detectar JSON o FormData
    if (isset($_SERVER["CONTENT_TYPE"]) && strpos($_SERVER["CONTENT_TYPE"], "application/json") !== false) {
        $data = json_decode(file_get_contents("php://input"), true);
    } else {
        $data = $_POST;
    }

    // 2️⃣ Insertar producto
    $stmt = $conn->prepare("
    INSERT INTO producto (referencia, descripcion, id_precio, id_categoria, id_proveedor)
    VALUES (?, ?, ?, ?, ?)
");

    $stmt->bind_param(
    "ssdii",
    $data['referencia'],
    $data['descripcion'],
    $data['id_precio'],
    $data['id_categoria'],
    $data['id_proveedor']
);

    $stmt->execute();
    $producto_id = $conn->insert_id;

    // 3️⃣ Manejo de imágenes (por variante/color)
    $imagenes = [];

    if (!empty($_FILES['imagenes'])) {
        foreach ($_FILES['imagenes']['tmp_name'] as $index => $tmpName) {
            if ($tmpName) {
                $nombreArchivo = time() . "_" . $_FILES['imagenes']['name'][$index];
                $ruta = "uploads/" . $nombreArchivo;

                move_uploaded_file($tmpName, $ruta);
                $imagenes[$index] = $ruta;
            }
        }
    }

    // 4️⃣ Insertar variantes
    if (!empty($data['variantes'])) {

        $variantes = is_string($data['variantes'])
            ? json_decode($data['variantes'], true)
            : $data['variantes'];

        foreach ($variantes as $i => $variante) {

            $color_id = $variante['color_id'] ?? null;

            if ($color_id) {

    // 🔹 CASO NORMAL (ropa/calzado)
    if (!empty($variante['combinacion'])) {

        foreach ($variante['combinacion'] as $talla) {

            $talla_id = $talla['talla_id'] ?? null;
            $stock = $talla['stock'] ?? 0;

            $result = $conn->query("
                SELECT id FROM talla WHERE Descripcion = '$talla_id'
            ");

            if ($result && $row = $result->fetch_assoc()) {
                $id_talla_real = $row['id'];
            } else {
                continue;
            }

            $stmtVar = $conn->prepare("
                INSERT INTO producto_color_talla
                (producto_id, color_id, talla_id, stock, imagen)
                VALUES (?, ?, ?, ?, ?)
            ");

            $imagenVariante = $imagenes[$i] ?? null;

            $stmtVar->bind_param(
                "iiiis",
                $producto_id,
                $color_id,
                $id_talla_real,
                $stock,
                $imagenVariante
            );

            $stmtVar->execute();
        }

        

    } else {
        // ⭐ CASO ACCESORIOS (SIN TALLAS)

        $stock = $variante['stock'] ?? 0;
        $imagenVariante = $imagenes[$i] ?? null;

        $stmtVar = $conn->prepare("
            INSERT INTO producto_color_talla
            (producto_id, color_id, talla_id, stock, imagen)
            VALUES (?, ?, NULL, ?, ?)
        ");

        $stmtVar->bind_param(
            "iiis",
            $producto_id,
            $color_id,
            $stock,
            $imagenVariante
        );

        $stmtVar->execute();
    
                }
            }
        }
    }

    echo json_encode(["success" => true, "producto_id" => $producto_id]);
    exit;


/* =====================================================
   📌 DELETE
===================================================== */
case "DELETE":

    parse_str($_SERVER['QUERY_STRING'], $query);
    $id = $query['id'] ?? null;

    if ($id) {
        $stmt = $conn->prepare("DELETE FROM producto_color_talla WHERE producto_id=?");
        $stmt->bind_param("i", $id);
        $stmt->execute();

        $stmt = $conn->prepare("DELETE FROM producto WHERE id=?");
        $stmt->bind_param("i", $id);
        $stmt->execute();

        echo json_encode(["mensaje" => "Producto eliminado"]);
    } else {
        echo json_encode(["error" => "Falta el id"]);
    }
    exit;


/* =====================================================
   📌 PUT (editar producto)
===================================================== */
case "PUT":

    parse_str($_SERVER['QUERY_STRING'], $query);
    $id = $query['id'] ?? null;
    $data = json_decode(file_get_contents("php://input"), true);

    if (!$id) {
        echo json_encode(["error" => "Falta el id"]);
        exit;
    }

    $stmt = $conn->prepare("
        UPDATE producto
        SET referencia=?, descripcion=?, id_precio=?, id_categoria=?, id_proveedor=?
        WHERE id=?
    ");

    $stmt->bind_param(
        "ssdiii",
        $data['referencia'],
        $data['descripcion'],
        $data['id_precio'],
        $data['id_categoria'],
        $data['id_proveedor'],
        $id
    );

    $stmt->execute();

    $stmt = $conn->prepare("DELETE FROM producto_color_talla WHERE producto_id=?");
    $stmt->bind_param("i", $id);
    $stmt->execute();

    echo json_encode(["mensaje" => "Producto actualizado"]);
    exit;
}
?>
