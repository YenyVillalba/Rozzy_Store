import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from "recharts";
import "./Reportes.css";

const Reportes = () => {
  const [ventas, setVentas] = useState([]);
  const [resumen, setResumen] = useState({});
  const [vista, setVista] = useState(null);
  const navigate = useNavigate();

  // 📊 Cargar ventas
  useEffect(() => {
    fetch("http://localhost/api/v1/ventas.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accion: "listar" }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.status === "success") {
          const ventasNumericas = data.ventas.map((v) => ({
            ...v,
            producto: v.producto + v.id,
            precio_total: Number(v.precio_total),
            cantidad: Number(v.cantidad),
          }));
          setVentas(ventasNumericas);
        }
      });

    // 📈 Cargar resumen
    fetch("http://localhost/api/v1/ventas.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accion: "resumen" }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.status === "success") {
          setResumen(data);
        }
      });
  }, []);

  return (
    <div className="reportes-container">
      <div className="reportes-header">
        <button className="btn-volver-panel" onClick={() => navigate('/admin')}>← Panel</button>
        <h2>📊 Reporte de Ventas</h2>
      </div>

      {/* 🔥 TARJETAS */}
      <div className="dashboard-cards">
        <div className="card" onClick={() => setVista("mas")}>
          <span>🏆</span>
          <h4>Más vendido</h4>
          <p>{resumen.mas_vendido?.descripcion || "-"}</p>
        </div>

        <div className="card" onClick={() => setVista("menos")}>
          <span>📉</span>
          <h4>Menos vendido</h4>
          <p>{resumen.menos_vendido?.descripcion || "-"}</p>
        </div>

        <div className="card" onClick={() => setVista("nuevos")}>
          <span>🆕</span>
          <h4>Nuevos</h4>
          <p>{resumen.nuevos_usuarios || 0}</p>
        </div>

        <div className="card" onClick={() => setVista("activos")}>
          <span>👥</span>
          <h4>Activos</h4>
          <p>{resumen.usuarios_activos || 0}</p>
        </div>
      </div>

      {/* 🔽 DETALLE DINÁMICO */}
      {vista && (
        <div className="detalle">
          {vista === "mas" && (
            <>
              <h3>🏆 Producto más vendido</h3>
              <p>{resumen.mas_vendido?.descripcion}</p>
            </>
          )}

          {vista === "menos" && (
            <>
              <h3>📉 Producto menos vendido</h3>
              <p>{resumen.menos_vendido?.descripcion}</p>
            </>
          )}

          {vista === "nuevos" && (
            <>
              <h3>🆕 Nuevos usuarios (últimos 7 días)</h3>
              <p>{resumen.nuevos_usuarios}</p>
            </>
          )}

          {vista === "activos" && (
            <>
              <h3>👥 Usuarios activos</h3>
              <p>{resumen.usuarios_activos}</p>
            </>
          )}
        </div>
      )}

      {/* 📊 GRÁFICA */}
      <h3>Ventas</h3>
      {ventas.length === 0 ? (
        <p>No hay ventas registradas.</p>
      ) : (
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={ventas}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="producto" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="precio_total" fill="#a45c85" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default Reportes;