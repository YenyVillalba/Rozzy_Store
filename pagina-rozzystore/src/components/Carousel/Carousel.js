import React, { useEffect, useState, useCallback, useRef } from 'react';
import './Carousel.css';

const BACKEND_URL = "http://localhost/api/v1";
const INTERVALO_MS = 4000;

const Carrusel = () => {
  const [banners, setBanners] = useState([]);
  const [indice, setIndice] = useState(0);
  const intervaloRef = useRef(null);

  useEffect(() => {
    fetch(`${BACKEND_URL}/banner.php?activos=1`)
      .then(res => res.json())
      .then(data => setBanners(Array.isArray(data) ? data : []))
      .catch(err => console.error("Error cargando banners:", err));
  }, []);

  const iniciarIntervalo = useCallback((total) => {
    if (intervaloRef.current) clearInterval(intervaloRef.current);
    if (total <= 1) return;
    intervaloRef.current = setInterval(() => {
      setIndice(prev => (prev + 1) % total);
    }, INTERVALO_MS);
  }, []);

  useEffect(() => {
    iniciarIntervalo(banners.length);
    return () => clearInterval(intervaloRef.current);
  }, [banners, iniciarIntervalo]);

  if (banners.length === 0) return null;

  const anterior = () => {
    setIndice(prev => (prev - 1 + banners.length) % banners.length);
    iniciarIntervalo(banners.length);
  };

  const siguiente = () => {
    setIndice(prev => (prev + 1) % banners.length);
    iniciarIntervalo(banners.length);
  };

  const irA = (i) => {
    setIndice(i);
    iniciarIntervalo(banners.length);
  };

  return (
    <div className="carrusel-container">

      {banners.length > 1 && (
        <button className="carrusel-btn izquierda" onClick={anterior}>&#8249;</button>
      )}

      <div className="carrusel-slide">
        <img
          src={encodeURI(`${BACKEND_URL}/uploads/${banners[indice].imagen}`)}
          alt={`Banner ${indice + 1}`}
        />
      </div>

      {banners.length > 1 && (
        <button className="carrusel-btn derecha" onClick={siguiente}>&#8250;</button>
      )}

      {banners.length > 1 && (
        <div className="carrusel-dots">
          {banners.map((_, i) => (
            <span
              key={i}
              className={`carrusel-dot ${i === indice ? 'activo' : ''}`}
              onClick={() => irA(i)}
            />
          ))}
        </div>
      )}

    </div>
  );
};

export default Carrusel;
