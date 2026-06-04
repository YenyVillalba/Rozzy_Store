import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "./ProductoDetalle.css";

const BACKEND_URL = "http://localhost/api/v1";

const ProductoDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [producto, setProducto]               = useState(null);
  const [variantes, setVariantes]             = useState([]);
  const [imagenSeleccionada, setImagenSeleccionada] = useState("");
  const [colorSeleccionado, setColorSeleccionado]   = useState(null);
  const [tallaSeleccionada, setTallaSeleccionada]   = useState(null);
  const [oferta, setOferta]                   = useState(null);

  // Verificar si hay sesión activa
  const verificarSesion = () => {
    const datos = localStorage.getItem("usuario");
    if (!datos) {
      if (window.confirm("Debes iniciar sesión para continuar. ¿Ir al inicio de sesión?")) {
        navigate("/login");
      }
      return false;
    }
    return true;
  };

  useEffect(() => {
    // Cargar variantes del producto
    fetch(`${BACKEND_URL}/producto.php?id=${id}&opcion=1`)
      .then(res => res.json())
      .then(data => {
        setVariantes(data);
        if (data.length > 0) {
          setProducto({
            descripcion: data[0].producto_descripcion,
            imagen:      data[0].imagen,
            id_precio:   data[0].id_precio,
            referencia:  data[0].referencia
          });
          setImagenSeleccionada(data[0].imagen);
          setColorSeleccionado(data[0].color_id);
        }
      })
      .catch(err => console.error(err));

    // Verificar si hay oferta activa para este producto
    fetch(`${BACKEND_URL}/oferta.php`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          const ofertaActiva = data.ofertas.find(
            o => String(o.id_producto) === String(id)
          );
          if (ofertaActiva) setOferta(ofertaActiva);
        }
      })
      .catch(err => console.error(err));
  }, [id]);

  // Precio final (con o sin descuento)
  const precioFinal = oferta
    ? Number(oferta.precio_oferta)
    : producto ? Number(producto.id_precio) : 0;

  // 🔹 colores únicos
  const coloresUnicos = Object.values(
    variantes.reduce((acc, v) => {
      if (!acc[v.color_id]) {
        acc[v.color_id] = v;
      }
      return acc;
    }, {})
  );

  // 🔹 tallas del color seleccionado
  const tallasFiltradas = variantes.filter(
    v => v.color_id === colorSeleccionado
  );

  if (!producto) return <p className="cargando">Cargando producto...</p>;

  return (
    <div className="detalle-container">

      <h2 className="titulo">{producto.referencia}</h2>

      {/* IMAGEN */}
      <img
        src={`${BACKEND_URL}/${imagenSeleccionada}`}
        alt={producto.descripcion}
        className="imagen-principal"
      />
      <p className="descripcion">{producto.descripcion}</p>

      {/* PRECIO — con o sin oferta */}
      {oferta ? (
        <div className="precio-oferta-wrap">
          <span className="precio-original-tachado">
            ${Number(producto.id_precio).toLocaleString('es-CO')} COP
          </span>
          <span className="precio-con-descuento">
            ${Number(oferta.precio_oferta).toLocaleString('es-CO')} COP
          </span>
          <span className="badge-descuento">-{oferta.porcentaje_descuento}%</span>
          {oferta.descripcion && (
            <span className="oferta-desc-label">🏷️ {oferta.descripcion}</span>
          )}
        </div>
      ) : (
        <p className="precio">${Number(producto.id_precio).toLocaleString('es-CO')} COP</p>
      )}

      <p className="referencia">Referencia: {producto.referencia}</p>

      {/* 🎨 COLORES */}
      <h3 className="subtitulo">Colores:</h3>

      <div className="colores">
        {coloresUnicos.map((v, index) => (
          <img
            key={index}
            src={`${BACKEND_URL}/${v.imagen}`}
            alt={v.color_nombre}
            onClick={() => {
              setImagenSeleccionada(v.imagen);
              setColorSeleccionado(v.color_id);
              setTallaSeleccionada(null); // reset talla
            }}
            className={`color-img ${colorSeleccionado === v.color_id ? "activo" : ""
              }`}
          />
        ))}
      </div>

      {/* 👟 TALLAS */}
      <h3 className="subtitulo">Tallas:</h3>

      <div className="tallas">
        {tallasFiltradas.map((t, index) => (
          <button
            key={index}
            disabled={t.stock <= 0}
            onClick={() => setTallaSeleccionada(t.talla_id)}
            className={`talla-btn ${tallaSeleccionada === t.talla_id ? "activa" : ""
              } ${t.stock <= 0 ? "sin-stock" : ""}`}
          >
            {t.talla_nombre}
          </button>
        ))}
      </div>

      <button
        className="btn-carrito"
        onClick={() => {
          if (!verificarSesion()) return;

          if (!colorSeleccionado) {
            alert("Selecciona un color");
            return;
          }

          if (!tallaSeleccionada) {
            alert("Selecciona una talla");
            return;
          }

          const productoSeleccionado = variantes.find(
            v =>
              v.color_id === colorSeleccionado &&
              v.talla_id === tallaSeleccionada
          );

          if (!productoSeleccionado || productoSeleccionado.stock <= 0) {
            alert("No hay stock disponible");
            return;
          }

          const carrito = JSON.parse(localStorage.getItem("carrito")) || [];

          // 👇 validar si ya existe (mismo producto + color + talla)
          const existe = carrito.find(item =>
            item.id === productoSeleccionado.id &&
            item.color === productoSeleccionado.color_nombre &&
            item.talla === productoSeleccionado.talla_nombre
          );

          if (existe) {
            // 👉 si ya existe, solo aumenta cantidad
            existe.cantidad += 1;
            alert("Producto ya estaba en el carrito, se aumentó la cantidad 🛒");
          } else {
            // 👉 si no existe, lo agrega
            carrito.push({
              id: productoSeleccionado.id,
              nombre: producto.descripcion,
              precio: precioFinal,
              precioOriginal: Number(producto.id_precio),
              descuento: oferta ? oferta.porcentaje_descuento : 0,
              imagen: `${BACKEND_URL}/${imagenSeleccionada}`,
              color: productoSeleccionado.color_nombre,
              talla: productoSeleccionado.talla_nombre,
              cantidad: 1
            });
          }

          localStorage.setItem("carrito", JSON.stringify(carrito));
          // Notificar al Navbar que el carrito cambió
          window.dispatchEvent(new Event('carritoActualizado'));
          alert("Producto agregado al carrito 🛒");
        }}
      >
        🛒
      </button>

      <button
        className="btn-favorito"
        onClick={() => {
          if (!verificarSesion()) return;

          const favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

          const existe = favoritos.find(f => f.id === producto.referencia);

          if (existe) {
            alert("Ya está en favoritos ❤️");
            return;
          }

          favoritos.push({
            id: producto.referencia,
            nombre: producto.descripcion,
            precio: producto.id_precio,
            imagen: `${BACKEND_URL}/${imagenSeleccionada}`
          });

          localStorage.setItem("favoritos", JSON.stringify(favoritos));

          alert("Agregado a favoritos ❤️");
        }}
      >
        ❤️
      </button>


    </div>
  );
};

export default ProductoDetalle;