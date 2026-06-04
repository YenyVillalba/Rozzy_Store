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

// ----------------------------------------------------------------
// LOGIN
// ----------------------------------------------------------------
if ($accion === "login") {
    if (!isset($data["correo_electronico"]) || !isset($data["contrasena"])) {
        echo json_encode(["status" => "error", "message" => "Faltan datos"]);
        exit;
    }

    $correo     = trim($data["correo_electronico"]);
    $contrasena = $data["contrasena"];

    $stmt = $conn->prepare("SELECT id, nombre, apellido, correo_electronico, contrasena, id_rol, fecha_registro
                            FROM usuario WHERE correo_electronico = ?");
    $stmt->bind_param("s", $correo);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        echo json_encode(["status" => "error", "message" => "Usuario no encontrado"]);
        exit;
    }

    $usuario = $result->fetch_assoc();
    $stmt->close();

    // Soportar contraseñas con hash Y contraseñas en texto plano (datos de prueba)
    $passwordOk = password_verify($contrasena, $usuario["contrasena"])
                  || $contrasena === $usuario["contrasena"];

    if ($passwordOk) {
        // Buscar dirección en tabla clientes
        $stmtC = $conn->prepare("SELECT id, direccion, telefono FROM clientes WHERE id_usuario = ?");
        $stmtC->bind_param("i", $usuario["id"]);
        $stmtC->execute();
        $cliente = $stmtC->get_result()->fetch_assoc();
        $stmtC->close();

        echo json_encode([
            "status"  => "success",
            "message" => "Login correcto",
            "usuario" => [
                "id"                 => $usuario["id"],
                "nombre"             => $usuario["nombre"],
                "apellido"           => $usuario["apellido"],
                "correo_electronico" => $usuario["correo_electronico"],
                "id_rol"             => $usuario["id_rol"],   // viene como string '1' o 'admin'
                "fecha_registro"     => $usuario["fecha_registro"],
                "id_cliente"         => $cliente["id"] ?? null,
                "direccion"          => $cliente["direccion"] ?? "",
                "telefono"           => $cliente["telefono"] ?? ""
            ]
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Contraseña incorrecta"]);
    }
}

// ----------------------------------------------------------------
// REGISTRO
// ----------------------------------------------------------------
elseif ($accion === "registro") {
    $required = ["nombre", "apellido", "correo_electronico", "contrasena"];
    foreach ($required as $field) {
        if (empty(trim($data[$field] ?? ""))) {
            echo json_encode(["status" => "error", "message" => "Falta el campo: $field"]);
            exit;
        }
    }

    $nombre    = trim($data["nombre"]);
    $apellido  = trim($data["apellido"]);
    $correo    = trim($data["correo_electronico"]);
    $contrasena = $data["contrasena"];
    // id_rol siempre 'cliente' para registros desde el front
    $id_rol = "cliente";

    // Verificar correo duplicado
    $check = $conn->prepare("SELECT id FROM usuario WHERE correo_electronico = ?");
    $check->bind_param("s", $correo);
    $check->execute();
    $check->store_result();
    if ($check->num_rows > 0) {
        echo json_encode(["status" => "error", "message" => "El correo ya está registrado"]);
        exit;
    }
    $check->close();

    $hashed = password_hash($contrasena, PASSWORD_DEFAULT);

    $stmt = $conn->prepare("INSERT INTO usuario (nombre, apellido, correo_electronico, contrasena, id_rol)
                            VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("sssss", $nombre, $apellido, $correo, $hashed, $id_rol);

    if ($stmt->execute()) {
        $nuevo_id = $conn->insert_id;
        $stmt->close();

        // Crear registro en clientes vinculado al usuario
        $nombreCompleto = $nombre . " " . $apellido;
        $stmtC = $conn->prepare("INSERT INTO clientes (nombre, correo, id_usuario, direccion) VALUES (?, ?, ?, '')");
        $stmtC->bind_param("ssi", $nombreCompleto, $correo, $nuevo_id);
        $stmtC->execute();
        $id_cliente = $conn->insert_id;
        $stmtC->close();

        echo json_encode([
            "status"  => "success",
            "message" => "Usuario registrado con éxito",
            "usuario" => [
                "id"                 => $nuevo_id,
                "nombre"             => $nombre,
                "apellido"           => $apellido,
                "correo_electronico" => $correo,
                "id_rol"             => $id_rol,
                "id_cliente"         => $id_cliente,
                "direccion"          => ""
            ]
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Error en la base de datos: " . $stmt->error]);
        $stmt->close();
    }
}

// ----------------------------------------------------------------
// OBTENER PERFIL COMPLETO (datos + pedidos)
// ----------------------------------------------------------------
elseif ($accion === "obtener_perfil") {
    if (!isset($data["id"])) {
        echo json_encode(["status" => "error", "message" => "ID no especificado"]);
        exit;
    }

    $id = intval($data["id"]);

    // Datos del usuario
    $stmtU = $conn->prepare("SELECT id, nombre, apellido, correo_electronico, id_rol, fecha_registro
                              FROM usuario WHERE id = ?");
    $stmtU->bind_param("i", $id);
    $stmtU->execute();
    $usuario = $stmtU->get_result()->fetch_assoc();
    $stmtU->close();

    if (!$usuario) {
        echo json_encode(["status" => "error", "message" => "Usuario no encontrado"]);
        exit;
    }

    // Dirección desde tabla clientes
    $stmtC = $conn->prepare("SELECT id, direccion, telefono FROM clientes WHERE id_usuario = ?");
    $stmtC->bind_param("i", $id);
    $stmtC->execute();
    $cliente = $stmtC->get_result()->fetch_assoc();
    $stmtC->close();

    // Pedidos: pedido.id_cliente referencia usuario.id directamente
    $stmtP = $conn->prepare("
        SELECT p.id, p.numero_factura, p.fecha_compra, p.estado, p.direccion,
               m.Descripcion AS metodo_pago,
               ROUND(SUM(d.cantidad * d.precio_unitario * (1 - COALESCE(d.porcentaje_descuento,0)/100)), 2) AS total
        FROM pedido p
        LEFT JOIN metodos_pago m ON p.id_metodo_pago = m.id
        LEFT JOIN pedido_detalle d ON p.id = d.id_pedido
        WHERE p.id_cliente = ?
        GROUP BY p.id
        ORDER BY p.fecha_compra DESC
    ");
    $stmtP->bind_param("i", $id);
    $stmtP->execute();
    $resPedidos = $stmtP->get_result();
    $pedidos = [];
    while ($row = $resPedidos->fetch_assoc()) {
        $pedidos[] = $row;
    }
    $stmtP->close();

    echo json_encode([
        "status"  => "success",
        "usuario" => [
            "id"                 => $usuario["id"],
            "nombre"             => $usuario["nombre"],
            "apellido"           => $usuario["apellido"],
            "correo_electronico" => $usuario["correo_electronico"],
            "id_rol"             => $usuario["id_rol"],
            "fecha_registro"     => $usuario["fecha_registro"],
            "id_cliente"         => $cliente["id"] ?? null,
            "direccion"          => $cliente["direccion"] ?? "",
            "telefono"           => $cliente["telefono"] ?? ""
        ],
        "pedidos" => $pedidos
    ]);
}

// ----------------------------------------------------------------
// ACTUALIZAR PERFIL
// ----------------------------------------------------------------
elseif ($accion === "actualizar_perfil") {
    if (!isset($data["id"])) {
        echo json_encode(["status" => "error", "message" => "ID no especificado"]);
        exit;
    }

    $id        = intval($data["id"]);
    $nombre    = trim($data["nombre"] ?? "");
    $apellido  = trim($data["apellido"] ?? "");
    $correo    = trim($data["correo_electronico"] ?? "");
    $direccion = trim($data["direccion"] ?? "");
    $telefono  = trim($data["telefono"] ?? "");

    // Actualizar usuario
    $stmtU = $conn->prepare("UPDATE usuario SET nombre=?, apellido=?, correo_electronico=? WHERE id=?");
    $stmtU->bind_param("sssi", $nombre, $apellido, $correo, $id);
    $stmtU->execute();
    $stmtU->close();

    // Actualizar o insertar dirección en clientes
    $stmtCheck = $conn->prepare("SELECT id FROM clientes WHERE id_usuario = ?");
    $stmtCheck->bind_param("i", $id);
    $stmtCheck->execute();
    $stmtCheck->store_result();

    if ($stmtCheck->num_rows > 0) {
        $nombreCompleto = $nombre . " " . $apellido;
        $stmtC = $conn->prepare("UPDATE clientes SET nombre=?, correo=?, direccion=?, telefono=? WHERE id_usuario=?");
        $stmtC->bind_param("ssssi", $nombreCompleto, $correo, $direccion, $telefono, $id);
        $stmtC->execute();
        $stmtC->close();
    } else {
        $nombreCompleto = $nombre . " " . $apellido;
        $stmtC = $conn->prepare("INSERT INTO clientes (nombre, correo, id_usuario, direccion, telefono) VALUES (?,?,?,?,?)");
        $stmtC->bind_param("ssiss", $nombreCompleto, $correo, $id, $direccion, $telefono);
        $stmtC->execute();
        $stmtC->close();
    }
    $stmtCheck->close();

    // Retornar datos actualizados
    $stmtGet = $conn->prepare("SELECT id, nombre, apellido, correo_electronico, id_rol FROM usuario WHERE id=?");
    $stmtGet->bind_param("i", $id);
    $stmtGet->execute();
    $usuarioActualizado = $stmtGet->get_result()->fetch_assoc();
    $stmtGet->close();

    $stmtGetC = $conn->prepare("SELECT id, direccion, telefono FROM clientes WHERE id_usuario=?");
    $stmtGetC->bind_param("i", $id);
    $stmtGetC->execute();
    $clienteActualizado = $stmtGetC->get_result()->fetch_assoc();
    $stmtGetC->close();

    // Guardar en localStorage desde el front actualizando
    echo json_encode([
        "status"  => "success",
        "message" => "Perfil actualizado correctamente",
        "usuario" => [
            "id"                 => $usuarioActualizado["id"],
            "nombre"             => $usuarioActualizado["nombre"],
            "apellido"           => $usuarioActualizado["apellido"],
            "correo_electronico" => $usuarioActualizado["correo_electronico"],
            "id_rol"             => $usuarioActualizado["id_rol"],
            "id_cliente"         => $clienteActualizado["id"] ?? null,
            "direccion"          => $clienteActualizado["direccion"] ?? "",
            "telefono"           => $clienteActualizado["telefono"] ?? ""
        ]
    ]);
}

// ----------------------------------------------------------------
// LISTAR USUARIOS (admin)
// ----------------------------------------------------------------
elseif ($accion === "listar") {
    $result = $conn->query("SELECT id, nombre, apellido, correo_electronico, id_rol, fecha_registro FROM usuario ORDER BY id DESC");
    $usuarios = [];
    while ($row = $result->fetch_assoc()) {
        $usuarios[] = [
            "id"       => $row["id"],
            "nombre"   => $row["nombre"],
            "apellido" => $row["apellido"],
            "email"    => $row["correo_electronico"],
            "rol"      => $row["id_rol"],
            "fecha"    => $row["fecha_registro"]
        ];
    }
    echo json_encode(["status" => "success", "usuarios" => $usuarios]);
}

// ----------------------------------------------------------------
// ELIMINAR USUARIO (admin)
// ----------------------------------------------------------------
elseif ($accion === "eliminar") {
    if (!isset($data["id"])) {
        echo json_encode(["status" => "error", "message" => "No se especificó el ID"]);
        exit;
    }
    $id   = intval($data["id"]);
    $stmt = $conn->prepare("DELETE FROM usuario WHERE id = ?");
    $stmt->bind_param("i", $id);
    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Usuario eliminado"]);
    } else {
        echo json_encode(["status" => "error", "message" => $stmt->error]);
    }
    $stmt->close();
}

// ----------------------------------------------------------------
// OBTENER UN USUARIO (admin)
// ----------------------------------------------------------------
elseif ($accion === "obtener") {
    if (!isset($data["id"])) {
        echo json_encode(["status" => "error", "message" => "ID no especificado"]);
        exit;
    }
    $id   = intval($data["id"]);
    $stmt = $conn->prepare("SELECT id, nombre, apellido, correo_electronico, id_rol FROM usuario WHERE id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result()->fetch_assoc();
    $stmt->close();

    if ($result) {
        echo json_encode(["status" => "success", "usuario" => $result]);
    } else {
        echo json_encode(["status" => "error", "message" => "No encontrado"]);
    }
}

// ----------------------------------------------------------------
// EDITAR USUARIO (admin)
// ----------------------------------------------------------------
elseif ($accion === "editar") {
    $id        = intval($data["id"]);
    $nombre    = trim($data["nombre"] ?? "");
    $apellido  = trim($data["apellido"] ?? "");
    $correo    = trim($data["correo_electronico"] ?? "");
    $contrasena = $data["contrasena"] ?? "";

    if ($contrasena) {
        $hashed = password_hash($contrasena, PASSWORD_DEFAULT);
        $stmt   = $conn->prepare("UPDATE usuario SET nombre=?, apellido=?, correo_electronico=?, contrasena=? WHERE id=?");
        $stmt->bind_param("ssssi", $nombre, $apellido, $correo, $hashed, $id);
    } else {
        $stmt = $conn->prepare("UPDATE usuario SET nombre=?, apellido=?, correo_electronico=? WHERE id=?");
        $stmt->bind_param("sssi", $nombre, $apellido, $correo, $id);
    }

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Usuario actualizado"]);
    } else {
        echo json_encode(["status" => "error", "message" => $stmt->error]);
    }
    $stmt->close();
}

// ----------------------------------------------------------------
// LOGOUT
// ----------------------------------------------------------------
elseif ($accion === "logout") {
    session_destroy();
    echo json_encode(["status" => "success", "message" => "Sesión cerrada"]);
}

else {
    echo json_encode(["status" => "error", "message" => "Acción no reconocida: $accion"]);
}
?>
