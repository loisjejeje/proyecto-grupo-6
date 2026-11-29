package clases;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Tarea del tablero: estado, prioridad y responsables. */
public class Tarea {
    public static final List<String> ESTADOS_VALIDOS = List.of("Pendiente", "En Proceso", "Terminada");
    private static final List<String> PRIORIDADES_VALIDAS = List.of("Alta", "Media", "Baja");

    private final int idTarea;
    private String titulo;
    private String descripcion;
    private String fechaInicio;
    private String fechaVencimiento;
    private String prioridad;
    private String estado = "Pendiente";
    private final List<String> responsables = new ArrayList<>();

    public Tarea(int idTarea, String titulo, String descripcion, String fechaInicio,
                 String fechaVencimiento, String prioridad) {
        this.idTarea = idTarea;
        this.descripcion = descripcion;
        this.fechaInicio = fechaInicio;
        this.fechaVencimiento = fechaVencimiento;
        setTitulo(titulo);
        setPrioridad(prioridad == null || prioridad.isBlank() ? "Media" : prioridad);
    }

    public void cambiarEstado(String nuevoEstado) {
        if (!ESTADOS_VALIDOS.contains(nuevoEstado)) {
            throw new IllegalArgumentException("Estado no valido. Use: Pendiente, En Proceso o Terminada.");
        }
        estado = nuevoEstado;
    }

    public void asignarResponsable(String usuario) {
        if (usuario != null && !usuario.isBlank() && !responsables.contains(usuario)) {
            responsables.add(usuario);
        }
    }

    public int getIdTarea() { return idTarea; }
    public String getTitulo() { return titulo; }
    public String getDescripcion() { return descripcion; }
    public String getFechaInicio() { return fechaInicio; }
    public String getFechaVencimiento() { return fechaVencimiento; }
    public String getPrioridad() { return prioridad; }
    public String getEstado() { return estado; }
    public List<String> getResponsables() { return Collections.unmodifiableList(responsables); }

    public void setTitulo(String titulo) {
        if (titulo == null || titulo.isBlank()) {
            throw new IllegalArgumentException("El titulo de la tarea es obligatorio.");
        }
        if (titulo.trim().length() > 50) {
            throw new IllegalArgumentException("El titulo de la tarea no puede superar los 50 caracteres.");
        }
        this.titulo = titulo.trim();
    }

    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    public void setFechaInicio(String fechaInicio) { this.fechaInicio = fechaInicio; }
    public void setFechaVencimiento(String fechaVencimiento) { this.fechaVencimiento = fechaVencimiento; }

    public void setPrioridad(String prioridad) {
        if (!PRIORIDADES_VALIDAS.contains(prioridad)) {
            throw new IllegalArgumentException("Prioridad no valida. Use: Alta, Media o Baja.");
        }
        this.prioridad = prioridad;
    }

    @Override
    public String toString() {
        return "[" + idTarea + "] " + titulo + " (" + estado + ") | Prioridad: " + prioridad
                + " | Responsables: " + responsables;
    }
}