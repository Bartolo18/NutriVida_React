import api, { mensajeError } from '../services/api';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Form } from 'react-bootstrap';
import CampoFormulario from './CampoFormulario';
import { tieneTexto, validarPrecio, stockValido } from '../utils/validaciones';

function FormularioProducto({ producto, onVolver }) {
  const [resultado, setResultado] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    mode: 'onChange',
    defaultValues: producto || { codigo: '', nombre: '', precio: '', stock: '', grupo: '' },
  });

  async function guardar(datos) {
    try {
      const cuerpo = { ...datos, precio: Number(datos.precio), stock: Number(datos.stock) };
      
      if (producto) {
        await api.put('/productos/' + producto.codigo, cuerpo);
      } else {
        await api.post('/productos', cuerpo);
      }
      setResultado('Cambios guardados.');
    } catch (error) {
      setResultado(mensajeError(error));
    }
  }

  return (
    <section className="panel-formulario">
      <h2>{producto ? `Editar producto ${producto.codigo}` : 'Nuevo producto'}</h2>

      <Form
        noValidate
        onChange={() => setResultado('')}
        onSubmit={handleSubmit(guardar, () => setResultado(''))}
      >
        <CampoFormulario id="codigoProducto" etiqueta="Código" error={errors.codigo?.message}>
          <Form.Control
            readOnly={Boolean(producto)}
            maxLength={30}
            aria-describedby="codigoProducto-error"
            {...register('codigo', {
              pattern: {
                value: /^[A-Za-z0-9_-]{3,30}$/,
                message: 'Usa de 3 a 30 letras, números, guiones o guiones bajos.',
              },
              required: 'Escribe el código del producto.',
            })}
          />
        </CampoFormulario>

        <CampoFormulario id="nombreProducto" etiqueta="Nombre" error={errors.nombre?.message}>
          <Form.Control
            maxLength={100}
            aria-describedby="nombreProducto-error"
            {...register('nombre', {
              validate: (valor) =>
                (tieneTexto(valor) && valor.length <= 100) ||
                'Escribe un nombre de hasta 100 caracteres.',
            })}
          />
        </CampoFormulario>

        <CampoFormulario id="precioProducto" etiqueta="Precio" error={errors.precio?.message}>
          <Form.Control
            type="number"
            min="0"
            step="0.01"
            aria-describedby="precioProducto-error"
            {...register('precio', { validate: validarPrecio })}
          />
        </CampoFormulario>

        <CampoFormulario id="stockProducto" etiqueta="Stock" error={errors.stock?.message}>
          <Form.Control
            type="number"
            min="0"
            step="1"
            aria-describedby="stockProducto-error"
            {...register('stock', {
              validate: (valor) =>
                stockValido(valor) || 'Escribe un stock entero igual o mayor que 0.',
            })}
          />
        </CampoFormulario>

        <CampoFormulario id="categoriaProducto" etiqueta="Categoría" error={errors.grupo?.message}>
          <Form.Select
            aria-describedby="categoriaProducto-error"
            {...register('grupo', { required: 'Selecciona una categoría.' })}
          >
            <option value="">Selecciona una categoría</option>
            <option value="consultas">Consulta</option>
            <option value="planes">Plan especializado</option>
            <option value="evaluaciones">Evaluación</option>
            <option value="talleres">Taller grupal</option>
          </Form.Select>
        </CampoFormulario>

        <button className="boton" type="submit" disabled={isSubmitting}>Guardar</button>{' '}
        <button className="boton boton-secundario" type="button" onClick={onVolver}>
          Volver al listado
        </button>
        <p className="resultado" role="status">{resultado}</p>
      </Form>
    </section>
  );
}

export default FormularioProducto;