import React, { useState, useEffect } from "react";
import "./AdminUsuarios.css";
import { useNavigate } from "react-router-dom";

const AdminUsuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const navigate = useNavigate();

  const cargarUsuarios = async () => {
    try {
      const res = await fetch("http://localhost/api/v1/usuario.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accion: "listar" }),
      });
      const data = await res.json();
      if (data.status === "success") {
        setUsuarios(data.usuarios);
      } else {
        console.error("Error listar:", data.message);
      }
    } catch (err) {
      console.error("Error de conexión al listar:", err);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  // Eliminar usuario definitivamente
  const eliminarUsuario = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar este usuario?")) return;

    try {
      const response = await fetch("http://localhost/api/v1/usuario.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accion: "eliminar", id }),
      });

      const data = await response.json();
      if (data.status === "success") {
        // actualizar estado usando la versión anterior para evitar problemas de cierre
        setUsuarios((prev) => prev.filter((u) => u.id !== id));
        alert("Usuario eliminado con éxito");
      } else {
        alert("Error: " + data.message);
      }
    } catch (error) {
      console.error("Error en fetch eliminar:", error);
      alert("Error de conexión con el servidor");
    }
  };

  const editarAdmin = (id) => {
    navigate(`/admin/editar/${id}`);
  };

  return (
    <div className="admin-usuarios">
      <div className="header-admin">
        <button className="btn-volver-panel" onClick={() => navigate('/admin')}>← Panel</button>
        <h2>Gestión de Administradores</h2>
        <button className="btn-agregar" onClick={() => navigate("/admin/agregar-admin")}>
          Agregar Administrador
        </button>
      </div>

      <table className="tabla-usuarios">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>E-mail</th>
            <th>Rol</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.nombre} {u.apellido}</td>
              <td>{u.email}</td>
              <td>{u.rol}</td>
              <td>
                {u.rol === "admin" && (
                  <>
                    <button className="btn btn-ghost" onClick={() => editarAdmin(u.id)}>Editar</button>
                    <button className="btn btn-danger" onClick={() => eliminarUsuario(u.id)}>Eliminar</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminUsuarios;
