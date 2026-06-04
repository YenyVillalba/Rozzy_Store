import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Register.css';
import logo from '../../assets/images/Rozz Store logo 2.png';
import { FaUser, FaEnvelope, FaLock } from 'react-icons/fa';

function Register() {
  const navigate = useNavigate();

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [confirmarClave, setConfirmarClave] = useState("");

  const handleLoginClick = () => {
    navigate('/login');
  };

  const handleRegister = async () => {
    if (!nombre || !correo || !clave || !confirmarClave) {
      alert("Por favor, completa todos los campos");
      return;
    }

    if (clave !== confirmarClave) {
      alert("Las contraseñas no coinciden");
      return;
    }

    try {
      const myHeaders = new Headers();
      myHeaders.append("Content-Type", "application/json");

      const raw = JSON.stringify({
        accion: "registro",
        nombre: nombre,
        apellido: apellido,
        correo_electronico: correo,
        contrasena: clave,
        id_rol: 2
      });

      const requestOptions = {
        method: "POST",
        headers: myHeaders,
        body: raw
      };

      const response = await fetch("http://localhost/api/v1/usuario.php", requestOptions);
      const result = await response.json();

      if (result.status === "success") {
        alert("Registro exitoso. Ahora puedes iniciar sesión.");
        navigate("/login");
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error("Error en el registro:", error);
      alert("Error en el registro, intenta más tarde.");
    }
  };

  return (
    <div className="register-container">
      <div className="register-box">
        <img src={logo} alt="Rozzy Store Logo" className="register-logo" />
        <h2>Crear Cuenta</h2>

        <div className="register-input">
          <FaUser className="icon" />
          <input 
            type="text" 
            placeholder="Nombre de usuario"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
        </div>

        <div className="register-input">
          <FaUser className="icon" />
          <input 
            type="text" 
            placeholder="Apellido (opcional)"
            value={apellido}
            onChange={(e) => setApellido(e.target.value)}
          />
        </div>

        <div className="register-input">
          <FaEnvelope className="icon" />
          <input 
            type="email" 
            placeholder="Correo electrónico"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
          />
        </div>

        <div className="register-input">
          <FaLock className="icon" />
          <input 
            type="password" 
            placeholder="Contraseña"
            value={clave}
            onChange={(e) => setClave(e.target.value)}
          />
        </div>

        <div className="register-input">
          <FaLock className="icon" />
          <input 
            type="password" 
            placeholder="Confirmar contraseña"
            value={confirmarClave}
            onChange={(e) => setConfirmarClave(e.target.value)}
          />
        </div>

        <button 
          className="register-button" 
          onClick={handleRegister} // ✅ ahora sí se usa
        >
          REGISTRARSE
        </button>

        <p className="login-link">
          ¿Ya tienes una cuenta?{' '}
          <span className="register-link-action" onClick={handleLoginClick}>
            Inicia sesión
          </span>
        </p>
      </div>
    </div>
  );
}

export default Register;
