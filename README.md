# NutriVida en React

Este proyecto lo hicimos Bárbara Tolorza y Christopher Villa para DSY1104. Tomamos la página NutriVida V2, la pasamos a React y la conectamos con un backend desarrollado en Spring Boot. React le pide la información al backend, que consulta y guarda los datos en H2.

Usamos como referencia el proyecto original, lo visto en clases y las aclaraciones del profesor. Para preparar la base también usamos ayuda de ChatGPT. Después fuimos agregando y revisando los cambios en GitHub por etapas.

## Qué tiene la página

La página tiene Inicio, Nosotros, Servicios, Productos, Blog, Contacto y Solicitar hora.

El catálogo parte con 18 atenciones entre consultas, planes, evaluaciones y talleres. Desde Productos se puede abrir el detalle de cada atención y consultar su precio. Cuando el administrador cambia un precio desde el panel, el nuevo valor queda guardado en H2 y se muestra al volver a consultar el catálogo.

En Solicitar hora, la persona elige una atención con cupos, indica su fecha y jornada preferidas y envía el formulario. La solicitud queda pendiente de revisión. El vendedor puede abrirla desde su panel para ver el detalle.

El acceso por perfil se encuentra en el pie de página. Estas son las cuentas de prueba para la demostración local.

| Perfil | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@duoc.cl | nutrivida |
| Vendedor | vendedor@duoc.cl | nutrivida |
| Cliente | cliente@gmail.com | nutrivida |

## Cómo abrir el proyecto en Windows

Para usar la página completa se necesitan los dos proyectos, Node.js y un JDK. Nosotros usamos Java 21.

### 1. Iniciar el backend

Abre la carpeta [NutriVida_Backend](https://github.com/Bartolo18/NutriVida_Backend) en VS Code. En la terminal de PowerShell, desde la carpeta que contiene `pom.xml`, ejecuta:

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

## Cómo ejecutar las pruebas

Desde la carpeta `NutriVida_React`, ejecuta:

```powershell
npm run test:run
```

En la última ejecución pasaron **34 pruebas del frontend en 4 archivos**. Las pruebas cubren la navegación, el catálogo, los formularios, el acceso por perfil y la eliminación de productos.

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