<?php
include("../../conexion/conexion.php"); // asegúrate de que el nombre sea igual al de tus otros archivos

// Acción para listar los métodos de pago
if (isset($_GET["accion"]) && $_GET["accion"] === "listar") {
    $sql = "SELECT id, Descripcion FROM metodos_pago";
    $result = $conn->query($sql);

    $metodos = [];
    while ($row = $result->fetch_assoc()) {
        $metodos[] = $row;
    }

    echo json_encode($metodos);
}
?>
