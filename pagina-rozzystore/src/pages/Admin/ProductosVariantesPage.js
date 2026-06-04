import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./ProductosVariantesPage.css";

const BACKEND_URL = "http://localhost/api/v1";


const ProductoVariantesPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [variantes, setVariantes] = useState([]);
  const [productoInfo, setProductoInfo] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarVariantes = async () => {
      try {
        setCargando(true);
        const res = await fetch(`http://localhost/api/v1/producto.php?id=${id}&opcion=1`);
        if (!res.ok) throw new Error("Error al cargar variantes");

        const data = await res.json();
        console.log("🔍 DATA COMPLETA DEL BACKEND:", data);

        if (data.length === 0) {
          setVariantes([]);
          setCargando(false);
          return;
        }

        // Guardar información general del producto
        setProductoInfo({
          referencia: data[0].referencia, 
          descripcion: data[0].producto_descripcion,
          precio: data[0].id_precio,
          proveedor: data[0].proveedor,
          imagen: data[0].imagen
        });

        // Agrupar por color
        const grupoPorColor = data.reduce((acc, item) => {
          const colorKey = item.color_id || 'sin-color';
          
          if (!acc[colorKey]) {
            acc[colorKey] = {
              color_id: item.color_id,
              color_nombre: item.color_nombre || 'Sin color',
              imagen: item.imagen,
              tallas: []
            };
          }
          
          // Agregar información de talla - ahora con el nombre correcto
          if (item.talla_id) {
            acc[colorKey].tallas.push({
              talla_id: item.talla_id,
              talla_nombre: item.talla_nombre || `Talla ${item.talla_id}`,
              stock: item.stock || 0
            });
          }
          
          return acc;
        }, {});

        const result = Object.values(grupoPorColor);
        console.log("🎨 Variantes agrupadas:", result);
        setVariantes(result);
        
      } catch (err) {
        console.error("❌ Error cargando variantes:", err);
        alert("Error al cargar las variantes del producto");
      } finally {
        setCargando(false);
      }
    };

    cargarVariantes();
  }, [id]);

 useEffect(() => {
    console.log(productoInfo);
  }, [productoInfo]);

  if (cargando) {
    return (
      <div className="p-6">
        <div className="text-center py-8">
          <p>Cargando variantes del producto...</p>
        </div>
      </div>
    );
  }
console.log(productoInfo);
  return (
    <div className="containner">
      {/* Información del producto */}
      {productoInfo && (
  <div className="producto-info">
    <h1 className="text-2xl font-bold text-gray-800">
      {productoInfo.referencia} — {productoInfo.descripcion}
    </h1>
    <div className="mt-2 flex gap-6 text-sm text-gray-600">
      <span><strong>Precio:</strong> ${Number(productoInfo.precio).toLocaleString("es-CO")}</span>
      <span><strong>Proveedor:</strong> {productoInfo.proveedor}</span>
      <span><strong>ID:</strong> #{id}</span>
    </div>
  </div>
)}

{/* Imagen principal del producto */}
{productoInfo?.imagen && (
  <div className="producto-imagen-principal">
    <img
      src={encodeURI(`${BACKEND_URL}/${productoInfo.imagen}`)}
      alt={productoInfo.descripcion}
      className="img-principal"
    />
  </div>
)}


      <div className="header-producto">
  <h2 className="titulo-producto">
    Variantes del Producto
  </h2>
  <button
    onClick={() => navigate(-1)}
    className="btn-danger px-4 py-2 text-white rounded transition-colors"
  >
    ← Volver
  </button>
</div>




      {variantes.length > 0 ? (
        <div className="space-y-6">
          {variantes.map((variante, index) => (
            <div key={variante.color_id || index} className="card">
              <div className="flex items-start gap-4 mb-4">
                {variante.imagen && (
                  <img
  src={encodeURI(`${BACKEND_URL}/${variante.imagen}`)}
  alt={variante.color_nombre}
  className="img-color"
/>

                )}
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    Color: {variante.color_nombre}
                  </h3>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span><strong>{variante.tallas.length}</strong> talla(s)</span>
                    <span><strong>{variante.tallas.reduce((sum, t) => sum + (parseInt(t.stock) || 0), 0)}</strong> unidades totales</span>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="table">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="border border-gray-300 p-3 text-left font-semibold text-gray-700">Talla</th>
                      <th className="border border-gray-300 p-3 text-left font-semibold text-gray-700">Stock Disponible</th>
                      <th className="border border-gray-300 p-3 text-left font-semibold text-gray-700">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {variante.tallas.map((talla, tallaIndex) => (
                      <tr 
                        key={talla.talla_id || tallaIndex} 
                        className={tallaIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50 hover:bg-gray-100'}
                      >
                        <td className="border border-gray-300 p-3 font-medium text-gray-900">
                          {talla.talla_nombre}
                        </td>
                        <td className="border border-gray-300 p-3">
                          <span className="font-semibold">{talla.stock}</span> unidades
                        </td>
                        <td className="border border-gray-300 p-3">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                            talla.stock > 0 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {talla.stock > 0 ? 'Disponible' : 'Sin stock'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="text-gray-500 text-lg mb-4">
            <p>No hay variantes registradas para este producto.</p>
          </div>
          <button
            onClick={() => navigate(`/admin/productos/editar/${id}`)}
            className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            Agregar Variantes
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductoVariantesPage;