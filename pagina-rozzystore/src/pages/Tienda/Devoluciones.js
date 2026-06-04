import React from 'react';
import './Devoluciones.css';

const Devoluciones = () => {
  return (
    <div className="devoluciones-container">
      <div className="devoluciones-box">
        <h2>Política de Devoluciones</h2>
        <p>En <strong>Rozzy Store</strong>, tu satisfacción es nuestra prioridad. Por eso, ofrecemos un proceso claro y simple para cambios.</p>

        <h3>🗓 Tiempo para cambios</h3>
        <p>
          Puedes solicitar un cambio <strong>dentro de los 30 días calendario</strong> siguientes a la recepción del producto.
        </p>

        <h3>👟 ¿Qué tipo de cambios se permiten?</h3>
        <p>
          Solo aceptamos <strong>cambios por talla o color</strong> del mismo producto, siempre que el artículo se encuentre en perfectas condiciones y sin uso.
        </p>

        <h3>📲 ¿Cómo solicitar el cambio?</h3>
        <p>
          Comunícate con nosotros a través de nuestro WhatsApp oficial para iniciar el proceso:
          <br />
          <a
            href="https://wa.me/573025138703"
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-link"
          >
            👉 Escríbenos al WhatsApp
          </a>
        </p>

        <p className="nota-final">
          Nota: No realizamos devoluciones de dinero. Solo se hacen cambios por productos disponibles.
        </p>
      </div>
    </div>
  );
};

export default Devoluciones;
