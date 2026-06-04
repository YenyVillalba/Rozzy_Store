import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

const AdminEditForm = () => {
  const { id } = useParams(); // ID del admin desde la URL
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    email: "",
    password: "",
  });

  // Cargar datos del admin
  useEffect(() => {
    fetch("http://localhost/api/v1/usuario.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accion: "obtener", id }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.status === "success") {
          setFormData({
            nombre: data.usuario.nombre,
            apellido: data.usuario.apellido,
            email: data.usuario.correo_electronico,
            password: "",
          });
        } else {
          alert("Error: " + data.message);
        }
      })
      .catch((err) => console.error("Error:", err));
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const response = await fetch("http://localhost/api/v1/usuario.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        accion: "editar",
        id,
        nombre: formData.nombre,
        apellido: formData.apellido,
        correo_electronico: formData.email,
        contrasena: formData.password || null,
      }),
    });

    const data = await response.json();
    if (data.status === "success") {
      alert("Administrador actualizado con éxito");
      navigate("/admin/usuarios");
    } else {
      alert("Error: " + data.message);
    }
  };

  return (
    <div className="form-overlay">
      <div className="form-container">
        <h2>Editar Administrador</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="nombre"
            placeholder="Nombre"
            value={formData.nombre}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="apellido"
            placeholder="Apellido"
            value={formData.apellido}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Correo electrónico"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Nueva contraseña (opcional)"
            value={formData.password}
            onChange={handleChange}
          />
          <div className="form-buttons">
            <button type="submit" className="btn-guardar">
              Guardar cambios
            </button>
            <button
              type="button"
              className="btn-cancelar"
              onClick={() => navigate("/admin/usuarios")}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminEditForm;
