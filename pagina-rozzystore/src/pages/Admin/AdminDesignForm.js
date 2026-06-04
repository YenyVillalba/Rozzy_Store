import React, { useState, useEffect, useCallback } from "react";
import "./AdminDesignForm.css";
import { useNavigate } from "react-router-dom";


const tallasPorTipo = {
  damas: [ 35, 36, 37, 38, 39, 40],
  caballero: [ 37, 38, 39, 40, 41, 42, 43],
  niño: [ 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33],
  promocion: [ 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43],
};

const tallasRopa = [ "UNICA", "XS","S", "M", "L", "XL"];

const AdminDesignForm = ({ productoInicial = null, modo = "crear" }) => {
  // data de backend
  const [categorias, setCategorias] = useState([]);
    const [proveedores, setProveedores] = useState([]);
    const [, setProductos] = useState([]); // lo usamos para refrescar lista o debug
  const [colores, setColores] = useState([]);
  const navigate = useNavigate();
 

  const cargarColores = useCallback(async () => {
    
    try {
      const res = await fetch("http://localhost/api/v1/color.php");
      if (!res.ok) throw new Error("Error al cargar colores");
      const data = await res.json();
      setColores(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  // estado del form
  const [formulario, setFormulario] = useState({
    referencia: "",
    proveedorId: "",
    categoriaId: "",
    categoriaSlug: "", // lo usamos solo para determinar tallas
        tipoProducto: "", 
    precio: "",
    descripcion: "",
    variantes: [],
  });

  // ======= fetchers (useCallback para contentar a eslint) =======
  const cargarCategorias = useCallback(async () => {
    try {
      const res = await fetch("http://localhost/api/v1/categoria.php");
      if (!res.ok) throw new Error("Error al cargar categorías");
      const data = await res.json();
      setCategorias(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const cargarProveedores = useCallback(async () => {
    try {
      const res = await fetch("http://localhost/api/v1/proveedor.php");
      if (!res.ok) throw new Error("Error al cargar proveedores");
      const data = await res.json();
      setProveedores(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const cargarProductos = useCallback(async () => {
    try {
      const res = await fetch("http://localhost/api/v1/producto.php");
      if (!res.ok) throw new Error("Error al cargar productos");
      const data = await res.json();
      setProductos(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  // ======= init / modo editar =======
  useEffect(() => {
    cargarCategorias();
    cargarProveedores();
    cargarProductos();
    cargarColores();

    if (productoInicial) {
      setFormulario((prev) => ({
        ...prev,
        proveedorId: productoInicial.id_proveedor || "",
        nombre: productoInicial.nombre || "",
        categoriaId: productoInicial.id_categoria || "",
        categoriaSlug: productoInicial.slug_categoria || "",
        precio: productoInicial.id_precio || "",
        descripcion: productoInicial.descripcion || "",
        variantes: productoInicial.variantes || [],
      }));
    }
  }, [productoInicial, cargarCategorias, cargarProveedores, cargarProductos, cargarColores]);

  // ======= helpers UI =======
  const onChangeCampo = (campo) => (e) => {
    setFormulario((prev) => ({ ...prev, [campo]: e.target.value }));
  };

  const onChangeCategoria = (e) => {
    const idSeleccionado = e.target.value;
    const cat = categorias.find((c) => String(c.id) === String(idSeleccionado));
    const slug = (cat?.descripcion || cat?.Descripcion || "").toString().toLowerCase();

    console.log("✅ Categoría seleccionada:", cat);
    console.log("✅ Slug generado:", slug);

    setFormulario((prev) => ({
      ...prev,
      categoriaId: idSeleccionado,
      categoriaSlug: slug,
      variantes: [],
    }));
  };


  // ======= variantes =======
  const agregarColor = () => {
    console.log("Slug seleccionado:", formulario.categoriaSlug);
    console.log("Tallas encontradas:", tallasPorTipo[formulario.categoriaSlug]);

 const esAccesorio = formulario.tipoProducto === "accesorio";

 if (esAccesorio) {
      setFormulario((prev) => ({
        ...prev,
        variantes: [
          ...prev.variantes,
          {
            color: "",
            imagen: null,
            tallas: [], 
            stock: ""
          },
        ],
      }));
      return;
    }

   let tallasBase = [];

if (formulario.tipoProducto === "ropa") {
  tallasBase = tallasRopa.map((t) => ({ numero: t, stock: "" }));
} else if (formulario.tipoProducto === "calzado") {
  const key = formulario.categoriaSlug;
  if (!tallasPorTipo[key]) {
    alert("Selecciona una categoría válida para calzado");
    return;
  }
  tallasBase = tallasPorTipo[key].map((num) => ({
    numero: num,
    stock: ""
  }));
}

    setFormulario((prev) => ({
      ...prev,
      variantes: [
        ...prev.variantes,
        {
          color: "",
          imagen: null, // solo UI (backend actual no recibe archivo)
          tallas: tallasBase,
        },
      ],
    }));
  };

  const actualizarVariante = (index, campo, valor) => {
    setFormulario((prev) => {
      const nuevas = [...prev.variantes];
      nuevas[index] = { ...nuevas[index], [campo]: valor };
      return { ...prev, variantes: nuevas };
    });
  };

  const actualizarStock = (iVar, iTalla, stock) => {
    setFormulario((prev) => {
      const nuevas = [...prev.variantes];
      const tallas = [...nuevas[iVar].tallas];
      tallas[iTalla] = { ...tallas[iTalla], stock };
      nuevas[iVar] = { ...nuevas[iVar], tallas };
      return { ...prev, variantes: nuevas };
    });
  };

  const eliminarVariante = (iVar) => {
    setFormulario((prev) => {
      const nuevas = prev.variantes.filter((_, i) => i !== iVar);
      return { ...prev, variantes: nuevas };
    });
  };

  // ======= submit =======
  // ======= submit =======
  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log("VARIANTES:", formulario.variantes);

    if (!formulario.referencia.trim()) {
      alert("Debes ingresar una referencia para el producto");
      return;
    }

    const formData = new FormData();
    formData.append("referencia", formulario.referencia);
    formData.append("descripcion", formulario.descripcion);
    formData.append("id_precio", formulario.precio);
    formData.append("id_categoria", formulario.categoriaId);
    formData.append("id_proveedor", formulario.proveedorId);
    formData.append("tipo_producto", formulario.tipoProducto);
    

    // 👉 Transformar variantes al formato esperado por el backend
     const variantesTransformadas = formulario.variantes.map((v) => ({
      color_id: v.color,
      combinacion: v.tallas.length > 0
        ? v.tallas.map((t) => ({
            talla_id: t.numero,
            stock: t.stock
          }))

        : [
           {
        talla_id: null,
        stock: v.stock // ⭐ accesorio
      }
        ] // ⭐ accesorios
    }));

    
    formData.append("variantes", JSON.stringify(variantesTransformadas));


    console.log("formulario variantes ", formulario.variantes);


    console.log(variantesTransformadas);

    // Adjuntar imágenes de cada variante
    formulario.variantes.forEach((v, i) => {
      if (v.imagen) {
        formData.append(`imagenes[${i}]`, v.imagen);
      }
    });

    
    try {
      const res = await fetch("http://localhost/api/v1/producto.php", {
        method: "POST",
        body: formData
      });

      const text = await res.text();
      try {
        const data = JSON.parse(text);
        alert(data.mensaje || "Producto guardado correctamente");
        console.log("✅ Respuesta:", data);

        if (typeof cargarProductos === "function") {
          cargarProductos();
        }
      } catch (err) {
        console.error("❌ Error parseando JSON:", text);
        alert("Error al guardar producto. Revisa consola para detalles.");
      }
    } catch (err) {
      console.error("❌ Fetch error:", err);
      alert("Error de conexión al backend");
    }
  };


  return (
    <div className="admin-formulario">
      <h2>{modo === "crear" ? "Agregar Producto" : "Editar Producto"}</h2>

      <form onSubmit={handleSubmit}>
        {/* Proveedor */}
        <label>Proveedor:</label>
        <select
          value={formulario.proveedorId}
          onChange={onChangeCampo("proveedorId")}
          required
        >
          <option value="">Selecciona un proveedor</option>
          
          {proveedores.map((prov) => (
            <option key={prov.id} value={prov.id}>
              {prov.nombre}
            </option>
          ))}
        </select>
<button
  type="button"
  className="btn-crear-proveedor"
 onClick={() => navigate("/admin/proveedores/nuevo")}
>
  + Crear proveedor
</button>



<div> 

        {/* Nombre (si lo usas en tu BD; si no, puedes ocultarlo) */}
        <label>Referencia (obligatorio):</label>
        <input
          type="text"
          value={formulario.referencia}
          onChange={(e) => setFormulario(prev => ({ ...prev, referencia: e.target.value }))}
          required
          placeholder="Ingresa la referencia"
        />
</div>
        {/* Categoría */}
        <label>Tipo / Categoría:</label>
        <select
          value={formulario.categoriaId}
          onChange={onChangeCategoria}
          required
        >
          <option value="">Selecciona un tipo</option>
          {categorias.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.Descripcion || cat.descripcion || cat.nombre}
            </option>
          ))}
          
        </select>
        
        {/* ⭐ NUEVO SELECT */}
<label>Tipo de producto:</label>
<select
  value={formulario.tipoProducto}
  onChange={(e) =>
    setFormulario((prev) => ({
      ...prev,
      tipoProducto: e.target.value,
      variantes: [] // reinicia
    }))
  }
  required
>
  <option value="">Selecciona tipo</option>
  <option value="ropa">Ropa</option>
  <option value="calzado">Calzado</option>
  <option value="accesorio">Accesorio</option>
</select>


        {/* Precio */}
        <label>Precio:</label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={formulario.precio}
          onChange={onChangeCampo("precio")}
          required
        />

        {/* Descripción */}
        <label>Descripción:</label>
        <textarea
          value={formulario.descripcion}
          onChange={onChangeCampo("descripcion")}
          required
        />

        <hr />
        <h3>Colores y tallas</h3>



        {formulario.variantes.map((variante, i) => (
          <div key={i} className="variante-bloque">
            <div className="variante-header">
              <h4>Color #{i + 1}</h4>
              <button
                type="button"
                className="boton-admin secundario"
                onClick={() => eliminarVariante(i)}
              >
                Eliminar
              </button>
            </div>


            <label>Seleccionar color:</label>
            <select
              value={variante.color}
              onChange={(e) => actualizarVariante(i, "color", e.target.value)}
              required
            >
              <option value="">Selecciona un color</option>
              {colores.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.descripcion}
                </option>
              ))}
            </select>

            {/* input file: solo UI por ahora; el backend JSON no lo recibe aún */}
            <input
              type="file"
              onChange={(e) => actualizarVariante(i, "imagen", e.target.files?.[0] || null)}
              accept="image/*"
            />

{formulario.tipoProducto === "accesorio" && (
  <div className="talla-item">
    <label>Cantidad:</label>
    <input
      type="number"
      min="0"
      value={variante.stock || ""}
      onChange={(e) =>
        actualizarVariante(i, "stock", e.target.value)
      }
    />
  </div>
)}

          {formulario.tipoProducto !== "accesorio" && (
  <div className="tallas-stock">
    {variante.tallas.map((talla, j) => (
      <div key={j} className="talla-item">
        <label>{talla.numero}</label>
        <input
          type="number"
          min="0"
          value={talla.stock}
          onChange={(e) => actualizarStock(i, j, e.target.value)}
        />
      </div>
    ))}
  </div>
)}
            <hr />
          </div>
        ))}


        <div className="botones-finales">
          <button type="submit" className="boton-admin">
            {modo === "crear" ? "Guardar diseño" : "Actualizar diseño"}
          </button>

          <button
            type="button"
            className="boton-admin"
            onClick={agregarColor}
            title={!formulario.categoriaSlug ? "Selecciona una categoría primero" : ""}
          >
            + Agregar color
          </button>

          
        </div>


      </form>


    </div>
  );
};

export default AdminDesignForm;
