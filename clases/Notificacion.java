package clases;

/** Aviso dirigido a un usuario; nace como "no leida". */
public class Notificacion {
    private final int idNotificacion;
    private final String destinatario;
    private final String mensaje;
    private final String fechaEnvio;
    private boolean leida = false;

    public Notificacion(int idNotificacion, String destinatario, String mensaje, String fechaEnvio) {
        if (destinatario == null || destinatario.isBlank()) {
            throw new IllegalArgumentException("El destinatario es obligatorio.");
        }
        if (mensaje == null || mensaje.isBlank()) {
            throw new IllegalArgumentException("El mensaje de notificacion no puede estar vacio.");
        }
        this.idNotificacion = idNotificacion;
        this.destinatario = destinatario;
        this.mensaje = mensaje;
        this.fechaEnvio = fechaEnvio;
    }

    public void marcarComoLeida() { leida = true; }

    public int getIdNotificacion() { return idNotificacion; }
    public String getDestinatario() { return destinatario; }
    public String getMensaje() { return mensaje; }
    public String getFechaEnvio() { return fechaEnvio; }
    public boolean isLeida() { return leida; }

    @Override
    public String toString() {
        return "[" + idNotificacion + "] Para: " + destinatario + " | " + mensaje
                + " (" + fechaEnvio + " - " + (leida ? "Leida" : "No leida") + ")";
    }
}