import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./BannersAdmin.css";

const BACKEND_URL = "http://localhost/api/v1";

function BannersAdmin() {
  const [banners, setBanners] = useState([]);
  const [archivo, setArchivo] = useState(null);
  const [preview, setPreview] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const navigate = useNavigate();

  function cargarBanners() {
    fetch(BACKEND_URL + "/banner.php")
      .then(function(res) { return res.json(); })
      .then(function(data) { setBanners(Array.isArray(data) ? data : []); })
      .catch(function(err) { console.error("Error:", err); });
  }

  useEffect(function() { cargarBanners(); }, []);

  function handleArchivo(e) {
    var file = e.target.files[0];
    if (!file) return;
    setArchivo(file);
    setPreview(URL.createObjectURL(file));
  }

  function handleSubir() {
    if (!archivo) { setMensaje("Selecciona una imagen primero."); return; }
    setCargando(true);
    setMensaje("");
    var formData = new FormData();
    formData.append("imagen", archivo);
    formData.append("activo", 1);
    fetch(BACKEND_URL + "/banner.php", { method: "POST", body: formData })
      .then(function(res) { return res.json(); })
      .then(function(data) {
        if (data.success) {
          setMensaje("Banner subido correctamente.");
          setArchivo(null);
          setPreview(null);
          cargarBanners();
        } else {
          setMensaje("Error: " + (data.error || "No se pudo subir."));
        }
        setCargando(false);
      })
      .catch(function() {
        setMensaje("Error de conexión.");
        setCargando(false);
      });
  }

  function toggleActivo(banner) {
    fetch(BACKEND_URL + "/banner.php?id=" + banner.id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activo: banner.activo === 1 ? 0 : 1 }),
    }).then(function() { cargarBanners(); });
  }

  function eliminar(id) {
    if (!window.confirm("¿Eliminar este banner?")) return;
    fetch(BACKEND_URL + "/banner.php?id=" + id, { method: "DELETE" })
      .then(function() { cargarBanners(); });
  }

  return (
    <div className="banners-admin-container">
      <div className="banners-header">
        <button className="btn-volver-panel" onClick={() => navigate('/admin')}>← Panel</button>
        <h2 className="banners-titulo">Gestión de Banners</h2>
      </div>

      <div className="banners-upload-card">
        <h3>Subir nuevo banner</h3>
        <label className="upload-label">
          {preview ? (
            <img src={preview} alt="Preview" className="upload-preview" />
          ) : (
            <div className="upload-placeholder">
              <span>📁</span>
              <p>Haz clic para seleccionar una imagen</p>
            </div>
          )}
          <input type="file" accept="image/*" onChange={handleArchivo} style={{ display: "none" }} />
        </label>
        <button className="btn-subir" onClick={handleSubir} disabled={cargando}>
          {cargando ? "Subiendo..." : "Subir banner"}
        </button>
        {mensaje ? <p className="upload-mensaje">{mensaje}</p> : null}
      </div>

      <h3 className="banners-subtitulo">Banners actuales</h3>
      {banners.length === 0 ? (
        <p className="sin-banners">No hay banners cargados aún.</p>
      ) : (
        <div className="banners-grid">
          {banners.map(function(b) {
            return (
              <div key={b.id} className={"banner-card " + (b.activo === 1 ? "" : "inactivo")}>
                <img src={BACKEND_URL + "/uploads/" + b.imagen} alt={"Banner " + b.id} />
                <div className="banner-card-acciones">
                  <button className="btn-eliminar" onClick={function() { eliminar(b.id); }}>
                    Eliminar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default BannersAdmin;
