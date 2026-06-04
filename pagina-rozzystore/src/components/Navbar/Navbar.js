import React, { useState, useEffect } from 'react';
import './Navbar.css';
import logo from '../../assets/images/Rozz Store logo 2.png';
import { FaUser, FaHeart, FaShoppingCart, FaSearch } from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import Perfil from '../../pages/Perfil/Perfil';


const Navbar = () => {
  const [mostrarPerfil, setMostrarPerfil] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [cantidadCarrito, setCantidadCarrito] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  // Contar items del carrito
  const contarCarrito = () => {
    const datos = JSON.parse(localStorage.getItem("carrito")) || [];
    const total = datos.reduce((acc, item) => acc + (item.cantidad || 1), 0);
    setCantidadCarrito(total);
  };

  useEffect(() => {
    contarCarrito();
    // Escuchar cambios en el localStorage (cuando se agrega al carrito)
    window.addEventListener('storage', contarCarrito);
    // También escuchar evento custom para actualizaciones en la misma pestaña
    window.addEventListener('carritoActualizado', contarCarrito);
    return () => {
      window.removeEventListener('storage', contarCarrito);
      window.removeEventListener('carritoActualizado', contarCarrito);
    };
  }, []);




  useEffect(() => {
    const verificarSesion = () => {
      const datos = localStorage.getItem("usuario");
      if (datos) {
        const usuario = JSON.parse(datos);
        const rol = String(usuario.id_rol || '').toLowerCase();
        // Si es admin no mostrar perfil de cliente en el navbar
        const esAdmin = rol === '1' || rol === 'admin' || rol === 'superadmin';
        setIsLoggedIn(!esAdmin);
      } else {
        setIsLoggedIn(false);
      }
    };

    verificarSesion();

    // Detectar cambios de sesión en otras pestañas
    window.addEventListener('storage', verificarSesion);
    return () => window.removeEventListener('storage', verificarSesion);
  }, []);

  const handleBuscar = (e) => {
    e.preventDefault();
    if (busqueda.trim()) {
      navigate(`/products?q=${encodeURIComponent(busqueda.trim())}`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("usuario");
    setIsLoggedIn(false);
    setMostrarPerfil(false);
    navigate('/login');
  };



  if (location.pathname.startsWith("/admin")) {
    return null;
  }


   return (
    <>
      <header className="navbar">
        <div className="navbar-left">
          <img src={logo} alt="Rozzy Store Logo" className="navbar-logo" />
          <h1 className="navbar-title">ROZZY STORE</h1>
        </div>

        <nav className="navbar-links">
          <Link to="/home">Inicio</Link>
          <Link to="/products">Productos</Link>
          <Link to="/Nosotros">Sobre Nosotros</Link>
          <Link to="/Blog">Blog de Moda</Link>
        </nav>

        <div className="navbar-search">
          <form onSubmit={handleBuscar} style={{ display: 'flex' }}>
            <input
              type="text"
              placeholder="Buscar productos..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            <button type="submit"><FaSearch /></button>
          </form>
        </div>

        <div className="navbar-icons">
          <span
            className="navbar-icon-btn"
            onClick={() => {
              if (!localStorage.getItem("usuario")) {
                if (window.confirm("Debes iniciar sesión para ver tus favoritos. ¿Ir al inicio de sesión?")) {
                  navigate("/login");
                }
              } else {
                navigate("/favoritos");
              }
            }}
          >
            <FaHeart />
          </span>
          <span
            className="navbar-icon-btn"
            onClick={() => {
              if (!localStorage.getItem("usuario")) {
                if (window.confirm("Debes iniciar sesión para ver tu carrito. ¿Ir al inicio de sesión?")) {
                  navigate("/login");
                }
              } else {
                navigate("/carrito");
              }
            }}
          >
            <FaShoppingCart />
            {cantidadCarrito > 0 && (
              <span className="carrito-badge">{cantidadCarrito}</span>
            )}
          </span>

          {isLoggedIn ? (
            // Si está logueado, mostrar ícono de perfil con dropdown
            <div className="navbar-user">
              <Link
                to="#"
                onClick={(e) => {
                  e.preventDefault();
                  setMostrarPerfil(!mostrarPerfil);
                }}
              >
                <FaUser />
              </Link>

              {mostrarPerfil && (
                <div className="perfil-dropdown">
                  <Perfil onClose={() => setMostrarPerfil(false)} />
                  <button onClick={handleLogout} className="logout-btn">
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          ) : (
            // Si NO está logueado, mostrar botones
            <Link to="/login" className="navbar-auth">
              Registrarse/<br />Iniciar sesión
            </Link>
          )}
        </div>
      </header>
    </>
  );
};

export default Navbar;
