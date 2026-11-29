package clases;

/** Proyecto con su tablero principal; genera los ids de las tareas. */
public class Proyecto {
    private final int idProyecto;
    private final String nombre;
    private final String descripcion;
    private final String fechaInicio;
    private final String fechaFin;
    private final Tablero tableroPrincipal;
    private int contadorTareas = 1;

    public Proyecto(int idProyecto, String nombre, String descripcion, String fechaInicio, String fechaFin) {
        if (nombre == null || nombre.isBlank()) {
            throw new IllegalArgumentException("El nombre del proyecto es obligatorio.");
        }
        this.idProyecto = idProyecto;
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.fechaInicio = fechaInicio;
        this.fechaFin = fechaFin;
        this.tableroPrincipal = new Tablero(1, "Tablero - " + nombre);
    }

    /** Crea la tarea con id automatico y la agrega al tablero. */
    public Tarea crearTarea(String titulo, String descripcion, String fechaInicio,
                            String fechaVencimiento, String prioridad) {
        Tarea nueva = new Tarea(contadorTareas, titulo, descripcion, fechaInicio, fechaVencimiento, prioridad);
        contadorTareas++; // solo se consume el id si la tarea fue valida
        tableroPrincipal.agregarTarea(nueva);
        return nueva;
    }

    public int getIdProyecto() { return idProyecto; }
    public String getNombre() { return nombre; }
    public String getDescripcion() { return descripcion; }
    public String getFechaInicio() { return fechaInicio; }
    public String getFechaFin() { return fechaFin; }
    public Tablero getTableroPrincipal() { return tableroPrincipal; }
}