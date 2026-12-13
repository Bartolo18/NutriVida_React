import { Container, Nav, Navbar } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';
import { inicioPorPerfil, useSesion } from './Sesion';

function Menu({ paginas }) {
  const { sesion } = useSesion();
  const enlaces = sesion ? [{
    ruta: inicioPorPerfil[sesion.rol],
    nombre: sesion.rol === 'Cliente' ? 'Mis solicitudes' : 'Panel de ' + sesion.rol.toLowerCase(),
  }] : [{ ruta: '/ingresar', nombre: 'Acceso' }, { ruta: '/registro', nombre: 'Registro' }];
  const visibles = sesion?.rol === 'Vendedor' ? paginas.filter((p) => p.ruta !== '/solicitar-hora') : paginas;
  return (
    <Navbar className="menu" expand="md" collapseOnSelect aria-label="Menú principal">
      <Container className="contenedor" fluid>
        <Navbar.Toggle aria-controls="menu-principal" label="Abrir menú" />
        <Navbar.Collapse id="menu-principal">
          <Nav>
            {[...visibles, ...enlaces].map((pagina) => (
              <Nav.Link key={pagina.ruta} eventKey={pagina.ruta} as={NavLink} to={pagina.ruta} end>
                {pagina.nombre}
              </Nav.Link>
            ))}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Menu;
