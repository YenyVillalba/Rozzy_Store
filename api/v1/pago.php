<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST");

$input = file_get_contents("php://input");
$data = json_decode($input, true);

if (!$data) {
    echo json_encode(["error" => "No llegaron datos"]);
    exit;
}

$total = isset($data["total"]) ? (int)$data["total"] : 0;

if ($total <= 0) {
    echo json_encode(["error" => "Total inválido"]);
    exit;
}

// Convertir a centavos
$totalCentavos = $total * 100;

$reference = "PEDIDO_" . time(); // genera uno único

echo json_encode([
  "url_pago" => "https://checkout.wompi.co/p/?public-key=TU_PUBLIC_KEY&currency=COP&amount-in-cents=$totalCentavos&reference=$reference"
]);