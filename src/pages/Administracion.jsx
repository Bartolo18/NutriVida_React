import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Table } from 'react-bootstrap';
import EncabezadoPagina from '../components/EncabezadoPagina';
import FormularioAcceso from '../components/FormularioAcceso';
import FormularioProducto from '../components/FormularioProducto';
import FormularioUsuario from '../components/FormularioUsuario';
import PanelSolicitudes from '../components/PanelSolicitudes';
import api, { acceso, mensajeError } from '../services/api';
import { leerSesion, borrarSesion } from '../services/sesionStorage';
import useConsulta from '../hooks/useConsulta';
import { usuariosEjemplo } from '../data/ejemplosAdministracion';
import { formatearPrecio } from '../utils/formatearPrecio';

function Administracion() {
  const [usuario, setUsuario] = useState(leerSesion);
  const [revision, setRevision] = useState(0);
  const [aviso, setAviso] = useState('');
  const [panel, setPanel] = useState('productos');
  const [productoEditar, setProductoEditar] = useState(null);
  const [usuarioEditar, setUsuarioEditar] = useState(null);

  const esAdministrador = usuario?.rol === 'Administrador';
  const esPersonal = esAdministrador || usuario?.rol === 'Vendedor';
  const catalogo = useConsulta(esPersonal && panel === 'productos' ? '/productos' : null, revision);

  useEffect(() => {
    const actualizar = () => setUsuario(leerSesion());
    window.addEventListener('sesion-nutrivida', actualizar);
    window.addEventListener('storage', actualizar);

    return () => {
      window.removeEventListener('sesion-nutrivida', actualizar);
      window.removeEventListener('storage', actualizar);
    };
  }, []);

    async function eliminarProducto(producto) {
    if (!window.confirm('¿Eliminar ' + producto.nombre + '?')) return;

    try {
      await api.delete('/productos/' + producto.codigo);
      setRevision((actual) => actual + 1);
      setAviso('Producto eliminado.');
    } catch (error) {
      setAviso(mensajeError(error));
    }
  }

  function ingresar(cuenta) {
    setUsuario(cuenta);
    setAviso('');
    setPanel(cuenta.rol === 'Cliente' ? 'cliente' : 'productos');
  }

  async function salir() {
    const actual = leerSesion();
    borrarSesion();
    setAviso('');
    setUsuario(null);
    setPanel('productos');
    setProductoEditar(null);
    setUsuarioEditar(null);

    if (actual) {
      try {
        await acceso.post('/logout', { refreshToken: actual.refreshToken });
      } catch {
        if (!leerSesion()) {
          setAviso('Cerraste sesión en este equipo. El servidor no pudo confirmar el cierre.');
        }
      }
    }
  }

  function editarProducto(producto) {
    if (!esAdministrador) return;
    setProductoEditar(producto);
    setPanel('editarProducto');
  }

  function editarUsuario(cuenta) {
    if (!esAdministrador) return;
    setUsuarioEditar(cuenta);
    setPanel('editarUsuario');
  }

  return (
    <main className="contenedor">
      <EncabezadoPagina etiqueta="NUTRIVIDA" titulo="Acceso por perfil">
        <p>Ingresa con tu cuenta para ver las opciones de tu perfil.</p>
      </EncabezadoPagina>

      {(aviso || catalogo.error) && <p role="status">{aviso || catalogo.error}</p>}

      {!usuario ? (
        <section className="panel-formulario">
          <h2>Ingresar</h2>
          <FormularioAcceso onIngresar={ingresar} />
          <h3>Cuentas de prueba</h3>
          <ul className="cuentas-prueba">
            <li><strong>Administrador:</strong> admin@duoc.cl</li>
            <li><strong>Vendedor:</strong> vendedor@duoc.cl</li>
            <li><strong>Cliente:</strong> cliente@gmail.com</li>
          </ul>
          <p className="nota">
            Contraseña para las tres: <strong>nutrivida</strong>. No uses datos personales.
          </p>
        </section>
      ) : (
        <>
          <p className="resultado">Perfil: {usuario.rol} · {usuario.username}</p>

          <div className="menu-gestion">
            {esPersonal && (
              <button className="boton" type="button" onClick={() => setPanel('productos')}>
                Productos
              </button>
            )}
            {esAdministrador && (
              <button className="boton" type="button" onClick={() => setPanel('usuarios')}>
                Usuarios
              </button>
            )}
            {esPersonal && (
              <button className="boton" type="button" onClick={() => setPanel('solicitudes')}>
                Solicitudes
              </button>
            )}
            <button className="boton boton-secundario" type="button" onClick={salir}>
              Salir
            </button>
          </div>

          {esPersonal && panel === 'productos' && (
            <section>
              <h2>Productos</h2>
              <p className="nota">Los nombres llevan al detalle publicado en el catálogo.</p>
              <Table bordered responsive>
                <caption>Consultas y planes de NutriVida</caption>
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Nombre y detalle</th>
                    <th>Precio</th>
                    {esAdministrador && <th>Acciones</th>}
                  </tr>
                </thead>
                <tbody>
                  {(catalogo.datos || []).map((producto) => (
                    <tr key={producto.codigo}>
                      <td>{producto.codigo}</td>
                      <td>
                        <a href={`/productos/${producto.codigo.toLowerCase()}`}>
                          {producto.nombre}
                        </a>
                      </td>
                      <td>{formatearPrecio(producto.precio)}</td>
                      {esAdministrador && (
                        <td>
                          <button
                            className="boton boton-secundario"
                            type="button"
                            onClick={() => editarProducto(producto)}
                          >
                            Editar {producto.codigo}
                          </button>{' '}
                          <button
                            className="boton boton-secundario"
                            type="button"
                            onClick={() => eliminarProducto(producto)}
                          >
                            Eliminar {producto.codigo}
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </Table>
              {esAdministrador && (
                <div className="menu-gestion">
                  <button className="boton" type="button" onClick={() => editarProducto(null)}>
                    Nuevo producto
                  </button>
                </div>
              )}
            </section>
          )}

          {esAdministrador && panel === 'usuarios' && (
            <section>
              <h2>Usuarios</h2>
              <p className="nota">Personas ficticias. Este listado no es una base de datos.</p>
              <Table bordered responsive>
                <caption>Ejemplos de los tres perfiles</caption>
                <thead>
                  <tr><th>Nombre</th><th>Correo</th><th>Perfil</th><th>Acción</th></tr>
                </thead>
                <tbody>
                  {usuariosEjemplo.map((cuenta) => (
                    <tr key={cuenta.correo}>
                      <td>{cuenta.nombre} {cuenta.apellidos}</td>
                      <td>{cuenta.correo}</td>
                      <td>{cuenta.perfil}</td>
                      <td>
                        <button
                          className="boton boton-secundario"
                          type="button"
                          onClick={() => editarUsuario(cuenta)}
                        >
                          Editar {cuenta.nombre}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <button className="boton" type="button" onClick={() => editarUsuario(null)}>
                Nuevo usuario
              </button>
            </section>
          )}

          {esAdministrador && panel === 'editarProducto' && (
            <FormularioProducto
              key={productoEditar?.codigo || 'nuevo'}
              producto={productoEditar}
              onVolver={() => setPanel('productos')}
            />
          )}

          {esAdministrador && panel === 'editarUsuario' && (
            <FormularioUsuario
              key={usuarioEditar?.correo || 'nuevo'}
              usuario={usuarioEditar}
              onVolver={() => setPanel('usuarios')}
            />
          )}

          {esPersonal && panel === 'solicitudes' && <PanelSolicitudes />}

          {usuario.rol === 'Cliente' && (
            <section className="destacado">
              <h2>Bienvenido a NutriVida</h2>
              <p>Puedes revisar nuestras consultas y planes o enviar una solicitud de hora.</p>
              <p>
                <Link to="/">Ir al inicio</Link> · <Link to="/productos">Ver catálogo</Link> ·{' '}
                <Link to="/blog">Leer el blog</Link>
              </p>
              <p>
                <Link to="/contacto">Contacto</Link> · <Link to="/solicitar-hora">Solicitar hora</Link>
              </p>
            </section>
          )}
        </>
      )}
    </main>
  );
}

export default Administracion;