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

switch($method) {

    // 📌 Listar pedidos
    case "GET":
       if (isset($_GET['id'])) {
    $id = intval($_GET['id']);

    // 🧾 INFO GENERAL
    $sqlPedido = "SELECT p.*, 
                         c.nombre AS nombre_cliente, 
                         c.correo AS email,
                         m.Descripcion AS metodo_pago
                  FROM pedido p
                  LEFT JOIN clientes c ON p.id_cliente = c.id
                  LEFT JOIN metodos_pago m ON p.id_metodo_pago = m.id
                  WHERE p.id = $id";

    $pedido = $conn->query($sqlPedido)->fetch_assoc();

    // 🛒 PRODUCTOS DEL PEDIDO
    $sqlDetalle = "SELECT 
                      d.cantidad,
                      d.precio_unitario,
                      d.porcentaje_descuento,
                      CONCAT(pr.referencia, ' - ', pr.descripcion) AS producto
                   FROM pedido_detalle d
                   LEFT JOIN producto pr ON d.id_producto = pr.id
                   WHERE d.id_pedido = $id";

    $resDetalle = $conn->query($sqlDetalle);

    $productos = [];
    while ($row = $resDetalle->fetch_assoc()) {
        $productos[] = $row;
    }

    // 📦 RESPUESTA COMPLETA
    echo json_encode([
        "pedido" => $pedido,
        "productos" => $productos
    ], JSON_UNESCAPED_UNICODE);
} else {
           $sql = "
SELECT 
    p.id,
    c.nombre AS nombre_cliente,
    p.iva,
    p.numero_factura,
    p.fecha_compra,
    p.estado, 
    m.Descripcion AS metodo_pago,
    ROUND(SUM(d.cantidad * d.precio_unitario * (1 - (d.porcentaje_descuento / 100))), 2) AS total_compra
FROM pedido p
LEFT JOIN clientes c ON p.id_cliente = c.id
LEFT JOIN metodos_pago m ON p.id_metodo_pago = m.id
LEFT JOIN pedido_detalle d ON p.id = d.id_pedido
GROUP BY p.id
ORDER BY p.fecha_compra DESC
";


            $res = $conn->query($sql);
            $pedidos = [];
            while($row = $res->fetch_assoc()) {
                $pedidos[] = $row;
            }
            echo json_encode($pedidos, JSON_UNESCAPED_UNICODE);
        }
        break;

    // 📌 Crear pedido
    case "POST":
        $data = json_decode(file_get_contents("php://input"), true);

       $stmt = $conn->prepare("
            INSERT INTO pedido (id_cliente, iva, numero_factura, fecha_compra, id_vendedor, id_metodo_pago, direccion)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");

        $stmt->bind_param(
            "idisiis",
            $data['id_cliente'],
            $data['iva'],
            $data['numero_factura'],
            $data['fecha_compra'],
            $data['id_vendedor'],
            $data['id_metodo_pago'],
            $data['direccion'],
        );


        if($stmt->execute()){
            echo json_encode(["success" => true, "pedido_id" => $conn->insert_id]);
        } else {
            echo json_encode(["success" => false, "error" => $conn->error]);
        }
        break;

    // 📌 Actualizar pedido
    case "PUT":
        $data = json_decode(file_get_contents("php://input"), true);
        if(!isset($data['id'])){
            echo json_encode(["error" => "Falta id"]);
            exit;
        }

       $stmt = $conn->prepare("
        UPDATE pedido
        SET estado=?
        WHERE id=?
    ");

    $stmt->bind_param(
        "si",
        $data['estado'],
        $data['id']
    );

    if($stmt->execute()){
        echo json_encode(["success" => true, "message" => "Estado actualizado"]);
    } else {
        echo json_encode(["success" => false, "error" => $conn->error]);
    }
    break;
    // 📌 Eliminar pedido
    case "DELETE":
        parse_str($_SERVER['QUERY_STRING'], $query);
        $id = $query['id'] ?? null;
        if($id){
            $stmt = $conn->prepare("DELETE FROM pedido WHERE id=?");
            $stmt->bind_param("i", $id);
            if($stmt->execute()){
                echo json_encode(["success" => true, "message" => "Pedido eliminado"]);
            } else {
                echo json_encode(["success" => false, "error" => $conn->error]);
            }
        } else {
            echo json_encode(["error" => "Falta id"]);
        }
        break;
}
?>
