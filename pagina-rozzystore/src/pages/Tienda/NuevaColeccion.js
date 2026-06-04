import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './NuevaColeccion.css';

const API = "http://localhost/api/v1";

const NuevaColeccion = () => {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando]   = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    cargarUltimos();
  }, []);

  const cargarUltimos = async () => {
    setCargando(true);
    try {
      const res  = await fetch(`${API}/producto.php`);
      const data = await res.json();
      if (Array.isArray(data)) {
        const ultimos = [...data]
          .sort((a, b) => Number(b.id) - Number(a.id))
          .slice(0, 8);
        setProductos(ultimos);
      }
    } catch (e) {
      console.error('Error:', e);
    } finally {
      setCargando(false);
    }
  };

  const imagenSrc = (img) => {
    if (!img) return null;
    if (img.startsWith('http')) return img;
    return `${API}/${img}`;
  };

  return (
    <div className="coleccion-container">

      <div className="coleccion-header">
        <h2>✨ Nueva Colección</h2>
        <p className="coleccion-subtitulo">
          Los últimos estilos que llegaron a Rozzy Store
        </p>
      </div>

      {cargando && (
        <div className="coleccion-estado">
          <div className="coleccion-spinner" />
          <p>Cargando nueva colección...</p>
        </div>
      )}

      {!cargando && productos.length === 0 && (
        <div className="coleccion-estado">
          <p>No hay productos disponibles aún.</p>
        </div>
      )}

      {!cargando && productos.length > 0 && (
        <>
          <div className="coleccion-grid">
            {productos.map(p => (
              <div
                className="coleccion-card"
                key={p.id}
                onClick={() => navigate(`/producto/${p.id}`)}
              >
                <span className="coleccion-badge">NUEVO</span>

                <div className="coleccion-img-wrap">
                  {imagenSrc(p.imagen) ? (
                    <img
                      src={imagenSrc(p.imagen)}
                      alt={p.descripcion}
                      className="coleccion-img"
                      onError={e => {
                        e.target.style.display = 'none';
                        e.target.parentNode.querySelector('.coleccion-placeholder').style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div
                    className="coleccion-placeholder"
                    style={{ display: imagenSrc(p.imagen) ? 'none' : 'flex' }}
                  >
                    👟
                  </div>
                </div>

                <div className="coleccion-info">
                  <p className="coleccion-nombre">{p.descripcion}</p>
                  <p className="coleccion-precio">
                    ${Number(p.id_precio).toLocaleString('es-CO')} COP
                  </p>
                  <button
                    className="coleccion-btn"
                    onClick={e => {
                      e.stopPropagation();
                      navigate(`/producto/${p.id}`);
                    }}
                  >
                    Ver producto
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="coleccion-footer">
            <button
              className="coleccion-btn-todos"
              onClick={() => navigate('/Products')}
            >
              Ver todos los productos →
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default NuevaColeccion;
