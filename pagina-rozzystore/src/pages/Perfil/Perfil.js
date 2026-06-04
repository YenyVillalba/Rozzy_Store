import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './Perfil.css';

const Perfil = ({ onClose }) => {
  const [seccionActiva, setSeccionActiva] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [pedidos, setPedidos] = useState([]);
  const [cargandoPedidos, setCargandoPedidos] = useState(false);
  const [editando, setEditando] = useState(false);
  const [formData, setFormData] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');
  const modalRef = useRef();
  const navigate = useNavigate();

  // Cargar usuario desde localStorage
  useEffect(() => {
    const datos = localStorage.getItem("usuario");
    if (datos) {
      const u = JSON.parse(datos);
      // Si es admin no tiene perfil de cliente
      const rol = String(u.id_rol || '').toLowerCase();
      const esAdmin = rol === '1' || rol === 'admin' || rol === 'superadmin';
      if (esAdmin) {
        if (onClose) onClose();
        return;
      }
      setUsuario(u);
      setFormData({
        nombre: u.nombre || '',
        apellido: u.apellido || '',
        correo_electronico: u.correo_electronico || '',
        direccion: u.direccion || ''
      });
    }
  }, []);

  // Cerrar al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        if (onClose) onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  // Cargar pedidos al entrar a esa sección
  const abrirPedidos = async () => {
    setSeccionActiva('pedidos');
    if (!usuario) return;
    setCargandoPedidos(true);
    try {
      const res = await fetch("http://localhost/api/v1/usuario.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accion: "obtener_perfil", id: usuario.id })
      });
      const data = await res.json();
      if (data.status === "success") {
        setPedidos(data.pedidos || []);
      }
    } catch (e) {
      console.error("Error al cargar pedidos:", e);
    } finally {
      setCargandoPedidos(false);
    }
  };

  const cerrarSesion = () => {
    const confirmar = window.confirm("¿Deseas cerrar sesión?");
    if (confirmar) {
      localStorage.removeItem("usuario");
      setUsuario(null);
      if (onClose) onClose();
      navigate('/login');
    }
  };

  const handleGuardar = async () => {
    if (!usuario) return;
    setGuardando(true);
    try {
      const res = await fetch("http://localhost/api/v1/usuario.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accion: "actualizar_perfil",
          id: usuario.id,
          ...formData
        })
      });
      const data = await res.json();
      if (data.status === "success") {
        const actualizado = { ...usuario, ...data.usuario };
        localStorage.setItem("usuario", JSON.stringify(actualizado));
        setUsuario(actualizado);
        setEditando(false);
        setMensajeExito("✅ Perfil actualizado correctamente");
        setTimeout(() => setMensajeExito(''), 3000);
      } else {
        alert("Error: " + data.message);
      }
    } catch (e) {
      alert("Error de conexión");
    } finally {
      setGuardando(false);
    }
  };

  const estadoColor = (estado) => {
    const colores = {
      'pendiente':   '#f59e0b',
      'en proceso':  '#3b82f6',
      'enviado':     '#8b5cf6',
      'entregado':   '#10b981'
    };
    return colores[estado] || '#6b7280';
  };

  const formatFecha = (fecha) => {
    if (!fecha) return '';
    return new Date(fecha).toLocaleDateString('es-CO', {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  };

  return (
    <div className="perfil-flotante">
      <div className="perfil-panel" ref={modalRef}>

        {!seccionActiva ? (
          // ── Menú principal ──
          <aside className="perfil-menu">
            {!usuario ? (
              <button onClick={() => { if (onClose) onClose(); navigate('/login'); }}>
                🔐 Registrar / Iniciar sesión
              </button>
            ) : (
              <>
                {/* Avatar y nombre */}
                <div className="perfil-avatar">
                  <div className="perfil-avatar-circulo">
                    {usuario.nombre ? usuario.nombre[0].toUpperCase() : '?'}
                  </div>
                  <div>
                    <p className="perfil-saludo">Hola,</p>
                    <p className="perfil-nombre">{usuario.nombre} {usuario.apellido}</p>
                  </div>
                </div>

                <hr className="perfil-divider" />

                <button onClick={() => setSeccionActiva('datos')}>👤 Mi perfil</button>
                <button onClick={abrirPedidos}>📦 Mis pedidos</button>
                <button onClick={() => setSeccionActiva('mensajes')}>💬 Mensajes</button>

                <hr className="perfil-divider" />

                <button className="btn-cerrar-sesion" onClick={cerrarSesion}>
                  🚪 Cerrar sesión
                </button>
              </>
            )}
          </aside>

        ) : (
          // ── Contenido de sección ──
          <main className="perfil-contenido">
            <button className="volver" onClick={() => { setSeccionActiva(null); setEditando(false); }}>
              ← Volver
            </button>

            {/* ── DATOS DEL USUARIO ── */}
            {seccionActiva === 'datos' && (
              <div className="seccion-datos">
                <h2>👤 Mi perfil</h2>
                {mensajeExito && <p className="mensaje-exito">{mensajeExito}</p>}

                {!editando ? (
                  <>
                    <div className="dato-fila">
                      <span className="dato-label">Nombre</span>
                      <span className="dato-valor">{usuario.nombre} {usuario.apellido}</span>
                    </div>
                    <div className="dato-fila">
                      <span className="dato-label">Correo</span>
                      <span className="dato-valor">{usuario.correo_electronico}</span>
                    </div>
                    <div className="dato-fila">
                      <span className="dato-label">Dirección</span>
                      <span className="dato-valor">
                        {usuario.direccion || <em style={{color:'#aaa'}}>Sin dirección registrada</em>}
                      </span>
                    </div>
                    <div className="dato-fila">
                      <span className="dato-label">Miembro desde</span>
                      <span className="dato-valor">{formatFecha(usuario.fecha_registro)}</span>
                    </div>
                    <button className="btn-editar" onClick={() => setEditando(true)}>
                      ✏️ Editar perfil
                    </button>
                  </>
                ) : (
                  <>
                    <div className="form-grupo">
                      <label>Nombre</label>
                      <input
                        value={formData.nombre}
                        onChange={e => setFormData({ ...formData, nombre: e.target.value })}
                      />
                    </div>
                    <div className="form-grupo">
                      <label>Apellido</label>
                      <input
                        value={formData.apellido}
                        onChange={e => setFormData({ ...formData, apellido: e.target.value })}
                      />
                    </div>
                    <div className="form-grupo">
                      <label>Correo</label>
                      <input
                        type="email"
                        value={formData.correo_electronico}
                        onChange={e => setFormData({ ...formData, correo_electronico: e.target.value })}
                      />
                    </div>
                    <div className="form-grupo">
                      <label>Dirección</label>
                      <input
                        placeholder="Ej: Calle 10 #20-30, Cúcuta"
                        value={formData.direccion}
                        onChange={e => setFormData({ ...formData, direccion: e.target.value })}
                      />
                    </div>
                    <div className="form-botones">
                      <button className="btn-guardar" onClick={handleGuardar} disabled={guardando}>
                        {guardando ? 'Guardando...' : '💾 Guardar'}
                      </button>
                      <button className="btn-cancelar" onClick={() => setEditando(false)}>
                        Cancelar
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ── PEDIDOS ── */}
            {seccionActiva === 'pedidos' && (
              <div className="seccion-pedidos">
                <h2>📦 Mis pedidos</h2>
                {cargandoPedidos ? (
                  <p className="cargando">Cargando pedidos...</p>
                ) : pedidos.length === 0 ? (
                  <div className="sin-pedidos">
                    <p>🛍️ Aún no tienes pedidos</p>
                    <button onClick={() => { if (onClose) onClose(); navigate('/Products'); }}>
                      Ver productos
                    </button>
                  </div>
                ) : (
                  <ul className="lista-pedidos">
                    {pedidos.map(p => (
                      <li key={p.id} className="pedido-item">
                        <div className="pedido-header">
                          <span className="pedido-numero">#{p.numero_factura}</span>
                          <span className="pedido-estado" style={{ background: estadoColor(p.estado) }}>
                            {p.estado}
                          </span>
                        </div>
                        <div className="pedido-info">
                          <span>📅 {formatFecha(p.fecha_compra)}</span>
                          {p.total && <span>💰 ${Number(p.total).toLocaleString('es-CO')}</span>}
                          {p.metodo_pago && <span>💳 {p.metodo_pago}</span>}
                        </div>
                        {p.direccion && (
                          <p className="pedido-direccion">📍 {p.direccion}</p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* ── MENSAJES ── */}
            {seccionActiva === 'mensajes' && (
              <div className="seccion-mensajes">
                <h2>💬 Mensajes</h2>
                <p className="sin-mensajes">No tienes mensajes nuevos</p>
              </div>
            )}
          </main>
        )}
      </div>
    </div>
  );
};

export default Perfil;
