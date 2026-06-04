import React, { useState, useEffect } from 'react';
import './Blog.css';

const CATEGORIAS = ['Todas', 'Tendencias', 'Tips de moda', 'Looks del mes'];

const Blog = () => {
  const [articulos, setArticulos]             = useState([]);
  const [cargando, setCargando]               = useState(true);
  const [error, setError]                     = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  const [articuloAbierto, setArticuloAbierto] = useState(null);

  useEffect(() => { cargarArticulos(); }, []);

  const cargarArticulos = async () => {
    setCargando(true);
    setError('');
    try {
      const res  = await fetch("http://localhost/api/v1/blog.php");
      const data = await res.json();
      if (data.status === 'success') {
        setArticulos(data.articulos);
      } else {
        setError('No se pudieron cargar los artículos');
      }
    } catch (e) {
      setError('Error de conexión con el servidor');
    } finally {
      setCargando(false);
    }
  };

  // Al abrir el detalle, carga el contenido completo desde la API
  const abrirDetalle = async (art) => {
    setArticuloAbierto(art); // mostrar de inmediato con lo que hay
    try {
      const res  = await fetch(`http://localhost/api/v1/blog.php?id=${art.id}`);
      const data = await res.json();
      if (data.status === 'success') {
        setArticuloAbierto(data.articulo);
      }
    } catch (e) {
      console.error('Error cargando detalle:', e);
    }
  };

  const articulosFiltrados = categoriaActiva === 'Todas'
    ? articulos
    : articulos.filter(a => a.categoria === categoriaActiva);

  const formatFecha = (fecha) => {
    if (!fecha) return '';
    return new Date(fecha).toLocaleDateString('es-CO', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  };

  const imagenSrc = (imagen) => {
    if (!imagen) return null;
    if (imagen.startsWith('http')) return imagen;
    return `http://localhost/api/v1/${imagen}`;
  };

  const categoriaColor = (cat) => {
    const colores = {
      'Tendencias':    '#d1345b',
      'Tips de moda':  '#732f4e',
      'Looks del mes': '#b35c7a',
    };
    return colores[cat] || '#888';
  };

  // ── Vista detalle ──
  if (articuloAbierto) {
    const textoCompleto = articuloAbierto.contenido || articuloAbierto.resumen || '';
    return (
      <div className="blog-container">
        <button className="blog-volver" onClick={() => setArticuloAbierto(null)}>
          ← Volver al blog
        </button>
        <article className="blog-detalle">
          {articuloAbierto.imagen && (
            <img
              src={imagenSrc(articuloAbierto.imagen)}
              alt={articuloAbierto.titulo}
              className="blog-detalle-imagen"
              onError={e => { e.target.style.display = 'none'; }}
            />
          )}
          <span
            className="blog-badge"
            style={{ background: categoriaColor(articuloAbierto.categoria) }}
          >
            {articuloAbierto.categoria}
          </span>
          <h1 className="blog-detalle-titulo">{articuloAbierto.titulo}</h1>
          <p className="blog-detalle-meta">
            {articuloAbierto.autor && <>✍️ {articuloAbierto.autor} &nbsp;·&nbsp;</>}
            📅 {formatFecha(articuloAbierto.fecha)}
          </p>
          <div className="blog-detalle-contenido">
            {textoCompleto.split('\n').map((linea, i) => (
              <p key={i}>{linea}</p>
            ))}
          </div>
        </article>
      </div>
    );
  }

  // ── Vista lista ──
  return (
    <div className="blog-container">
      <div className="blog-header">
        <h2>✨ Blog de Moda Rozzy</h2>
        <p className="blog-subtitulo">
          Tendencias, tips y looks para la mujer colombiana
        </p>
      </div>

      {/* Filtros */}
      <div className="blog-filtros">
        {CATEGORIAS.map(cat => (
          <button
            key={cat}
            className={`blog-filtro-btn ${categoriaActiva === cat ? 'activo' : ''}`}
            onClick={() => setCategoriaActiva(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Cargando */}
      {cargando && (
        <div className="blog-estado">
          <div className="blog-spinner" />
          <p>Cargando artículos...</p>
        </div>
      )}

      {/* Error */}
      {!cargando && error && (
        <div className="blog-estado">
          <p className="blog-error">😕 {error}</p>
          <button className="btn-leer-mas" onClick={cargarArticulos}>Reintentar</button>
        </div>
      )}

      {/* Sin resultados */}
      {!cargando && !error && articulosFiltrados.length === 0 && (
        <div className="blog-estado">
          <p>No hay artículos en esta categoría aún.</p>
        </div>
      )}

      {/* Grid */}
      {!cargando && !error && articulosFiltrados.length > 0 && (
        <div className="blog-grid">
          {articulosFiltrados.map(art => (
            <div className="blog-card" key={art.id}>
              <div className="blog-card-imagen-wrap">
                {art.imagen ? (
                  <img
                    src={imagenSrc(art.imagen)}
                    alt={art.titulo}
                    className="blog-card-imagen"
                    onError={e => {
                      e.target.style.display = 'none';
                      e.target.nextSibling && (e.target.nextSibling.style.display = 'flex');
                    }}
                  />
                ) : null}
                <div
                  className="blog-card-imagen-placeholder"
                  style={{ display: art.imagen ? 'none' : 'flex' }}
                >
                  👗
                </div>
                <span
                  className="blog-badge blog-badge-card"
                  style={{ background: categoriaColor(art.categoria) }}
                >
                  {art.categoria}
                </span>
              </div>
              <div className="blog-card-body">
                <p className="blog-card-fecha">📅 {formatFecha(art.fecha)}</p>
                <h3 className="blog-card-titulo">{art.titulo}</h3>
                <p className="blog-card-resumen">{art.resumen}</p>
                <button
                  className="btn-leer-mas"
                  onClick={() => abrirDetalle(art)}
                >
                  Leer más →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Blog;
