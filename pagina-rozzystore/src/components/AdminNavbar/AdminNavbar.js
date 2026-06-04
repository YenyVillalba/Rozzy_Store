import React from "react";
import { Link } from "react-router-dom";
import { FaTachometerAlt, FaBoxOpen, FaShoppingCart, FaUsers, FaChartBar, FaSignOutAlt, FaCamera } from "react-icons/fa";
import "./AdminNavbar.css";
import { useNavigate } from "react-router-dom";

const AdminNavbar = () => {
const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token"); // o el dato que guardes para el login
    navigate("/login");
  };

 return (
    <div className="admin-navbar">
      <h2 className="admin-logo">Rozzy Store</h2>
      <ul className="admin-menu">
        <li><Link to="/admin"><FaTachometerAlt /> Dashboard</Link></li>
        <li><Link to="/admin/products"><FaBoxOpen /> Productos</Link></li>
        <li><Link to="/admin/orders"><FaShoppingCart /> Pedidos</Link></li>
        <li><Link to="/admin/users"><FaUsers /> Usuarios</Link></li>
        <li><Link to="/admin/reports"><FaChartBar /> Reportes</Link></li>
        <li><Link to="/admin/banners"><FaCamera /> Banners</Link></li>
        <li className="logout">
          <button onClick={handleLogout}>
            <FaSignOutAlt /> Cerrar sesión
          </button>
        </li>
      </ul>
    </div>
  );
};


export default AdminNavbar;
