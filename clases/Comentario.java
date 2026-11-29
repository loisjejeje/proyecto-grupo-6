package clases;

/** Comentario de un usuario sobre una tarea. */
public class Comentario {
    private final int idComentario;
    private final int idTarea;
    private final String autor;
    private String contenido;
    private final String fechaHora;

    public Comentario(int idComentario, int idTarea, String autor, String contenido, String fechaHora) {
        this.idComentario = idComentario;
        this.idTarea = idTarea;
        this.autor = autor;
        this.fechaHora = fechaHora;
        setContenido(contenido);
    }

    public int getIdComentario() { return idComentario; }
    public int getIdTarea() { return idTarea; }
    public String getAutor() { return autor; }
    public String getContenido() { return contenido; }
    public String getFechaHora() { return fechaHora; }

    public void setContenido(String contenido) {
        if (contenido == null || contenido.isBlank()) {
            throw new IllegalArgumentException("El comentario no puede estar vacio.");
        }
        this.contenido = contenido;
    }

    @Override
    public String toString() {
        return "[" + fechaHora + "] " + autor + " (Tarea #" + idTarea + "): " + contenido;
    }
}