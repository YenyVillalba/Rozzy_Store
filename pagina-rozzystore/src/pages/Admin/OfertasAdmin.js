import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './OfertasAdmin.css';

const API = "http://localhost/api/v1";

const OfertasAdmin = () => {
  const navigate = useNavigate();
  const [ofertas, setOfertas]       = useState([]);
  const [productos, setProductos]   = useState([]);
  const [cargando, setCargando]     = useState(true);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editando, setEditando]     = useState(null);
  const [guardando, setGuardando]   = useState(false);
  const [mensaje, setMensaje]       = useState('');

  const hoy = new Date().toISOString().slice(0, 16);

  const formVacio = {
    id_producto: '',
    porcentaje_descuento: '',
    descripcion: '',
    fecha_desde: hoy,
    fecha_hasta: ''
  };
  const [form, setForm] = useState(formVacio);

  useEffect(() => {
    cargarOfertas();
    cargarProductos();
  }, []);

  const cargarOfertas = async () => {
    setCargando(true);
    try {
      const res  = await fetch(`${API}/oferta.php?admin=1`);
      const data = await res.json();
      if (data.status === 'success') setOfertas(data.ofertas);
    } catch (e) { console.error(e); }
    finally { setCargando(false); }
  };

  const cargarProductos = async () => {
    try {
      const res  = await fetch(`${API}/producto.php`);
      const data = await res.json();
      if (Array.isArray(data)) setProductos(data);
    } catch (e) { console.error(e); }
  };

  const abrirNuevo = () => {
    setEditando(null);
    setForm(formVacio);
    setMostrarForm(true);
  };

  const abrirEditar = (o) => {
    setEditando(o);
    setForm({
      id_producto:          o.id_producto,
      porcentaje_descuento: o.porcentaje_descuento,
      descripcion:          o.descripcion || '',
      fecha_desde:          o.fecha_desde?.slice(0, 16) || hoy,
      fecha_hasta:          o.fecha_hasta?.slice(0, 16) || ''
    });
    setMostrarForm(true);
  };

  const cancelar = () => {
    setMostrarForm(false);
    setEditando(null);
    setForm(formVacio);
  };

  const guardar = async () => {
    if (!form.id_producto || !form.porcentaje_descuento || !form.fecha_hasta) {
      alert('Producto, descuento y fecha de fin son obligatorios');
      return;
    }
    if (Number(form.porcentaje_descuento) <= 0 || Number(form.porcentaje_descuento) > 99) {
      alert('El descuento debe ser entre 1% y 99%');
      return;
    }

    setGuardando(true);
    try {
      const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');
      const body = { ...form, id_usuario: usuario.id || null };

      let res;
      if (editando) {
        res = await fetch(`${API}/oferta.php?id=${editando.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
      } else {
        res = await fetch(`${API}/oferta.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
      }

      const data = await res.json();
      if (data.status === 'success') {
        setMensaje(editando ? '✅ Oferta actualizada' : '✅ Oferta creada');
        setTimeout(() => setMensaje(''), 3000);
        cancelar();
        cargarOfertas();
      } else {
        alert('Error: ' + data.message);
      }
    } catch (e) {
      alert('Error de conexión');
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (id) => {
    if (!window.confirm('¿Eliminar esta oferta?')) return;
    try {
      const res  = await fetch(`${API}/oferta.php?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.status === 'success') {
        setMensaje('🗑️ Oferta eliminada');
        setTimeout(() => setMensaje(''), 3000);
        cargarOfertas();
      }
    } catch (e) { alert('Error al eliminar'); }
  };

  const formatFecha = (f) =>
    f ? new Date(f).toLocaleDateString('es-CO', {
      day: 'numeric', month: 'short', year: 'numeric'
    }) : '—';

  const estadoOferta = (desde, hasta) => {
    const ahoraMs = Date.now();
    const desdeMs = new Date(desde.replace(' ', 'T')).getTime();
    const hastaMs = new Date(hasta.replace(' ', 'T')).getTime();
    if (ahoraMs < desdeMs) return 'proxima';
    if (ahoraMs > hastaMs) return 'vencida';
    return 'activa';
  };

  return (
    <div className="ofertas-admin">

      {/* Header */}
      <div className="oa-header">
        <button className="btn-volver-panel" onClick={() => navigate('/admin')}>← Panel</button>
        <h1>🏷️ Ofertas Especiales</h1>
        <button className="oa-btn-nuevo" onClick={abrirNuevo}>+ Nueva oferta</button>
      </div>

      {mensaje && <div className="oa-mensaje">{mensaje}</div>}

      {/* Formulario */}
      {mostrarForm && (
        <div className="oa-overlay">
          <div className="oa-form">
            <h2>{editando ? 'Editar oferta' : 'Nueva oferta'}</h2>

            <div className="oa-campo">
              <label>Producto *</label>
              <select
                value={form.id_producto}
                onChange={e => setForm({ ...form, id_producto: e.target.value })}
              >
                <option value="">-- Selecciona un producto --</option>
                {productos.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.descripcion} — ${Number(p.id_precio).toLocaleString('es-CO')} COP
                  </option>
                ))}
              </select>
            </div>

            <div className="oa-campo">
              <label>Descuento (%) *</label>
              <div className="oa-descuento-wrap">
                <input
                  type="number"
                  min="1"
                  max="99"
                  placeholder="Ej: 20"
                  value={form.porcentaje_descuento}
                  onChange={e => setForm({ ...form, porcentaje_descuento: e.target.value })}
                />
                <span className="oa-pct-label">%</span>
              </div>
              {/* Preview del precio con descuento */}
              {form.id_producto && form.porcentaje_descuento > 0 && (() => {
                const prod = productos.find(p => String(p.id) === String(form.id_producto));
                if (!prod) return null;
                const original = Number(prod.id_precio);
                const oferta   = Math.round(original * (1 - form.porcentaje_descuento / 100));
                return (
                  <div className="oa-precio-preview">
                    <span className="oa-precio-tachado">${original.toLocaleString('es-CO')}</span>
                    <span className="oa-precio-nuevo">${oferta.toLocaleString('es-CO')} COP</span>
                    <span className="oa-ahorro">Ahorras ${(original - oferta).toLocaleString('es-CO')}</span>
                  </div>
                );
              })()}
            </div>

            <div className="oa-campo">
              <label>Descripción <span>(opcional)</span></label>
              <input
                placeholder="Ej: Liquidación de temporada"
                value={form.descripcion}
                onChange={e => setForm({ ...form, descripcion: e.target.value })}
              />
            </div>

            <div className="oa-fechas">
              <div className="oa-campo">
                <label>Fecha inicio *</label>
                <input
                  type="datetime-local"
                  value={form.fecha_desde}
                  onChange={e => setForm({ ...form, fecha_desde: e.target.value })}
                />
              </div>
              <div className="oa-campo">
                <label>Fecha fin *</label>
                <input
                  type="datetime-local"
                  value={form.fecha_hasta}
                  onChange={e => setForm({ ...form, fecha_hasta: e.target.value })}
                />
              </div>
            </div>

            <div className="oa-form-botones">
              <button className="oa-btn-guardar" onClick={guardar} disabled={guardando}>
                {guardando ? 'Guardando...' : (editando ? '💾 Actualizar' : '🚀 Publicar oferta')}
              </button>
              <button className="oa-btn-cancelar" onClick={cancelar}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Tabla */}
      {cargando ? (
        <p className="oa-cargando">Cargando ofertas...</p>
      ) : ofertas.length === 0 ? (
        <div className="oa-vacio">
          <p>No hay ofertas creadas aún.</p>
          <button className="oa-btn-nuevo" onClick={abrirNuevo}>+ Crear primera oferta</button>
        </div>
      ) : (
        <div className="oa-tabla-wrap">
          <table className="oa-tabla">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Descuento</th>
                <th>Precio oferta</th>
                <th>Desde</th>
                <th>Hasta</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ofertas.map(o => (
                <tr key={o.id}>
                  <td className="oa-td-nombre">{o.producto_nombre}</td>
                  <td>
                    <span className="oa-pct-badge">-{o.porcentaje_descuento}%</span>
                  </td>
                  <td>
                    <span className="oa-precio-oferta-tabla">
                      ${Number(o.precio_oferta).toLocaleString('es-CO')}
                    </span>
                    <span className="oa-precio-orig-tabla">
                      ${Number(o.precio_original).toLocaleString('es-CO')}
                    </span>
                  </td>
                  <td>{formatFecha(o.fecha_desde)}</td>
                  <td>{formatFecha(o.fecha_hasta)}</td>
                  <td>
                    {(() => {
                      const estado = estadoOferta(o.fecha_desde, o.fecha_hasta);
                      return (
                        <span className={`oa-estado ${estado}`}>
                          {estado === 'activa'  && '✅ Activa'}
                          {estado === 'proxima' && '🕐 Próxima'}
                          {estado === 'vencida' && '⏰ Vencida'}
                        </span>
                      );
                    })()}
                  </td>
                  <td className="oa-acciones">
                    <button className="oa-btn-editar" onClick={() => abrirEditar(o)}>✏️ Editar</button>
                    <button className="oa-btn-eliminar" onClick={() => eliminar(o.id)}>🗑️</button>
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

export default OfertasAdmin;
