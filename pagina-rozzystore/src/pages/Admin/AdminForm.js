import React, { useState } from "react";
import "./AdminForm.css";

const AdminForm = ({ onClose }) => {
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "", 
    email: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Las contraseñas no coinciden");
      return;
    }

    try {
      const response = await fetch("http://localhost/api/v1/usuario.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accion: "registro",
          nombre: formData.nombre,
          apellido: formData.apellido || "-", // 👈 manda un valor si está vacío
          correo_electronico: formData.email,
          contrasena: formData.password,
          id_rol: 1 // 👈 1 = admin
        })
      });

      const data = await response.json();
      console.log("Respuesta del backend:", data);

      if (data.status === "success") {
        alert("Administrador creado con éxito");
        onClose();
      } else {
        alert("Error: " + data.message);
      }
    } catch (error) {
      console.error("Error en fetch:", error);
      alert("Error en la conexión con el servidor");
    }
  };

  return (
    <div className="form-overlay">
      <div className="form-container">
        <h2>Agregar Administrador</h2>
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
            placeholder="Contraseña"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirmar contraseña"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />

          <div className="form-buttons">
            <button type="submit" className="btn-guardar">Guardar</button>
            <button type="button" className="btn-cancelar" onClick={onClose}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminForm;
