import  React from "react";
import { useNavigate} from 'react-router-dom';
import { FaBoxOpen, FaShoppingCart, FaUsers, FaChartBar, FaSignOutAlt, FaCamera, FaNewspaper, FaTag } from "react-icons/fa";
import "./AdminPanel.css";

const AdminPanel = () => {
    const navigate = useNavigate();


    

const handleCardClick = (title) => {
    if (title === "Cerrar Sesión") {
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
      navigate("/login");
    } else if (title === "Productos") {
      navigate("/admin/productos");
    } else if (title === "Pedidos") {
      navigate("/admin/pedidos");
    } else if (title === "Usuarios") {
      navigate("/admin/usuarios");
    } else if (title === "Reportes") {
      navigate("/admin/reportes");
    } else if (title === "Slider") {
      navigate("/admin/banners");
    } else if (title === "Blog") {
      navigate("/admin/blog");
    } else if (title === "Ofertas") {
      navigate("/admin/ofertas");
    }
  };
  
  const cards = [
    { title: "Productos",     icon: <FaBoxOpen /> },
    { title: "Pedidos",       icon: <FaShoppingCart /> },
    { title: "Usuarios",      icon: <FaUsers /> },
    { title: "Reportes",      icon: <FaChartBar /> },
    { title: "Slider",        icon: <FaCamera /> },
    { title: "Blog",          icon: <FaNewspaper /> },
    { title: "Ofertas",       icon: <FaTag /> },
    { title: "Cerrar Sesión", icon: <FaSignOutAlt /> },
  ];

  return (
  <>
    <div className="admin-header">
      <h2>Panel de Administrador</h2>
    </div>

    <div className="admin-panel">
      <div className="card-container">
        {cards.map((card, index) => (
  <div 
    key={index} 
    className="admin-card" 
    style={{ backgroundColor: card.color }}
    onClick={() => handleCardClick(card.title)} // ← aquí es donde agregas la función
  >
    <div className="icon">{card.icon}</div>
    <h2>{card.title}</h2>
          </div>
        ))}
      </div>
    </div>
  </>
);
};

export default AdminPanel;
