import React from 'react';
import './ProductCard.css';
import { useNavigate } from "react-router-dom";

const ProductCard = ({ id, name, image, price }) => {
  const navigate = useNavigate();

  const irDetalle = () => {
    console.log("CLICK 👉", id); // 👈 para probar
    navigate(`/producto/${id}`);
  };

  return (
    <div 
      className="product-card" 
      onClick={irDetalle} 
      style={{ cursor: "pointer" }}
    >
     <img 
  src={
    image
      ? image.startsWith("http")
        ? image
        : `http://localhost/api/v1/${image}`
      : "/no-image.png"
  }
  alt={name}
  className="product-image"
/>
      <h3 className="product-name">{name}</h3>
      <p className="product-price">${price}</p>
    </div>
  );
};

export default ProductCard;