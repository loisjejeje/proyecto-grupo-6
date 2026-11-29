import clases.Usuario;

import javax.swing.*;
import java.awt.*;

/** Registro de usuarios nuevos (valida nombre, correo y correo repetido). */
public class Interfazregistro extends JFrame {

    private final JTextField txtNombre = new JTextField();
    private final JTextField txtCorreo = new JTextField();
    private final JPasswordField txtContrasena = new JPasswordField();

    public Interfazregistro() {
        setTitle("Registro de usuario");
        setSize(400, 250);
        setDefaultCloseOperation(JFrame.DISPOSE_ON_CLOSE); // no cierra toda la app
        setLocationRelativeTo(null);

        JButton btnRegistrar = new JButton("Registrarse");
        btnRegistrar.addActionListener(e -> registrarUsuario());

        JPanel panel = new JPanel(new GridLayout(4, 2, 10, 10));
        panel.setBorder(BorderFactory.createEmptyBorder(20, 20, 20, 20));
        panel.add(new JLabel("Nombre:"));
        panel.add(txtNombre);
        panel.add(new JLabel("Correo:"));
        panel.add(txtCorreo);
        panel.add(new JLabel("Contraseña:"));
        panel.add(txtContrasena);
        panel.add(new JLabel(""));
        panel.add(btnRegistrar);
        add(panel);
    }

    private void registrarUsuario() {
        String nombre = txtNombre.getText().trim();
        String correo = txtCorreo.getText().trim();
        String contrasena = new String(txtContrasena.getPassword());

        if (nombre.isEmpty() || correo.isEmpty() || contrasena.isEmpty()) {
            aviso("Todos los campos son obligatorios", "Error", JOptionPane.ERROR_MESSAGE);
            return;
        }
        try {
            // Usuario valida nombre y correo; GestorEquipo evita correos repetidos
            Interfazlogin.EQUIPO.registrarUsuario(
                    new Usuario(Interfazlogin.EQUIPO.cantidadUsuarios() + 1, nombre, correo, contrasena, null));
        } catch (IllegalArgumentException ex) {
            aviso(ex.getMessage(), "Error", JOptionPane.ERROR_MESSAGE);
            return;
        }
        aviso("Usuario registrado correctamente", "Éxito", JOptionPane.INFORMATION_MESSAGE);
        new Interfazlogin().setVisible(true); // vuelve al login
        dispose();
    }

    private void aviso(String texto, String titulo, int tipo) {
        JOptionPane.showMessageDialog(this, texto, titulo, tipo);
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new Interfazregistro().setVisible(true));
    }
}
