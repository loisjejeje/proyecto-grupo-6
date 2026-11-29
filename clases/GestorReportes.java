package clases;

import java.util.ArrayList;
import java.util.List;

/** Notificaciones, historial de actividad y reporte de avance. */
public class GestorReportes {
    private final List<Notificacion> notificaciones = new ArrayList<>();
    private final List<RegistroActividad> historial = new ArrayList<>();

    public void enviarNotificacion(Notificacion notificacion) {
        if (notificacion != null) notificaciones.add(notificacion);
    }

    public void registrarEvento(RegistroActividad evento) {
        if (evento != null) historial.add(evento);
    }

    public void mostrarNotificacionesPendientes(String destinatario) {
        if (destinatario == null) return;
        System.out.println("=== NOTIFICACIONES PARA: " + destinatario.toUpperCase() + " ===");
        notificaciones.stream()
                .filter(n -> n.getDestinatario().equalsIgnoreCase(destinatario) && !n.isLeida())
                .forEach(System.out::println);
    }

    /** Devuelve el reporte como texto (lo usa la interfaz grafica). */
    public String textoReporteAvance(String nombreProyecto, int totalTareas, int tareasCompletadas) {
        double porcentaje = totalTareas > 0 ? tareasCompletadas * 100.0 / totalTareas : 0.0;
        return "=== REPORTE DE AVANCE DEL PROYECTO ===\n"
                + "Proyecto: " + nombreProyecto + "\n"
                + "Tareas Completadas: " + tareasCompletadas + " de " + totalTareas + "\n"
                + String.format("Progreso General: %.2f%%%n", porcentaje);
    }

    public void generarReporteAvance(String nombreProyecto, int totalTareas, int tareasCompletadas) {
        System.out.print(textoReporteAvance(nombreProyecto, totalTareas, tareasCompletadas));
    }

    public void mostrarHistorial() {
        System.out.println("=== HISTORIAL DE ACTIVIDAD DEL SISTEMA ===");
        historial.forEach(System.out::println);
    }
}