package clases;

import java.util.List;

/** Miembro del equipo con credenciales y rol. */
public class Usuario {
    private static final List<String> ROLES_VALIDOS = List.of("Administrador", "Lider", "Miembro");

    private final int idUsuario;
    private String nombre;
    private String correo;
    private final String password; // OJO: en texto plano; usar hash si se conecta a una BD real
    private String rol;

    public Usuario(int idUsuario, String nombre, String correo, String password, String rol) {
        this.idUsuario = idUsuario;
        this.password = password;
        this.rol = (rol == null || rol.isBlank()) ? "Miembro" : rol;
        setNombre(nombre);
        setCorreo(correo);
    }

    public boolean iniciarSesion(String correoIngresado, String passwordIngresada) {
        return correo.equalsIgnoreCase(correoIngresado) && password != null && password.equals(passwordIngresada);
    }

    public void cambiarRol(String nuevoRol) {
        if (!ROLES_VALIDOS.contains(nuevoRol)) {
            throw new IllegalArgumentException("Rol no valido. Use: Administrador, Lider o Miembro.");
        }
        rol = nuevoRol;
    }

    public int getIdUsuario() { return idUsuario; }
    public String getNombre() { return nombre; }
    public String getCorreo() { return correo; }
    public String getRol() { return rol; }

    public void setNombre(String nombre) {
        if (nombre == null || nombre.isBlank()) {
            throw new IllegalArgumentException("El nombre de usuario es obligatorio.");
        }
        this.nombre = nombre.trim();
    }

    public void setCorreo(String correo) {
        // formato basico: algo@dominio.ext
        if (correo == null || !correo.trim().matches("[^@\\s]+@[^@\\s]+\\.[^@\\s]+")) {
            throw new IllegalArgumentException("Correo electronico no valido.");
        }
        this.correo = correo.trim();
    }

    @Override
    public String toString() {
        return "[" + idUsuario + "] " + nombre + " (" + rol + ") - " + correo;
    }
}