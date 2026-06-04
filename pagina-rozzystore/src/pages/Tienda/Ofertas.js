import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaClock } from 'react-icons/fa';
import './Ofertas.css';

const API = "http://localhost/api/v1";

const Ofertas = () => {
  const [ofertas, setOfertas]   = useState([]);
  const [cargando, setCargando] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    cargarOfertas();
  }, []);

  const cargarOfertas = async () => {
    setCargando(true);
    try {
      const res  = await fetch(`${API}/oferta.php`);
      const data = await res.json();
      if (data.status === 'success') setOfertas(data.ofertas);
    } catch (e) {
      console.error('Error cargando ofertas:', e);
    } finally {
      setCargando(false);
    }
  };

  const imagenSrc = (img) => {
    if (!img) return null;
    if (img.startsWith('http')) return img;
    return `${API}/${img}`;
  };

  const formatFecha = (f) =>
    f ? new Date(f).toLocaleDateString('es-CO', {
      day: 'numeric', month: 'long', year: 'numeric'
    }) : '';

  const diasRestantes = (hasta) => {
    const hastaDt = new Date(hasta.replace(' ', 'T'));
    const diff = hastaDt - new Date();
    const dias = Math.ceil(diff / (1000 * 60 * 60 * 24));
    if (dias <= 0) return null;
    if (dias === 1) return '¡Último día!';
    return `${dias} días restantes`;
  };

  return (
    <div className="ofertas-container">

      {/* Header */}
      <div className="ofertas-header">
        <h2>🏷️ Ofertas Especiales</h2>
        <p className="ofertas-subtitulo">
          Aprovecha los mejores precios en calzado y moda Rozzy Store
        </p>
      </div>

      {/* Cargando */}
      {cargando && (
        <div className="ofertas-estado">
          <div className="ofertas-spinner" />
          <p>Cargando ofertas...</p>
        </div>
      )}

      {/* Sin ofertas */}
      {!cargando && ofertas.length === 0 && (
        <div className="ofertas-estado">
          <div className="ofertas-vacio">
            <span>🏷️</span>
            <h3>No hay ofertas activas en este momento</h3>
            <p>Vuelve pronto, ¡siempre tenemos nuevas promociones!</p>
            <button
              className="ofertas-btn-productos"
              onClick={() => navigate('/Products')}
            >
              Ver todos los productos
            </button>
          </div>
        </div>
      )}

      {/* Grid ofertas */}
      {!cargando && ofertas.length > 0 && (
        <>
          <p className="ofertas-contador">
            {ofertas.length} {ofertas.length === 1 ? 'oferta disponible' : 'ofertas disponibles'}
          </p>

          <div className="ofertas-grid">
            {ofertas.map(o => {
              const dias = diasRestantes(o.fecha_hasta);
              return (
                <div
                  className="oferta-card"
                  key={o.id}
                  onClick={() => navigate(`/producto/${o.id_producto}`)}
                >
                  {/* Badge descuento */}
                  <div className="oferta-badge-descuento">
                    -{o.porcentaje_descuento}%
                  </div>

                  {/* Imagen */}
                  <div className="oferta-img-wrap">
                    {imagenSrc(o.imagen) ? (
                      <img
                        src={imagenSrc(o.imagen)}
                        alt={o.producto_nombre}
                        className="oferta-img"
                        onError={e => {
                          e.target.style.display = 'none';
                          e.target.parentNode.querySelector('.oferta-placeholder').style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div
                      className="oferta-placeholder"
                      style={{ display: imagenSrc(o.imagen) ? 'none' : 'flex' }}
                    >
                      👟
                    </div>
                  </div>

                  {/* Info */}
                  <div className="oferta-info">
                    {o.descripcion && (
                      <p className="oferta-descripcion">{o.descripcion}</p>
                    )}
                    <h4 className="oferta-nombre">{o.producto_nombre}</h4>

                    {/* Precios */}
                    <div className="oferta-precios">
                      <span className="oferta-precio-original">
                        ${Number(o.precio_original).toLocaleString('es-CO')}
                      </span>
                      <span className="oferta-precio-nuevo">
                        ${Number(o.precio_oferta).toLocaleString('es-CO')} COP
                      </span>
                    </div>

                    {/* Ahorro */}
                    <p className="oferta-ahorro">
                      Ahorras ${(Number(o.precio_original) - Number(o.precio_oferta)).toLocaleString('es-CO')} COP
                    </p>

                    {/* Tiempo restante */}
                    {dias && (
                      <p className="oferta-tiempo">
                        <FaClock /> {dias}
                      </p>
                    )}

                    {/* Vigencia */}
                    <p className="oferta-vigencia">
                      Hasta {formatFecha(o.fecha_hasta)}
                    </p>

                    <button
                      className="oferta-btn-ver"
                      onClick={e => {
                        e.stopPropagation();
                        navigate(`/producto/${o.id_producto}`);
                      }}
                    >
                      <FaShoppingCart /> Ver producto
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default Ofertas;
