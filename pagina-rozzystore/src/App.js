import { BrowserRouter as Router, Routes, Route, useLocation, useParams } from 'react-router-dom';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Home from './pages/Home/Home';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Productos from './pages/Products/Productos';
import Perfil from "./pages/Perfil/Perfil"
import Nosotros from './pages/Nosotros/Nosotros';
import Devoluciones from './pages/Tienda/Devoluciones';
import GuiaTallas from './pages/Tienda/GuiaTallas';
import NuevaColeccion from './pages/Tienda/NuevaColeccion';
import Ofertas from './pages/Tienda/Ofertas';
import AdminPanel from './pages/Admin/AdminPanel';
import AdminDesignForm from './pages/Admin/AdminDesignForm';
import ProductosPage from "./pages/Admin/ProductosPage";
import Favoritos from "./pages/Favoritos/Favoritos"
import Carrito from "./pages/Carrito/Carrito"
import Blog from './pages/Blog';
import AdminUsuarios from "./pages/Admin/AdminUsuarios";
import AdminForm from "./pages/Admin/AdminForm";
import ProductosVariantesPage from "./pages/Admin/ProductosVariantesPage";
import AdminEditForm from "./pages/Admin/AdminEditForm";
import Reportes from "./pages/Admin/Reportes";
import PedidosAdmin from "./pages/Admin/PedidosAdmin";
import BannersAdmin from "./pages/Admin/BannersAdmin";
import ProveedorForm from "./pages/Admin/ProveedorForm";
import BlogAdmin from "./pages/Admin/BlogAdmin";
import OfertasAdmin from "./pages/Admin/OfertasAdmin";
import ProductoDetalle from './pages/PrductoDetalle/ProductoDetalle';


import { useEffect, useState } from 'react';
import './App.css';

// 🔹 Ejemplo de productos mock (en un futuro se trae de la API o contexto global)
const productosMock = [
  {
    id: 1,
    proveedor: "Proveedora A",
    nombre: "Zapato Elegante",
    tipo: "dama",
    precio: 120000,
    descripcion: "Zapatos de dama elegantes",
    variantes: [
      {
        color: "Negro",
        imagen: null,
        tallas: [
          { numero: 36, stock: 10 },
          { numero: 37, stock: 5 },
        ],
      },
    ],
  },
];

const hiddenRoutes = ['/login', '/register'];

function AppWrapper() {
  const location = useLocation();
  const [showNavbar, setShowNavbar] = useState(true);
  const [showFooter, setShowFooter] = useState(true);

  useEffect(() => {
    const hideOnRoutes = [...hiddenRoutes];
    const isAdminRoute = location.pathname.startsWith("/admin");

    if (isAdminRoute) {
      setShowNavbar(false);
      setShowFooter(false);
    } else {
      setShowNavbar(!hideOnRoutes.includes(location.pathname));
      setShowFooter(!hideOnRoutes.includes(location.pathname));
    }
  }, [location]);

  // 🔹 Wrapper para edición
  const EditarProductoWrapper = () => {
    const { id } = useParams();
    const producto = productosMock.find((p) => p.id === parseInt(id));

    return (
      <AdminDesignForm
        productoInicial={producto}
        modo="editar"
        onSubmit={(data) => {
          console.log("Producto actualizado:", data);
          // Aquí podrías llamar a tu API con fetch PUT
        }}
      />
    );
  };

  return (
    <div className="app-container">
      {showNavbar && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/home" element={<Home />} />
        <Route path='/Nosotros' element={<Nosotros />} />
        <Route path="/Products" element={<Productos />} />
        <Route path="/producto/:id" element={<ProductoDetalle />} />

        {/* ADMIN */}
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/admin/usuarios" element={<AdminUsuarios />} />
        <Route path="/admin/agregar-admin" element={<AdminForm />} />
        <Route path="/admin/productos" element={<ProductosPage />} />
        <Route path="/admin/productos/nuevo" element={<AdminDesignForm />} />
        <Route path="/admin/productos/editar/:id" element={<EditarProductoWrapper />} />
        <Route path="/admin/productos/ver/:id" element={<ProductosVariantesPage />} />
        <Route path="/admin/editar/:id" element={<AdminEditForm />} />
        <Route path="/admin/reportes" element={<Reportes />} />
        <Route path="/admin/Pedidos" element={<PedidosAdmin />} />
        <Route path="/admin/banners" element={<BannersAdmin />} />
        <Route path="/admin/proveedores/nuevo" element={<ProveedorForm/>} />
        <Route path="/admin/blog" element={<BlogAdmin />} />
        <Route path="/admin/ofertas" element={<OfertasAdmin />} />



        {/* OTRAS RUTAS */}
        <Route path="/perfil" element={<Perfil />} />
        <Route path='/Blog' element={<Blog />} />
        <Route path='/Devoluciones' element={<Devoluciones />} />
        <Route path='/Guia-Tallas' element={<GuiaTallas />} />
        <Route path='/Nueva-Coleccion' element={<NuevaColeccion />} />
        <Route path='/Ofertas' element={<Ofertas />} />
        <Route path="/favoritos" element={<Favoritos />} />
        <Route path="/carrito" element={<Carrito />} />
      </Routes>

      {showFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppWrapper />
    </Router>
  );
}

export default App;
