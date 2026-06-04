import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./PedidosAdmin.css";

function PedidosAdmin() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null);
  const navigate = useNavigate();

  // 🔄 Cargar pedidos
  const fetchPedidos = async () => {
    try {
      const res = await fetch("http://localhost/api/v1/pedidos.php");
      const data = await res.json();
      setPedidos(data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPedidos();
    const interval = setInterval(fetchPedidos, 5000);
    return () => clearInterval(interval);
  }, []);

  // 🔍 Ver detalle del pedido
  const verDetalle = async (id) => {
  try {
    const res = await fetch(`http://localhost/api/v1/pedidos.php?id=${id}`);
    const data = await res.json();
    setPedidoSeleccionado(data);
  } catch (error) {
    console.error(error);
  }
};

  // 🔄 Cambiar estado
  const cambiarEstado = async (id, nuevoEstado) => {
    try {
      const res = await fetch("http://localhost/api/v1/pedidos.php", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: id,
          estado: nuevoEstado,
        }),
      });

      const data = await res.json();

      if (data.success) {
        fetchPedidos();
      } else {
        console.error(data.error);
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <p>Cargando pedidos...</p>;

  return (
    <div className="pedidos-container">
      <div className="pedidos-header">
        <button className="btn-volver-panel" onClick={() => navigate('/admin')}>← Panel</button>
        <h2>Pedidos</h2>
      </div>

      {/* 🔹 TABLA */}
      <table className="tabla-pedidos">
        <thead>
          <tr>
            <th>ID</th>
            <th>Cliente</th>
            <th>IVA</th>
            <th>Factura</th>
            <th>Fecha</th>
            <th>Estado</th>
            <th>Método Pago</th>
            <th>Total Compra</th>
          </tr>
        </thead>

        <tbody>
          {pedidos.map((p) => (
            <tr
              key={p.id}
              onClick={() => verDetalle(p.id)}
              style={{ cursor: "pointer" }}
            >
              <td>{p.id}</td>
              <td>{p.nombre_cliente}</td>
              <td>{p.iva}</td>
              <td>{p.numero_factura}</td>
              <td>{p.fecha_compra}</td>

              {/* 🔹 ESTADO */}
              <td>
                <select
                  className={`estado-select ${p.estado?.replace(" ", "-")}`}
                  value={p.estado}
                  onClick={(e) => e.stopPropagation()} // 👈 evita conflicto
                  onChange={(e) => cambiarEstado(p.id, e.target.value)}
                >
                  <option value="pendiente">Pendiente</option>
                  <option value="en proceso">En proceso</option>
                  <option value="enviado">Enviado</option>
                  <option value="entregado">Entregado</option>
                </select>
              </td>

              <td>{p.metodo_pago}</td>
              <td>{p.total_compra}</td>
            </tr>
          ))}
        </tbody>
      </table>

     {pedidoSeleccionado && (
  <div className="detalle-pedido">
    <h3>🧾 Pedido #{pedidoSeleccionado.pedido.id}</h3>

    <p><strong>Cliente:</strong> {pedidoSeleccionado.pedido.nombre_cliente}</p>
    <p><strong>Email:</strong> {pedidoSeleccionado.pedido.email}</p>
    <p><strong>Fecha:</strong> {pedidoSeleccionado.pedido.fecha_compra}</p>
    <p><strong>Dirección:</strong> {pedidoSeleccionado.pedido.direccion}</p>
    <p><strong>Método de pago:</strong> {pedidoSeleccionado.pedido.metodo_pago}</p>

    <h4>🛒 Productos</h4>

    <table className="tabla-detalle">
      <thead>
        <tr>
          <th>Producto</th>
          <th>Cantidad</th>
          <th>Precio</th>
          <th>Descuento</th>
          <th>Subtotal</th>
        </tr>
      </thead>
      <tbody>
        {pedidoSeleccionado.productos.map((prod, index) => (
          <tr key={index}>
            <td>{prod.producto}</td>
            <td>{prod.cantidad}</td>
            <td>${prod.precio_unitario}</td>
            <td>{prod.porcentaje_descuento}%</td>
            <td>
              $
              {(
                prod.cantidad *
                prod.precio_unitario *
                (1 - prod.porcentaje_descuento / 100)
              ).toFixed(2)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>

    <button onClick={() => setPedidoSeleccionado(null)}>
      Cerrar
    </button>
  </div>
)}
    </div>
  );
}

export default PedidosAdmin;