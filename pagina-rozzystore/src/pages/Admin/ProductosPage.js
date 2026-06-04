import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ProductosPage.css"; 
import { FaEye, FaPencilAlt, FaTimes } from 'react-icons/fa';

const ProductosPage = () => {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const navigate = useNavigate();

  // 🔹 Cargar categorías y productos desde backend
  useEffect(() => {
    cargarCategorias();
    cargarProductos();
  }, []);

  const cargarCategorias = async () => {
    try {
      const res = await fetch("http://localhost/api/v1/categoria.php");
      if (!res.ok) throw new Error("Error al cargar categorías");
      const data = await res.json();
      setCategorias(data);
    } catch (err) {
      console.error("❌ Error cargando categorías:", err);
    }
  };

  const cargarProductos = async () => {
    try {
      const res = await fetch("http://localhost/api/v1/producto.php");
      if (!res.ok) throw new Error("Error al cargar productos");
      const data = await res.json();
      setProductos(data); // 🔹 data es un array directamente
      console.log("📦 Productos recibidos del backend:", data);
    } catch (err) {
      console.error("❌ Error cargando productos:", err);
    }
  };

  // 🔹 Ir a página de agregar producto
  const handleAgregar = () => {
    navigate("/admin/productos/nuevo");
  };

  // 🔹 Ir a página de editar producto
  const handleEditar = (id) => {
    navigate(`/admin/productos/editar/${id}`);
  };

  // 🔹 Eliminar producto
  const handleEliminar = async (id) => {
    if (!window.confirm("¿Eliminar este producto?")) return;
    try {
      await fetch(`http://localhost/api/v1/producto.php?id=${id}`, {
        method: "DELETE",
      });
      setProductos((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      console.error("Error eliminando producto:", error);
    }
  };

  // 🔹 Ver producto
  const handleVer = (id) => {
    navigate(`/admin/productos/ver/${id}`);
  };

  return (
    <div className="productos-page">
      {/* Encabezado */}
      <div className="productos-header">
        <button className="btn-volver-panel" onClick={() => navigate('/admin')}>← Panel</button>
        <h2 className="productos-title">Gestión de Productos</h2>
        <button className="btn-agregar" onClick={handleAgregar}>
          + Agregar producto
        </button>
      </div>

      {/* Tabla de productos */}
      <div className="productos-card">
        <div className="tabla-wrap">
          <table className="tabla-productos">
            <thead>
              <tr>
                <th>ID</th>
                <th>Proveedor</th>
                <th>Nombre</th>
                <th>Tipo</th>
                <th>Precio</th>
                <th>Stock</th>
                <th style={{ width: 220 }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.length ? (
                productos.map((p) => {
                  const nombreCategoria = categorias.find(
  (cat) => Number(cat.id) === Number(p.id_categoria)
)?.descripcion;

                  return (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.proveedor || "-"}</td>
                      <td>{p.descripcion || p.nombre}</td>
                      <td>{nombreCategoria || p.tipo}</td>
                      <td>${Number(p.id_precio).toLocaleString("es-CO")}</td>
                      <td>{p.stock ?? "-"}</td>
                      <td>
                        <div className="col-acciones">
                          <button
                            className="btn btn-ghost"
                            onClick={() => handleEditar(p.id)}
                            title="Editar"
                          >
                            <FaPencilAlt />
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleEliminar(p.id)}
                            title="Eliminar"
                          >
                            <FaTimes />
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleVer(p.id)}
                            title="Ver Producto"
                          >
                            <FaEye />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7">
                    <div className="empty-state">
                      <h4>Sin productos todavía</h4>
                      <p>Agrega tu primer producto para empezar a vender en Rozzy.</p>
                      <div className="empty-cta">
                        <button className="btn-agregar" onClick={handleAgregar}>
                          + Agregar producto
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ProductosPage;
