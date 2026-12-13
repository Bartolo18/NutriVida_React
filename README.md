# NutriVida en React

Este proyecto lo hicimos Bárbara Tolorza y Christopher Villa para DSY1104. Tomamos la página NutriVida V2, la pasamos a React y la conectamos con un backend desarrollado en Spring Boot. React le pide la información al backend, que consulta y guarda los datos en H2.

Usamos como referencia el proyecto original, lo visto en clases y las aclaraciones del profesor. Para preparar la base también usamos ayuda de ChatGPT. Después fuimos agregando y revisando los cambios en GitHub por etapas.

## Qué tiene la página

La página tiene Inicio, Nosotros, Servicios, Productos, Blog, Contacto y Solicitar hora.

El catálogo parte con 18 atenciones entre consultas, planes, evaluaciones y talleres. Desde Productos se puede abrir el detalle de cada atención y consultar su precio. Cuando el administrador cambia un precio desde el panel, el nuevo valor queda guardado en H2 y se muestra al volver a consultar el catálogo.

En Solicitar hora, la persona elige una atención con cupos, indica su fecha y jornada preferidas y envía el formulario. La solicitud reserva un cupo y queda pendiente. En Mi cuenta, el cliente puede consultar sus propias solicitudes. El vendedor puede leer el detalle desde su panel. El administrador puede editar una solicitud pendiente, resolverla o eliminarla.

El acceso por perfil se encuentra en el pie de página. Estas son las cuentas de prueba para la demostración local.

| Perfil | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@duoc.cl | nutrivida |
| Vendedor | vendedor@duoc.cl | nutrivida |
| Cliente | cliente@gmail.com | nutrivida |

## Cómo abrir el proyecto en Windows

Para usar la página completa se necesitan los dos proyectos, Node.js y un JDK. Nosotros usamos Java 21.

### 1. Iniciar el backend

Abre en VS Code la carpeta extraída del ZIP del backend del examen. En la terminal de PowerShell, desde la carpeta que contiene `pom.xml`, ejecuta:

```powershell
.\mvnw.cmd spring-boot:run
```

Cuando aparezca `Started NutriVidaApplication`, el backend estará disponible en `http://localhost:8080`. Deja esa terminal abierta.

### 2. Iniciar React

Abre una segunda terminal en la carpeta `NutriVida_React`, donde está `package.json`. La primera vez, instala las dependencias:

```powershell
npm ci
```

Después inicia la página:

```powershell
npm run dev
```

Abre `http://localhost:5173/` en el navegador. Para comprobar que los dos proyectos están conectados, entra a **Productos** y abre el detalle de una atención. Para detener los servidores, presiona **Ctrl + C** en cada terminal.

## Cómo abrir Swagger y H2

Para consultar el catálogo desde estas dos herramientas basta con que el backend esté en ejecución.

### Ver la respuesta de la API en Swagger

1. Abre [Swagger UI](http://localhost:8080/swagger-ui/index.html).
2. Despliega `GET /api/v1/productos`, pulsa **Try it out** y luego **Execute**.
3. En **Server response**, el código **200** indica que la consulta fue exitosa. En **Response body** verás la lista en JSON que React usa para mostrar el catálogo.

### Ver los productos guardados en H2

Abre la [consola H2](http://localhost:8080/h2-console) y completa los campos de conexión.

| Campo | Valor local |
| --- | --- |
| JDBC URL | `jdbc:h2:file:./data/nutrivida` |
| User Name | `sa` |
| Password | `nutrivida` |

Si configuraste la variable `BD_CLAVE` al iniciar el backend, usa esa contraseña. Pulsa **Connect**, pega la siguiente consulta en el cuadro SQL y pulsa **Run**.

```sql
SELECT codigo, nombre, precio
FROM productos
ORDER BY nombre
```

Cada fila muestra el código, el nombre y el precio de una atención del catálogo.

## Cómo ejecutar las pruebas

Desde la carpeta `NutriVida_React`, ejecuta:

```powershell
npm run test:run
```

En la última ejecución pasaron **40 pruebas del frontend**. Cubren la navegación, el catálogo, los formularios, el acceso por perfil, la verificación de sesión, el registro y las solicitudes del cliente.

Para ver la cobertura, ejecuta:

```powershell
npm run coverage
```

Para compilar el frontend, ejecuta:

```powershell
npm run build
```

## Qué hizo cada uno

Bárbara trabajó en el menú y las rutas, las páginas públicas, los estilos para computador y celular y las pruebas de navegación. En la integración conectó el catálogo y las atenciones destacadas con el backend. También trabajó en el detalle por código y en el panel para crear atenciones, actualizar precios y eliminar productos.

Christopher trabajó en los formularios y sus validaciones, el acceso por perfil y las pruebas de esas funciones. En la integración conectó el inicio y el cierre de sesión, la renovación de la sesión, las solicitudes de atención y la gestión de cuentas de usuario.

Fuimos subiendo el trabajo en ramas y usamos pull requests para revisar los cambios y unirlos a `main`.
