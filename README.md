# Proyecto Grupo 6

Sistema de gestión de proyectos con dos partes:

- **Aplicación de escritorio (Java Swing):** carpetas `clases` y `vistas`.
- **Versión web (HTML/CSS/JS):** carpeta `web`.

## Cómo ejecutar

### Aplicación Java

**Requisitos:** Java JDK 17 o superior. IDE opcional: NetBeans / IntelliJ IDEA / Eclipse.

1. Clonar el repositorio:
   ```
   git clone https://github.com/loisjejeje/proyecto-grupo-6.git
   ```
2. **Desde un IDE:** abrir la carpeta, verificar que `clases` y `vistas` estén dentro de `src` y ejecutar la clase principal `MenuPrincipal` (Shift + F10 en IntelliJ, F6 en NetBeans).
3. **Desde la terminal** (en la raíz del proyecto):
   ```
   javac -encoding UTF-8 -d out clases/*.java vistas/*.java
   java -cp out MenuPrincipal
   ```
4. En el menú, entrar a "Tableros y Tareas" o "Reportes". Para probar el inicio de sesión, primero hay que registrarse (los usuarios solo viven en memoria mientras la app está abierta).

Prueba por consola de los reportes: `java -cp out clases.PruebaReportes`

### Versión web

Abrir `web/index.html` en el navegador. Los datos se guardan en el `localStorage` del navegador.

## Pruebas manuales (Módulo Tableros y Tareas)

| N° | Caso de prueba | Datos de entrada | Resultado esperado | Resultado obtenido | ¿Cumple? |
|---|---|---|---|---|---|
| 1 | Crear tarea válida | Título: Estudiar Java, estado Pendiente | La tarea aparece en la columna Pendiente | La tarea se creó y mostró correctamente | Sí |
| 2 | Mover tarea entre columnas | Probar tablero, botón Mover > | La tarea pasa a la siguiente columna | La tarea cambió de estado y columna | Sí |
| 3 | Título vacío | Título vacío | Mensaje de error | «El título es obligatorio» | Sí |
| 4 | Caracteres no permitidos | @@## | Mensaje de error | «El título contiene caracteres no permitidos (solo letras, números, espacios y . , _ -)» | Sí |
| 5 | Título de 51 caracteres | 51 letras a | Mensaje de error por el límite | «El título supera el límite de 50 caracteres» | Sí |

## Scripts y pruebas automáticas

La carpeta `scripts/` compila, ejecuta y prueba el proyecto (`.sh` para Linux/macOS, `.bat` para Windows):

```
scripts/ejecutar.sh      (Windows: scripts\ejecutar.bat)   abre el menú principal
scripts/probar.sh        (Windows: scripts\probar.bat)     ejecuta pruebas/PruebasModulos.java
```

Resultado esperado de las pruebas: `TOTAL: 22 casos, 22 cumplen, 0 fallan`.
La documentación del hito (análisis, diseño, informes, anexos) está en `docs/Hito_Final_Grupo6.docx`.
