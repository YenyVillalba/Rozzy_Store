import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';
import logo from '../../assets/images/Rozz Store logo 2.png';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaGoogle, FaFacebook } from 'react-icons/fa';

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

      

  
  const navigate = useNavigate();

  const togglePassword = () => {
    setShowPassword(prev => !prev);
  };

  const handleRegisterClick = () => {
    navigate('/register');
  };

  const handleLoginClick = async () => {
    if (!correo || !contrasena) {
      setError('Correo y contraseña son requeridos');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch("http://localhost/api/v1/usuario.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          accion: "login",
          correo_electronico: correo,
          contrasena: contrasena
        })
      });

      const result = await response.json();

if (result.status === "success") {
  const usuario = result.usuario;
  localStorage.setItem("usuario", JSON.stringify(usuario));

  // id_rol puede ser '1', 'admin' o 'superadmin'
  const rol = String(usuario.id_rol).toLowerCase();
  if (rol === "1" || rol === "admin" || rol === "superadmin") {
    navigate("/admin");
  } else {
    navigate("/home");
  }
}else {
        setError(result.message || "Credenciales incorrectas");
      }
    } catch (error) {
      setError("Error de conexión con el servidor");
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <img src={logo} alt="Rozzy Store Logo" className="login-logo" />
        <h2>Iniciar Sesión</h2>
        
        {error && <div className="login-error">{error}</div>}

        <div className="login-input">
          <FaUser className="icon" />
          <input
            type="email"
            placeholder="Correo electrónico"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
          />
        </div>
        
        <div className="login-input">
          <FaLock className="icon" />
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Contraseña"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
          />
          <span className="password-toggle" onClick={togglePassword}>
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>

        <button 
          className="login-button" 
          onClick={handleLoginClick}
          disabled={loading}
        >
          {loading ? 'CARGANDO...' : 'INICIAR SESIÓN'}
        </button>

        <div className="social-login">
          <p>O inicia sesión con:</p>
          <div className="social-icons">
            <button className="social-btn google"><FaGoogle /> Google</button>
            <button className="social-btn facebook"><FaFacebook /> Facebook</button>
          </div>
        </div>

        <p className="register-link">
          ¿No tienes cuenta?{' '}
          <span className="register-link-action" onClick={handleRegisterClick}>
            Regístrate aquí
          </span>
        </p>
      </div>
    </div>
  );
}

export default Login;