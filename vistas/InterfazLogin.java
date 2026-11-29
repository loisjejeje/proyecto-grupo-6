import clases.GestorEquipo;
import clases.Usuario;

import javax.swing.*;
import java.awt.*;

/** Inicio de sesión contra los usuarios registrados en memoria. */
public class Interfazlogin extends JFrame {

    // Usuarios compartidos entre login y registro (se pierden al cerrar la app)
    static final GestorEquipo EQUIPO = new GestorEquipo();

    private final JTextField txtCorreo = new JTextField();
    private final JPasswordField txtContrasena = new JPasswordField();

    public Interfazlogin() {
        setTitle("Inicio de sesión");
        setSize(400, 200);
        setDefaultCloseOperation(JFrame.DISPOSE_ON_CLOSE); // no cierra toda la app
        setLocationRelativeTo(null);

        JButton btnIngresar = new JButton("Iniciar sesión");
        JButton btnRegistro = new JButton("Registrarse");
        btnIngresar.addActionListener(e -> iniciarSesion());
        btnRegistro.addActionListener(e -> {
            new Interfazregistro().setVisible(true);
            dispose();
        });

        JPanel panel = new JPanel(new GridLayout(3, 2, 10, 10));
        panel.setBorder(BorderFactory.createEmptyBorder(20, 20, 20, 20));
        panel.add(new JLabel("Correo:"));
        panel.add(txtCorreo);
        panel.add(new JLabel("Contraseña:"));
        panel.add(txtContrasena);
        panel.add(btnRegistro);
        panel.add(btnIngresar);
        add(panel);
    }

    private void iniciarSesion() {
        String correo = txtCorreo.getText().trim();
        String contrasena = new String(txtContrasena.getPassword());

        if (correo.isEmpty() || contrasena.isEmpty()) {
            aviso("Todos los campos son obligatorios", "Error", JOptionPane.ERROR_MESSAGE);
            return;
        }
        Usuario u = EQUIPO.buscarUsuarioPorCorreo(correo);
        if (u == null || !u.iniciarSesion(correo, contrasena)) {
            aviso("Correo o contraseña incorrectos", "Error", JOptionPane.ERROR_MESSAGE);
            return;
        }
        aviso("Bienvenido, " + u.getNombre(), "Información", JOptionPane.INFORMATION_MESSAGE);
        dispose();
    }

    private void aviso(String texto, String titulo, int tipo) {
        JOptionPane.showMessageDialog(this, texto, titulo, tipo);
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new Interfazlogin().setVisible(true));
    }
}
