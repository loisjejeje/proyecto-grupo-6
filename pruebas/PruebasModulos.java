import clases.*;

import java.util.function.Supplier;

/**
 * Pruebas automaticas (sin interfaz grafica) de los modulos del proyecto.
 * Ejecutar con: scripts/probar.sh  (o scripts\probar.bat en Windows).
 * Cada caso imprime: modulo | n | caso | entrada | esperado | obtenido | Cumple.
 */
public class PruebasModulos {

    static int total = 0, fallidos = 0;

    static void caso(String modulo, int n, String nombre, String entrada, String esperado, Supplier<String> accion) {
        String obtenido;
        try {
            obtenido = accion.get();
        } catch (Exception e) {
            obtenido = "EXCEPCION " + e.getClass().getSimpleName() + ": " + e.getMessage();
        }
        boolean ok = obtenido.equals(esperado);
        total++;
        if (!ok) fallidos++;
        System.out.println(modulo + " | " + n + " | " + nombre + " | " + entrada + " | " + esperado
                + " | " + obtenido + " | " + (ok ? "Si" : "NO"));
    }

    static String msg(Runnable r) {
        try {
            r.run();
            return "OK sin error";
        } catch (IllegalArgumentException e) {
            return e.getMessage();
        }
    }

    public static void main(String[] args) {
        String m1 = "Tableros y Tareas";
        caso(m1, 1, "Crear tarea valida", "Estudiar Java, Alta", "Pendiente", () -> {
            Proyecto p = new Proyecto(1, "Demo", "d", "01/12/2026", "10/12/2026");
            return p.crearTarea("Estudiar Java", "", "01/12/2026", "05/12/2026", "Alta").getEstado();
        });
        caso(m1, 2, "Mover tarea entre estados", "Pendiente -> En Proceso -> Terminada", "Terminada", () -> {
            Tarea t = new Tarea(1, "Tarea", "", "01/12/2026", "05/12/2026", "Media");
            t.cambiarEstado("En Proceso");
            t.cambiarEstado("Terminada");
            return t.getEstado();
        });
        caso(m1, 3, "Titulo vacio (limite)", "(vacio)", "El título es obligatorio",
                () -> InterfazTareas.validarTitulo(""));
        caso(m1, 4, "Caracteres no permitidos", "@@##",
                "El título contiene caracteres no permitidos (solo letras, números, espacios y . , _ -)",
                () -> InterfazTareas.validarTitulo("@@##"));
        caso(m1, 5, "Titulo de 51 caracteres (limite)", "51 letras a", "El título supera el límite de 50 caracteres",
                () -> InterfazTareas.validarTitulo("a".repeat(51)));
        caso(m1, 6, "Titulo de 50 caracteres (limite valido)", "50 letras a", "null",
                () -> String.valueOf(InterfazTareas.validarTitulo("a".repeat(50))));
        caso(m1, 7, "Fecha inexistente", "inicio 01/12/2026, vence 31/02/2026",
                "La fecha de vencimiento debe ser una fecha valida con formato dd/mm/aaaa",
                () -> InterfazTareas.validarFechas("01/12/2026", "31/02/2026"));
        caso(m1, 8, "Vencimiento anterior al inicio", "inicio 10/12/2026, vence 01/12/2026",
                "La fecha de vencimiento no puede ser anterior a la de inicio",
                () -> InterfazTareas.validarFechas("10/12/2026", "01/12/2026"));
        caso(m1, 9, "Estado invalido", "Cancelada", "Estado no valido. Use: Pendiente, En Proceso o Terminada.",
                () -> msg(() -> new Tarea(1, "T", "", "", "", "Media").cambiarEstado("Cancelada")));
        caso(m1, 10, "Eliminar tarea", "Eliminar id 1 del tablero", "true,0", () -> {
            Proyecto p = new Proyecto(1, "Demo", "d", "", "");
            p.crearTarea("Una", "", "01/12/2026", "02/12/2026", "Baja");
            boolean r = p.getTableroPrincipal().eliminarTarea(1);
            return r + "," + p.getTableroPrincipal().getTareas().size();
        });

        String m2 = "Usuarios y acceso";
        GestorEquipo g = new GestorEquipo();
        caso(m2, 1, "Registrar usuario valido", "Ana, ana@udh.edu.pe, 1234", "1", () -> {
            g.registrarUsuario(new Usuario(1, "Ana", "ana@udh.edu.pe", "1234", null));
            return String.valueOf(g.cantidadUsuarios());
        });
        caso(m2, 2, "Inicio de sesion correcto", "ana@udh.edu.pe / 1234", "true",
                () -> String.valueOf(g.buscarUsuarioPorCorreo("ana@udh.edu.pe").iniciarSesion("ana@udh.edu.pe", "1234")));
        caso(m2, 3, "Contrasena incorrecta", "ana@udh.edu.pe / xxxx", "false",
                () -> String.valueOf(g.buscarUsuarioPorCorreo("ana@udh.edu.pe").iniciarSesion("ana@udh.edu.pe", "xxxx")));
        caso(m2, 4, "Correo con formato invalido", "ana.udh", "Correo electronico no valido.",
                () -> msg(() -> new Usuario(2, "Luis", "ana.udh", "1", null)));
        caso(m2, 5, "Correo en MAYUSCULAS (limite)", "ANA@UDH.EDU.PE / 1234", "true",
                () -> String.valueOf(g.buscarUsuarioPorCorreo("ANA@UDH.EDU.PE").iniciarSesion("ANA@UDH.EDU.PE", "1234")));
        caso(m2, 6, "Correo repetido", "ana@udh.edu.pe", "Ya existe un usuario con ese correo.",
                () -> msg(() -> g.registrarUsuario(new Usuario(2, "Otra", "ana@udh.edu.pe", "1", null))));

        String m3 = "Reportes y notificaciones";
        GestorReportes gr = new GestorReportes();
        caso(m3, 1, "Reporte de avance normal", "Demo, 10 tareas, 7 completas",
                "=== REPORTE DE AVANCE DEL PROYECTO ===|Proyecto: Demo|Tareas Completadas: 7 de 10|Progreso General: 70,00%",
                () -> normalizar(gr.textoReporteAvance("Demo", 10, 7)));
        caso(m3, 2, "Marcar notificacion como leida", "marcarComoLeida()", "true", () -> {
            Notificacion n = new Notificacion(2, "Carlos", "Aviso", "29/11/2026");
            n.marcarComoLeida();
            return String.valueOf(n.isLeida());
        });
        caso(m3, 3, "Notificacion sin mensaje", "mensaje vacio", "El mensaje de notificacion no puede estar vacio.",
                () -> msg(() -> new Notificacion(1, "Carlos", " ", "29/11/2026")));
        caso(m3, 4, "Notificacion sin destinatario", "destinatario vacio", "El destinatario es obligatorio.",
                () -> msg(() -> new Notificacion(1, "", "Aviso", "29/11/2026")));
        caso(m3, 5, "Reporte con 0 tareas (limite)", "Demo, 0 tareas, 0 completas",
                "=== REPORTE DE AVANCE DEL PROYECTO ===|Proyecto: Demo|Tareas Completadas: 0 de 0|Progreso General: 0,00%",
                () -> normalizar(gr.textoReporteAvance("Demo", 0, 0)));
        caso(m3, 6, "Notificacion nace como no leida", "Para Carlos", "false",
                () -> String.valueOf(new Notificacion(1, "Carlos", "Nueva tarea", "29/11/2026").isLeida()));

        System.out.println("\nTOTAL: " + total + " casos, " + (total - fallidos) + " cumplen, " + fallidos + " fallan");
        if (fallidos > 0) System.exit(1);
    }

    /** Une lineas con | y fija la coma decimal para que el resultado no dependa del idioma del equipo. */
    static String normalizar(String s) {
        return s.trim().replace("\r", "").replace("\n", "|").replace('.', ',').replace("===,", "===");
    }
}
