import { useEffect, useState } from "react";
import './CategoryCard.css';

const CategoryCard = ({ name, image, images = [] }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;

    const interval = setInterval(() => {
      setIndex(prev => (prev + 1) % images.length);
    }, 10000); // ⏱️ cada 3 segundos

    return () => clearInterval(interval);
  }, [images]);

  const currentImage =
    images.length > 0 ? images[index] : image;
    


    
  return (
    <div className="category-card">
      <img
  src={currentImage}
  alt={name}
  className="category-image"
/>

      <h3>{name}</h3>
    </div>
  );
};

export default CategoryCard;
