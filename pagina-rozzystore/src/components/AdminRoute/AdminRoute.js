import { Navigate } from 'react-router-dom';

function AdminRoute({ children }) {
  const usuario = JSON.parse(localStorage.getItem("usuario"));

  if (!usuario || usuario.id_rol !== 1) {
    return <Navigate to="/login" />; // Redirige si no es admin
  }

  return children;
}

export default AdminRoute;
