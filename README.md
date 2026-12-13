# NutriVida

Aplicación web de atención nutricional para Desarrollo Fullstack II (DSY1104). La interfaz en React consume una API de Spring Boot, que guarda el catálogo, las cuentas y las solicitudes en H2.

**Integrantes** · Bárbara Tolorza y Christopher Villa

## Qué puedes hacer

- Explorar 18 atenciones de nutrición en cuatro grupos y consultar su precio y disponibilidad.
- Solicitar una hora indicando la atención, la fecha y la jornada. El registro reserva un cupo y queda pendiente.
- Registrarte como cliente y seguir tus solicitudes desde **Mi cuenta**. El vendedor puede consultar las solicitudes y el administrador puede gestionar cuentas, productos y reservas.
- Confirmar, rechazar o cancelar una solicitud desde administración. Al rechazarla o cancelarla devuelve el cupo mientras siga reservado.

## Ejecutar en Windows

Necesitas Java 21, Node.js con npm y dos terminales de PowerShell. Usa la carpeta de este repositorio para el frontend y la del [backend de NutriVida](https://github.com/Bartolo18/NutriVida_Backend) para la API.

| Paso | Dónde | Qué ejecutar |
| :--- | :--- | :--- |
| 1 | Backend, en la carpeta que tiene `pom.xml` | `.\mvnw.cmd spring-boot:run` |
| 2 | Frontend, en la carpeta que tiene `package.json` | `npm ci` la primera vez |
| 3 | En la misma terminal del frontend | `npm run dev` |

Deja el backend activo en el puerto `8080` cuando termine de iniciar. Entra a la [página local](http://localhost:5173/) y abre el detalle de una atención desde **Productos**. Usa **Ctrl+C** en cada terminal cuando termines.

## Cuentas para la demo local

Entra desde **Acceso** en el menú o en el pie de página.

- **Administrador** usa `admin@duoc.cl` y la clave `nutrivida`.
- **Vendedor** usa `vendedor@duoc.cl` y la clave `nutrivida`.
- **Cliente** usa `cliente@gmail.com` y la clave `nutrivida`.

Una demostración completa parte con el cliente enviando una solicitud. Después, desde administración, revisa su estado, cancélala y comprueba que el cupo vuelve al catálogo.

## Consultar la API y H2

- En [Swagger](http://localhost:8080/swagger-ui/index.html), ejecuta `GET /api/v1/productos` con **Try it out** y **Execute**. Una respuesta `200` muestra el catálogo en JSON.
- En la [consola H2](http://localhost:8080/h2-console), usa `jdbc:h2:file:./data/nutrivida` como JDBC URL y `sa` como usuario. La clave local por defecto es `nutrivida`. Si definiste `BD_CLAVE`, usa ese valor.
- Desde H2 puedes comprobar el catálogo con `SELECT codigo, nombre, precio, stock FROM productos ORDER BY nombre`.

## Pruebas y compilación

| Para | Comando desde el frontend |
| :--- | :--- |
| Ejecutar las pruebas | `npm run test:run` |
| Revisar la cobertura | `npm run coverage` |
| Generar la compilación | `npm run build` |

La suite de React tiene 40 pruebas. Revisa la navegación, los formularios, el catálogo, la sesión, las rutas por perfil y las solicitudes del cliente.

## Aportes del equipo

- **Bárbara** trabajó en la navegación, las vistas y el catálogo conectado a la API. También incorporó el panel de administración y los cambios de productos y cupos.
- **Christopher** trabajó en los formularios, el acceso por perfil y el flujo de sesión. También incorporó la gestión de cuentas, el registro de clientes y las pruebas de integración del backend.

Revisamos e integramos los cambios en GitHub con ramas y pull requests de cada etapa.
