import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './Productos.css';
import ProductCard from '../../components/ProductCard/ProductCard';

const BACKEND_URL = "http://localhost/api/v1";

// Etiquetas para mostrar en los botones -> valor real en la BD
const FILTROS = [
  { label: 'Todos',     valor: 'Todos'     },
  { label: 'Damas',     valor: 'damas'     },
  { label: 'Caballero', valor: 'caballero' },
  { label: 'Niño',      valor: 'niño'      },
  { label: 'Promoción', valor: 'promocion' },
];

const Productos = () => {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [filtroSeleccionado, setFiltroSeleccionado] = useState('Todos');

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const busqueda = queryParams.get('q') || '';

  useEffect(() => {
    fetch(`${BACKEND_URL}/producto.php`)
      .then(res => res.json())
      .then(data => setProductos(data))
      .catch(err => console.error("Error cargando productos:", err));
  }, []);

  useEffect(() => {
    fetch(`${BACKEND_URL}/categoria.php`)
      .then(res => res.json())
      .then(data => setCategorias(data))
      .catch(err => console.error("Error cargando categorías:", err));
  }, []);

  // Busca el id de la categoría comparando sin importar mayúsculas/minúsculas
  const getIdCategoria = (valorFiltro) => {
    const cat = categorias.find(
      (c) => c.descripcion?.toLowerCase().trim() === valorFiltro.toLowerCase().trim()
    );
    return cat ? String(cat.id) : null;
  };

  const productosFiltrados = productos.filter((producto) => {
    // Filtro por categoría
    const pasaCategoria = filtroSeleccionado === 'Todos' ||
      String(producto.id_categoria) === String(getIdCategoria(filtroSeleccionado));

    // Filtro por búsqueda: compara contra nombre del producto y nombre de su categoría
    const nombreCategoria = categorias.find(
      c => String(c.id) === String(producto.id_categoria)
    )?.descripcion || '';

    const pasaBusqueda = busqueda.trim() === '' ||
      producto.descripcion?.toLowerCase().includes(busqueda.toLowerCase()) ||
      nombreCategoria.toLowerCase().includes(busqueda.toLowerCase());

    return pasaCategoria && pasaBusqueda;
  });

  return (
    <div className="productos-container">
      <h2 className="productos-titulo">
        {busqueda ? `Resultados para: "${busqueda}"` : 'Nuestros Productos'}
      </h2>

      {/* Filtros por categoría */}
      <div className="filtros-categorias">
        {FILTROS.map((filtro) => (
          <button
            key={filtro.valor}
            className={`categoria-btn ${filtroSeleccionado === filtro.valor ? 'activa' : ''}`}
            onClick={() => setFiltroSeleccionado(filtro.valor)}
          >
            {filtro.label}
          </button>
        ))}
      </div>

      {/* Grid de productos */}
      <div className="productos-grid">
        {productosFiltrados.length > 0 ? (
          productosFiltrados.map((prod) => (
            <ProductCard
              key={prod.id}
              id={prod.id}
              name={prod.descripcion}
              image={
                prod.imagen
                  ? encodeURI(`${BACKEND_URL}/${prod.imagen}`)
                  : 'https://via.placeholder.com/150'
              }
              price={prod.id_precio}
            />
          ))
        ) : (
          <p className="mensaje-no-resultados">No hay productos para esta selección.</p>
        )}
      </div>
    </div>
  );
};

export default Productos;
