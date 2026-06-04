import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Carrito.css';

const Carrito = () => {
  const [carrito, setCarrito] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Verificar sesión al entrar al carrito
    const usuario = localStorage.getItem("usuario");
    if (!usuario) {
      if (window.confirm("Debes iniciar sesión para ver tu carrito. ¿Ir al inicio de sesión?")) {
        navigate("/login");
      } else {
        navigate("/home");
      }
      return;
    }
    const datos = JSON.parse(localStorage.getItem("carrito")) || [];
    setCarrito(datos);
  }, [navigate]);

  const eliminarProducto = (indexEliminar) => {
    const actualizado = carrito.filter((_, index) => index !== indexEliminar);
    setCarrito(actualizado);
    localStorage.setItem("carrito", JSON.stringify(actualizado));
    window.dispatchEvent(new Event('carritoActualizado'));
  };

  const aumentarCantidad = (index) => {
    const nuevoCarrito = [...carrito];
    nuevoCarrito[index].cantidad += 1;
    setCarrito(nuevoCarrito);
    localStorage.setItem("carrito", JSON.stringify(nuevoCarrito));
    window.dispatchEvent(new Event('carritoActualizado'));
  };

  const disminuirCantidad = (index) => {
    const nuevoCarrito = [...carrito];
    if (nuevoCarrito[index].cantidad > 1) {
      nuevoCarrito[index].cantidad -= 1;
    }
    setCarrito(nuevoCarrito);
    localStorage.setItem("carrito", JSON.stringify(nuevoCarrito));
    window.dispatchEvent(new Event('carritoActualizado'));
  };


  const calcularTotal = () => {
    return carrito.reduce((total, prod) => total + prod.precio * prod.cantidad, 0);
  };

  const finalizarCompra = async () => {
  if (carrito.length === 0) {
    alert("El carrito está vacío");
    return;
  }

  const pedido = {
    fecha: new Date(),
    productos: carrito,
    total: calcularTotal()
  };

  console.log("PEDIDO 👉", pedido);



  // 👉 aquí luego va tu backend
try {
    const res = await fetch("http://localhost/api/v1/pago.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(pedido)
    });

    const data = await res.json();

    if (data.url_pago) {
      window.location.href = data.url_pago; // 👉 redirige a pagar
    } else {
      alert("Error creando el pago");
    }

  } catch (error) {
    console.error(error);
    alert("Error en la conexión");
  }
};



  return (
    <div className="carrito-container">
      <h2>🛒 Tu carrito de compras</h2>
      {carrito.length === 0 ? (
        <p className="vacio">Tu carrito está vacío.</p>
      ) : (
        <div className="carrito-grid">
          {carrito.map((producto, index) => (
            <div className="carrito-item" key={index}>
              <img src={producto.imagen} alt={producto.nombre} />
              <div className="info">
                <h3>{producto.nombre}</h3>
                <p>Color: {producto.color}</p>
                <p>Talla: {producto.talla}</p>
               <div className="cantidad-control">
  <button onClick={() => disminuirCantidad(index)}>-</button>
  
  <span>{producto.cantidad}</span>
  
  <button onClick={() => aumentarCantidad(index)}>+</button>
</div>
                <p className="precio">${producto.precio * producto.cantidad}</p>
                <button onClick={() => eliminarProducto(index)}>Eliminar</button>
              </div>
            </div>
          ))}
          <div className="carrito-total">
            <h3>Total: ${calcularTotal()}</h3>
            <button
  className="boton-pagar"
  onClick={() => finalizarCompra()}
>
  Finalizar compra
</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Carrito;
