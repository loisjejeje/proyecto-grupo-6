package clases;

import java.util.ArrayList;
import java.util.List;

public class GestorEquipo {
    private final List<Usuario> usuarios = new ArrayList<>();
    private final List<Comentario> comentarios = new ArrayList<>();

    public void registrarUsuario(Usuario usuario) {
        if (usuario == null) return;
        if (buscarUsuarioPorCorreo(usuario.getCorreo()) != null) {
            throw new IllegalArgumentException("Ya existe un usuario con ese correo.");
        }
        usuarios.add(usuario);
    }

    public Usuario buscarUsuarioPorCorreo(String correo) {
        return usuarios.stream()
                .filter(u -> u.getCorreo().equalsIgnoreCase(correo))
                .findFirst().orElse(null);
    }

    public int cantidadUsuarios() { return usuarios.size(); }

    public void agregarComentario(Comentario comentario) {
        if (comentario != null) comentarios.add(comentario);
    }

    public void mostrarUsuarios() {
        System.out.println("=== MIEMBROS DEL EQUIPO ===");
        usuarios.forEach(System.out::println);
    }

    public void mostrarComentariosPorTarea(int idTarea) {
        System.out.println("=== COMENTARIOS DE LA TAREA #" + idTarea + " ===");
        comentarios.stream().filter(c -> c.getIdTarea() == idTarea).forEach(System.out::println);
    }
}
