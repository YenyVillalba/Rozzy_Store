import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Favoritos.css';

const Favoritos = () => {
  const [favoritos, setFavoritos] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Verificar sesión al entrar a favoritos
    const usuario = localStorage.getItem("usuario");
    if (!usuario) {
      if (window.confirm("Debes iniciar sesión para ver tus favoritos. ¿Ir al inicio de sesión?")) {
        navigate("/login");
      } else {
        navigate("/home");
      }
      return;
    }
    const favoritosGuardados = JSON.parse(localStorage.getItem("favoritos")) || [];
    setFavoritos(favoritosGuardados);
  }, [navigate]);

  const eliminarFavorito = (id) => {
    const nuevosFavoritos = favoritos.filter((item) => item.id !== id);
    setFavoritos(nuevosFavoritos);
    localStorage.setItem("favoritos", JSON.stringify(nuevosFavoritos));
  };

  const agregarAlCarrito = (producto) => {
  const carrito = JSON.parse(localStorage.getItem("carrito")) || [];

  // 👉 validar si ya existe en carrito
  const existe = carrito.find(item => item.id === producto.id);

  if (existe) {
    existe.cantidad += 1;
  } else {
    carrito.push({ ...producto, cantidad: 1 });
  }

  localStorage.setItem("carrito", JSON.stringify(carrito));

  // 🔥 eliminar de favoritos
  const nuevosFavoritos = favoritos.filter(item => item.id !== producto.id);
  setFavoritos(nuevosFavoritos);
  localStorage.setItem("favoritos", JSON.stringify(nuevosFavoritos));

  alert("Se movió de favoritos al carrito 🛒");
};
  return (
    <div className="favoritos-container">
      <h2>💖 Mis productos favoritos</h2>
      {favoritos.length === 0 ? (
        <p>No tienes productos en favoritos todavía.</p>
      ) : (
        <div className="favoritos-grid">
          {favoritos.map((producto) => (
            <div key={producto.id} className="favorito-card">
              <img
                src={producto.imagen || "https://via.placeholder.com/150"}
                alt={producto.nombre}
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/150";
                }}
              />
              <h3>{producto.nombre}</h3>
              <p>${producto.precio}</p>
              <div className="favorito-buttons">
                <button onClick={() => eliminarFavorito(producto.id)}>Eliminar</button>
                <button onClick={() => agregarAlCarrito(producto)}>
                  Comprar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Favoritos;
