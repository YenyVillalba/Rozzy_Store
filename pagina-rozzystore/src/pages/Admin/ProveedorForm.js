import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ProveedorForm.css";

const ProveedorForm = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: "",
    referencia: "",
    direccion: ""
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const guardarProveedor = async () => {
    if (!form.nombre.trim()) {
      alert("El nombre del proveedor es obligatorio");
      return;
    }

    try {
      const response = await fetch("http://localhost/api/v1/proveedor.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      if (!response.ok) {
        throw new Error("Error al guardar proveedor");
      }

      await response.json();

      alert("Proveedor creado correctamente");

      // Volver al formulario de productos
      navigate("/admin/productos/nuevo");

    } catch (error) {
      console.error("❌ Error:", error);
      alert("Ocurrió un error al guardar el proveedor");
    }
  };

  return (
    <div className="proveedor-page">
      <h2>Agregar proveedor</h2>

      <label>Nombre del proveedor</label>
      <input
        type="text"
        name="nombre"
        placeholder="Ej: Proveedor XYZ"
        value={form.nombre}
        onChange={handleChange}
      />

      <label>Referencia</label>
      <input
        type="text"
        name="referencia"
        placeholder="VG 7130 "
        value={form.referencia}
        onChange={handleChange}
      />

      <label>Direccion</label>
      <input
        type="text"
        name="direccion"
        placeholder="Ej: CC. Gran Sam, Local 219"
        value={form.direccion}
        onChange={handleChange}
      />

      <div className="acciones">
        <button className="btn-guardar" onClick={guardarProveedor}>
          Guardar proveedor
        </button>

        <button
          className="btn-cancelar"
          onClick={() => navigate(-1)}
        >
          Cancelar
        </button>
      </div>
    </div>
  );
};

export default ProveedorForm;
