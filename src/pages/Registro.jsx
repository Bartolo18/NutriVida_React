import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form } from 'react-bootstrap';
import CampoFormulario from '../components/CampoFormulario';
import EncabezadoPagina from '../components/EncabezadoPagina';
import { acceso, mensajeError } from '../services/api';
import { guardarSesion } from '../services/sesionStorage';
import { correoValido } from '../utils/validaciones';

export default function Registro() {
  const navegar = useNavigate();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function registrar(evento) {
    evento.preventDefault();
    const formulario = new FormData(evento.currentTarget);
    const username = formulario.get('correo').trim().toLowerCase();
    const password = formulario.get('clave');
    if (!correoValido(username) || password.length < 8 || password.length > 64) {
      setError('Usa un correo permitido y una contraseña de 8 a 64 caracteres.');
      return;
    }
    setEnviando(true);
    setError('');
    try {
      const { data } = await acceso.post('/register', { username, password });
      guardarSesion(data);
      navegar('/cliente', { replace: true });
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="contenedor">
      <EncabezadoPagina etiqueta="NUTRIVIDA" titulo="Registro de cliente">
        <p>Crea tu cuenta para solicitar horas y revisar sus estados.</p>
      </EncabezadoPagina>
      <section className="panel-formulario">
        <Form noValidate onSubmit={registrar}>
          <CampoFormulario id="correoRegistro" etiqueta="Correo">
            <Form.Control type="email" name="correo" maxLength={100} autoComplete="email" />
          </CampoFormulario>
          <CampoFormulario id="claveRegistro" etiqueta="Contraseña" ayuda="Usa entre 8 y 64 caracteres.">
            <Form.Control type="password" name="clave" maxLength={64} autoComplete="new-password" />
          </CampoFormulario>
          <button className="boton" type="submit" disabled={enviando}>Crear cuenta</button>
          {error && <p className="error" role="alert">{error}</p>}
          <p><Link to="/ingresar">Ya tengo una cuenta</Link></p>
        </Form>
      </section>
    </main>
  );
}
