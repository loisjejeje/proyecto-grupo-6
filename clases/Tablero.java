package clases;

import java.util.ArrayList;
import java.util.List;

/** Tablero que agrupa las tareas de un proyecto. */
public class Tablero {
    private final int idTablero;
    private final String nombre;
    private final List<Tarea> tareas = new ArrayList<>();

    public Tablero(int idTablero, String nombre) {
        this.idTablero = idTablero;
        this.nombre = nombre;
    }

    public void agregarTarea(Tarea tarea) {
        if (tarea != null) tareas.add(tarea);
    }

    public boolean eliminarTarea(int idTarea) {
        return tareas.removeIf(t -> t.getIdTarea() == idTarea);
    }

    public Tarea buscarTarea(int idTarea) {
        return tareas.stream().filter(t -> t.getIdTarea() == idTarea).findFirst().orElse(null);
    }

    public void mostrarTareas() {
        System.out.println("=== TABLERO: " + nombre.toUpperCase() + " ===");
        if (tareas.isEmpty()) {
            System.out.println("No hay tareas registradas.");
            return;
        }
        tareas.forEach(System.out::println);
    }

    public int getIdTablero() { return idTablero; }
    public String getNombre() { return nombre; }
    public List<Tarea> getTareas() { return tareas; }
}