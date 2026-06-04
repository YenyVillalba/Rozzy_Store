import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../../components/ProductCard/ProductCard';
import Carrusel from '../../components/Carousel/Carousel';
import './Home.css';

const BACKEND_URL = "http://localhost/api/v1";


const Home = () => {
 

  const [productos, setProductos] = useState([]);

 useEffect(() => {
  fetch("http://localhost/api/v1/producto.php")
    .then(res => res.json())
    .then(data => {
      console.log("DATA DEL BACKEND 👉", data);
      setProductos(data);
    })
    .catch(err => console.error(err));
}, []);





  return (
    <div className="fondo-general">
      <div className="contenedor-principal">

        
        <section className="banner-bienvenida">
          <Carrusel />
          <h2 className="titulo-bienvenida">Moda, comodidad y estilo a tus pies</h2>
        </section>

        
        <section className="seccion-productos">
          <h1 className="titulo-seccion">Nuestros productos</h1>
          <div className="product-grid">
  {productos.length > 0 ? (
    productos.slice(0, 10).map((prod) => (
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
    <p>No hay productos disponibles.</p>
  )}
</div>

        </section>


        <section className="seccion-ofertas">
          <Link to="/ofertas" className="titulo-seccion-link">
            <h1 className="titulo-seccion">Ofertas del día</h1>
          </Link>
          {/* Aquí podrías mostrar productos filtrados por oferta si luego lo implementas */}
        </section>
      </div>
    </div>
  );
};

export default Home;
