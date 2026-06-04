import React from 'react';
import './GuiaTallas.css';
import guiaImg from '../../assets/images/guia-tallas.jpg'; // opcional si tienes imagen

const GuiaTallas = () => {
  return (
    <div className="guia-container">
      <div className="guia-box">
        <h2>Guía de Tallas</h2>

        <p>Encuentra tu talla perfecta con nuestra guía práctica:</p>

        <div className="guia-imagen-texto">
          <img src={guiaImg} alt="Cómo medir tu pie" />
     
        </div>

       
      </div>
    </div>
  );
};

export default GuiaTallas;  