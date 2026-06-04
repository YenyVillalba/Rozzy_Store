import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './BlogAdmin.css';

const CATEGORIAS = ['Tendencias', 'Tips de moda', 'Looks del mes'];

const BlogAdmin = () => {
  const navigate = useNavigate();
  const [articulos, setArticulos]   = useState([]);
  const [cargando, setCargando]     = useState(true);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editando, setEditando]     = useState(null); // artículo que se edita
  const [guardando, setGuardando]   = useState(false);
  const [mensaje, setMensaje]       = useState('');

  const formVacio = {
    titulo: '', resumen: '', contenido: '',
    categoria: 'Tendencias', activo: 1, imagen: '',
    imagenArchivo: null, imagenPreview: ''
  };
  const [form, setForm] = useState(formVacio);

  useEffect(() => { cargarArticulos(); }, []);

  const cargarArticulos = async () => {
    setCargando(true);
    try {
      const res  = await fetch("http://localhost/api/v1/blog.php?admin=1");
      const data = await res.json();
      if (data.status === 'success') setArticulos(data.articulos);
    } catch (e) {
      console.error(e);
    } finally {
      setCargando(false);
    }
  };

  const abrirNuevo = () => {
    setEditando(null);
    setForm(formVacio);
    setMostrarForm(true);
  };

  const abrirEditar = (art) => {
    setEditando(art);
    setForm({
      titulo:    art.titulo    || '',
      resumen:   art.resumen   || '',
      contenido: art.contenido || '',
      categoria: art.categoria || 'Tendencias',
      activo:    art.activo    ?? 1,
      imagen:    art.imagen    || ''
    });
    setMostrarForm(true);
  };

  const cancelar = () => {
    setMostrarForm(false);
    setEditando(null);
    setForm(formVacio);
  };

  const guardar = async () => {
    if (!form.titulo.trim()) {
      alert('El título es obligatorio');
      return;
    }
    setGuardando(true);
    try {
      const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

      let res;

      if (editando) {
        // PUT siempre en JSON (sin cambio de imagen o con URL)
        const body = {
          titulo:      form.titulo,
          resumen:     form.resumen,
          contenido:   form.contenido,
          categoria:   form.categoria,
          activo:      form.activo,
          imagen:      form.imagen || '',
          id_usuario:  usuario.id || null
        };
        res = await fetch(`http://localhost/api/v1/blog.php?id=${editando.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
      } else if (form.imagenArchivo) {
        // POST con FormData cuando hay archivo
        const fd = new FormData();
        fd.append('titulo',     form.titulo);
        fd.append('resumen',    form.resumen);
        fd.append('contenido',  form.contenido);
        fd.append('categoria',  form.categoria);
        fd.append('activo',     form.activo);
        fd.append('id_usuario', usuario.id || '');
        fd.append('imagen',     form.imagenArchivo);
        res = await fetch("http://localhost/api/v1/blog.php", {
          method: 'POST',
          body: fd   // sin Content-Type header, el browser lo pone solo
        });
      } else {
        // POST sin imagen
        res = await fetch("http://localhost/api/v1/blog.php", {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            titulo:     form.titulo,
            resumen:    form.resumen,
            contenido:  form.contenido,
            categoria:  form.categoria,
            activo:     form.activo,
            imagen:     form.imagen || '',
            id_usuario: usuario.id || null
          })
        });
      }

      const data = await res.json();
      if (data.status === 'success') {
        setMensaje(editando ? '✅ Artículo actualizado' : '✅ Artículo publicado');
        setTimeout(() => setMensaje(''), 3000);
        cancelar();
        cargarArticulos();
      } else {
        alert('Error: ' + data.message);
      }
    } catch (e) {
      alert('Error de conexión');
      console.error(e);
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (id) => {
    if (!window.confirm('¿Eliminar este artículo?')) return;
    try {
      const res  = await fetch(`http://localhost/api/v1/blog.php?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.status === 'success') {
        setMensaje('🗑️ Artículo eliminado');
        setTimeout(() => setMensaje(''), 3000);
        cargarArticulos();
      }
    } catch (e) {
      alert('Error al eliminar');
    }
  };

  const toggleActivo = async (art) => {
    try {
      await fetch(`http://localhost/api/v1/blog.php?id=${art.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...art, activo: art.activo ? 0 : 1 })
      });
      cargarArticulos();
    } catch (e) { console.error(e); }
  };

  const formatFecha = (fecha) =>
    fecha ? new Date(fecha).toLocaleDateString('es-CO', {
      day: 'numeric', month: 'short', year: 'numeric'
    }) : '';

  return (
    <div className="blog-admin">
      {/* Header */}
      <div className="blog-admin-header">
        <button className="ba-btn-volver" onClick={() => navigate('/admin')}>
          ← Panel
        </button>
        <h1>📝 Blog de Moda</h1>
        <button className="ba-btn-nuevo" onClick={abrirNuevo}>
          + Nuevo artículo
        </button>
      </div>

      {mensaje && <div className="ba-mensaje">{mensaje}</div>}

      {/* Formulario */}
      {mostrarForm && (
        <div className="ba-form-overlay">
          <div className="ba-form">
            <h2>{editando ? 'Editar artículo' : 'Nuevo artículo'}</h2>

            <div className="ba-campo">
              <label>Título *</label>
              <input
                value={form.titulo}
                onChange={e => setForm({ ...form, titulo: e.target.value })}
                placeholder="Ej: 5 looks con tacones para este verano"
              />
            </div>

            <div className="ba-campo">
              <label>Categoría</label>
              <select
                value={form.categoria}
                onChange={e => setForm({ ...form, categoria: e.target.value })}
              >
                {CATEGORIAS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="ba-campo">
              <label>Resumen <span>(aparece en la tarjeta)</span></label>
              <textarea
                rows={3}
                value={form.resumen}
                onChange={e => setForm({ ...form, resumen: e.target.value })}
                placeholder="Breve descripción del artículo..."
              />
            </div>

            <div className="ba-campo">
              <label>Contenido completo</label>
              <textarea
                rows={8}
                value={form.contenido}
                onChange={e => setForm({ ...form, contenido: e.target.value })}
                placeholder="Escribe aquí el artículo completo. Separa párrafos con Enter."
              />
            </div>

            <div className="ba-campo">
              <label>Imagen <span>(opcional)</span></label>

              {/* Preview */}
              {(form.imagenPreview || form.imagen) && (
                <div className="ba-imagen-preview">
                  <img
                    src={
                      form.imagenPreview
                        ? form.imagenPreview
                        : form.imagen.startsWith('http')
                          ? form.imagen
                          : `http://localhost/api/v1/${form.imagen}`
                    }
                    alt="preview"
                  />
                  <button
                    type="button"
                    className="ba-btn-quitar-img"
                    onClick={() => setForm({
                      ...form, imagen: '', imagenPreview: '', imagenArchivo: null
                    })}
                  >
                    ✕ Quitar imagen
                  </button>
                </div>
              )}

              {/* Input file oculto */}
              <input
                type="file"
                accept="image/*"
                id="ba-input-file"
                style={{ display: 'none' }}
                onChange={e => {
                  const archivo = e.target.files[0];
                  if (!archivo) return;
                  const preview = URL.createObjectURL(archivo);
                  setForm({
                    ...form,
                    imagenArchivo: archivo,
                    imagenPreview: preview,
                    imagen: ''
                  });
                }}
              />

              {/* Botón que abre la galería */}
              <label htmlFor="ba-input-file" className="ba-btn-subir-img">
                📷 Elegir imagen de mi galería
              </label>
            </div>

            <div className="ba-campo ba-campo-inline">
              <label>Estado</label>
              <div className="ba-toggle-wrap">
                <button
                  className={`ba-toggle ${form.activo ? 'activo' : ''}`}
                  onClick={() => setForm({ ...form, activo: form.activo ? 0 : 1 })}
                >
                  {form.activo ? '✅ Publicado' : '⏸ Borrador'}
                </button>
              </div>
            </div>

            <div className="ba-form-botones">
              <button className="ba-btn-guardar" onClick={guardar} disabled={guardando}>
                {guardando ? 'Guardando...' : (editando ? '💾 Actualizar' : '🚀 Publicar')}
              </button>
              <button className="ba-btn-cancelar" onClick={cancelar}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tabla de artículos */}
      {cargando ? (
        <p className="ba-cargando">Cargando artículos...</p>
      ) : articulos.length === 0 ? (
        <div className="ba-vacio">
          <p>No hay artículos aún.</p>
          <button className="ba-btn-nuevo" onClick={abrirNuevo}>
            + Crear el primero
          </button>
        </div>
      ) : (
        <div className="ba-tabla-wrap">
          <table className="ba-tabla">
            <thead>
              <tr>
                <th>Título</th>
                <th>Categoría</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {articulos.map(art => (
                <tr key={art.id}>
                  <td className="ba-td-titulo">{art.titulo}</td>
                  <td>
                    <span className="ba-cat-badge">{art.categoria}</span>
                  </td>
                  <td>{formatFecha(art.fecha)}</td>
                  <td>
                    <button
                      className={`ba-estado-btn ${art.activo ? 'pub' : 'bor'}`}
                      onClick={() => toggleActivo(art)}
                      title="Clic para cambiar estado"
                    >
                      {art.activo ? 'Publicado' : 'Borrador'}
                    </button>
                  </td>
                  <td className="ba-acciones">
                    <button className="ba-btn-editar" onClick={() => abrirEditar(art)}>
                      ✏️ Editar
                    </button>
                    <button className="ba-btn-eliminar" onClick={() => eliminar(art.id)}>
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default BlogAdmin;
