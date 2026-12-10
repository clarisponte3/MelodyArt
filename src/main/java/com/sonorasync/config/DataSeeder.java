package com.sonorasync.config;

import com.sonorasync.model.*;
import com.sonorasync.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * DataSeeder para inicializar datos base en la base de datos de SonoraSync.
 *
 * <p>Se ejecuta al arrancar el backend y verifica previamente si las tablas
 * están vacías (count() == 0) para garantizar idempotencia y evitar duplicados
 * en reinicios sucesivos o despliegues en la nube.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final RepositoryRol repositoryRol;
    private final RepositoryUsuario repositoryUsuario;
    private final RepositoryUsuarioRol repositoryUsuarioRol;
    private final RepositoryCategoria repositoryCategoria;
    private final RepositoryMarca repositoryMarca;
    private final RepositoryProducto repositoryProducto;
    private final RepositoryClaseMusical repositoryClaseMusical;
    private final RepositoryMetodoPago repositoryMetodoPago;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        log.info("Iniciando verificación y siembra aditiva de datos iniciales (DataSeeder)...");

        seedRoles();
        seedDocente();
        seedVendedor();
        seedMetodosPago();
        seedClasesMusicales();
        seedProductos();

        log.info("DataSeeder finalizado exitosamente.");
    }

    private void seedRoles() {
        ensureRol("ROLE_ALUMNO", "Rol para alumnos inscritos en talleres musicales");
        ensureRol("ROLE_DOCENTE", "Rol para docentes e instructores de música");
        ensureRol("ROLE_VENDEDOR", "Rol para vendedores y atención de tienda en línea");
        ensureRol("ROLE_ADMINISTRADOR", "Rol para administradores del sistema");
    }

    private Rol ensureRol(String nombre, String descripcion) {
        return repositoryRol.findByNombre(nombre).orElseGet(() -> {
            Rol r = new Rol();
            r.setNombre(nombre);
            r.setDescripcion(descripcion);
            r.setActivo(true);
            return repositoryRol.save(r);
        });
    }

    private void seedDocente() {
        String correoDocente = "docente@sonorasync.com";
        if (repositoryUsuario.findByCorreo(correoDocente).isEmpty()) {
            log.info("Sembrando usuario docente de prueba: {}", correoDocente);

            Rol rolDocente = repositoryRol.findByNombre("ROLE_DOCENTE")
                    .orElseGet(() -> {
                        Rol r = new Rol();
                        r.setNombre("ROLE_DOCENTE");
                        r.setDescripcion("Rol para docentes e instructores de música");
                        r.setActivo(true);
                        return repositoryRol.save(r);
                    });

            Usuario docente = new Usuario();
            docente.setNombre("Carlos");
            docente.setApellidos("Mendoza Ruiz");
            docente.setCorreo(correoDocente);
            docente.setTelefono("5551234567");
            docente.setDireccion("Av. De las Artes 101, Hermosillo, Sonora");
            docente.setFechaNacimiento(LocalDate.of(1988, 6, 20));
            docente.setCurp("MERC880620HMNNRZ01");
            docente.setContrasenaHash(passwordEncoder.encode("Docente123*"));
            docente.setActivo(true);
            docente.setIntentosFallidos(0);
            docente.setCreadoEn(LocalDateTime.now());
            docente.setActualizadoEn(LocalDateTime.now());

            Usuario guardado = repositoryUsuario.save(docente);

            UsuarioRol usuarioRol = new UsuarioRol();
            UsuarioRol.UsuarioRolId id = new UsuarioRol.UsuarioRolId();
            id.setIdUsuario(guardado.getIdUsuario());
            id.setIdRol(rolDocente.getIdRol());
            usuarioRol.setId(id);
            usuarioRol.setUsuario(guardado);
            usuarioRol.setRol(rolDocente);
            usuarioRol.setActivo(true);
            usuarioRol.setAsignadoEn(LocalDateTime.now());

            repositoryUsuarioRol.save(usuarioRol);
            log.info("Docente de prueba creado y asignado con ROLE_DOCENTE.");
        }
    }

    private void seedVendedor() {
        List<UsuarioRol> vendedoresActivos = repositoryUsuarioRol.findByRol_NombreAndActivoTrue("ROLE_VENDEDOR")
                .stream()
                .filter(ur -> ur.getUsuario() != null && Boolean.TRUE.equals(ur.getUsuario().getActivo()))
                .toList();

        if (!vendedoresActivos.isEmpty()) {
            log.debug("Ya existen {} vendedor(es) activo(s) en la base de datos.", vendedoresActivos.size());
            return;
        }

        Rol rolVendedor = ensureRol("ROLE_VENDEDOR", "Rol para vendedores y atención de tienda en línea");
        String correoVendedor = "vendedor@sonorasync.com";

        Usuario vendedor = repositoryUsuario.findByCorreo(correoVendedor).orElseGet(() -> {
            log.info("Sembrando vendedor por defecto para ventas web: {}", correoVendedor);
            Usuario nuevo = new Usuario();
            nuevo.setNombre("Tienda");
            nuevo.setApellidos("SonoraSync Web");
            nuevo.setCorreo(correoVendedor);
            nuevo.setTelefono("5512345678");
            nuevo.setDireccion("Av. Insurgentes Sur 1200, Col. del Valle, CDMX");
            nuevo.setContrasenaHash(passwordEncoder.encode("Vendedor123*"));
            nuevo.setActivo(true);
            nuevo.setIntentosFallidos(0);
            nuevo.setCreadoEn(LocalDateTime.now());
            nuevo.setActualizadoEn(LocalDateTime.now());
            return repositoryUsuario.save(nuevo);
        });

        UsuarioRol.UsuarioRolId id = new UsuarioRol.UsuarioRolId();
        id.setIdUsuario(vendedor.getIdUsuario());
        id.setIdRol(rolVendedor.getIdRol());

        if (repositoryUsuarioRol.findById(id).isEmpty()) {
            UsuarioRol usuarioRol = new UsuarioRol();
            usuarioRol.setId(id);
            usuarioRol.setUsuario(vendedor);
            usuarioRol.setRol(rolVendedor);
            usuarioRol.setActivo(true);
            usuarioRol.setAsignadoEn(LocalDateTime.now());
            repositoryUsuarioRol.save(usuarioRol);
        }

        log.info("Vendedor activo asegurado con ID {}.", vendedor.getIdUsuario());
    }

    private void seedMetodosPago() {
        ensureMetodoPago("Efectivo", "Pago en efectivo en sucursal o contra entrega");
        ensureMetodoPago("Tarjeta de Crédito", "Pago seguro con tarjeta de crédito Visa, Mastercard o AMEX");
        ensureMetodoPago("Tarjeta de Débito", "Pago inmediato con tarjeta de débito bancaria");
        ensureMetodoPago("Transferencia", "Transferencia electrónica interbancaria SPEI sin comisión");
    }

    private void ensureMetodoPago(String nombre, String descripcion) {
        if (repositoryMetodoPago.findByNombreIgnoreCase(nombre).isEmpty()) {
            MetodoPago metodo = new MetodoPago();
            metodo.setNombre(nombre);
            metodo.setDescripcion(descripcion);
            metodo.setActivo(true);
            repositoryMetodoPago.save(metodo);
            log.info("Método de pago sembrado: {}", nombre);
        }
    }

    private void seedClasesMusicales() {
        if (repositoryClaseMusical.count() == 0) {
            log.info("Sembrando clases/talleres musicales de ejemplo...");

            ClaseMusical clase1 = new ClaseMusical();
            clase1.setNombre("Taller de Guitarra Acústica y Eléctrica");
            clase1.setDescripcion("Aprende técnica, acordes, armonía y repertorio clásico y contemporáneo desde principiante hasta avanzado.");
            clase1.setHorario("Lunes y Miércoles 16:00 - 18:00");
            clase1.setCapacidadMaxima(15);
            clase1.setCosto(1200.00);

            ClaseMusical clase2 = new ClaseMusical();
            clase2.setNombre("Taller de Piano y Teclado Contemporáneo");
            clase2.setDescripcion("Dominio de lectura musical, solfeo, técnica clásica, jazz y producción musical con teclado.");
            clase2.setHorario("Martes y Jueves 17:00 - 19:00");
            clase2.setCapacidadMaxima(10);
            clase2.setCosto(1500.00);

            ClaseMusical clase3 = new ClaseMusical();
            clase3.setNombre("Taller Integral de Canto y Técnica Vocal");
            clase3.setDescripcion("Respiración diafragmática, entonación, proyección vocal, salud vocal y desenvolvimiento escénico.");
            clase3.setHorario("Viernes 16:00 - 19:00");
            clase3.setCapacidadMaxima(20);
            clase3.setCosto(1300.00);

            ClaseMusical clase4 = new ClaseMusical();
            clase4.setNombre("Taller de Batería y Percusión Latina");
            clase4.setDescripcion("Independencia de extremidades, polirritmia, groove, afinación de batería y ritmos afrocaribeños y rock.");
            clase4.setHorario("Sábados 10:00 - 13:00");
            clase4.setCapacidadMaxima(8);
            clase4.setCosto(1400.00);

            ClaseMusical clase5 = new ClaseMusical();
            clase5.setNombre("Taller de Ukelele y Ensamble Acústico");
            clase5.setDescripcion("Rasgueos tradicionales, melodías populares y ensamble grupal ideal para iniciación musical.");
            clase5.setHorario("Lunes y Miércoles 18:00 - 19:30");
            clase5.setCapacidadMaxima(12);
            clase5.setCosto(950.00);

            repositoryClaseMusical.saveAll(List.of(clase1, clase2, clase3, clase4, clase5));
            log.info("5 clases musicales sembradas exitosamente.");
        }
    }

    private void seedProductos() {
        if (repositoryProducto.count() == 0) {
            log.info("Sembrando categorías, marcas e instrumentos musicales...");

            // Categorías requeridas
            Categoria catCuerdas = new Categoria();
            catCuerdas.setNombre("Instrumentos de Cuerda");
            catCuerdas.setTipo("INSTRUMENTO");
            catCuerdas.setDescripcion("Guitarras eléctricas, acústicas, bajos y violines");

            Categoria catTeclados = new Categoria();
            catTeclados.setNombre("Teclados y Pianos");
            catTeclados.setTipo("INSTRUMENTO");
            catTeclados.setDescripcion("Pianos digitales, teclados y sintetizadores");

            Categoria catPercusion = new Categoria();
            catPercusion.setNombre("Percusión y Baterías");
            catPercusion.setTipo("INSTRUMENTO");
            catPercusion.setDescripcion("Baterías electrónicas, acústicas y percusión menor");

            Categoria catAudio = new Categoria();
            catAudio.setNombre("Audio y Amplificación");
            catAudio.setTipo("ACCESORIO");
            catAudio.setDescripcion("Amplificadores, monitores e interfaces");

            List<Categoria> categorias = repositoryCategoria.saveAll(List.of(catCuerdas, catTeclados, catPercusion, catAudio));
            Categoria cCuerdas = categorias.get(0);
            Categoria cTeclados = categorias.get(1);
            Categoria cPercusion = categorias.get(2);
            Categoria cAudio = categorias.get(3);

            // Marcas requeridas
            Marca marcaFender = new Marca();
            marcaFender.setNombre("Fender");
            marcaFender.setDescripcion("Líder mundial en fabricación de instrumentos musicales");
            marcaFender.setActiva(true);

            Marca marcaYamaha = new Marca();
            marcaYamaha.setNombre("Yamaha");
            marcaYamaha.setDescripcion("Instrumentos musicales reconocidos por su precisión y calidad acústica");
            marcaYamaha.setActiva(true);

            Marca marcaRoland = new Marca();
            marcaRoland.setNombre("Roland");
            marcaRoland.setDescripcion("Pionero en instrumentos electrónicos y sintetizadores");
            marcaRoland.setActiva(true);

            List<Marca> marcas = repositoryMarca.saveAll(List.of(marcaFender, marcaYamaha, marcaRoland));
            Marca mFender = marcas.get(0);
            Marca mYamaha = marcas.get(1);
            Marca mRoland = marcas.get(2);

            // 4+ Instrumentos / Productos
            Producto prod1 = new Producto();
            prod1.setSku("PROD-GTR-001");
            prod1.setNombre("Guitarra Eléctrica Fender Player Stratocaster");
            prod1.setDescripcion("Cuerpo de aliso, mástil de arce en C moderna, diapasón de pau ferro con 22 trastes y pastillas Player Series.");
            prod1.setModelo("Player Stratocaster SSS");
            prod1.setNumeroSerie("MX23019842");
            prod1.setPrecioVenta(new BigDecimal("16499.00"));
            prod1.setStock(12);
            prod1.setStockMinimo(2);
            prod1.setCategoria(cCuerdas);
            prod1.setMarca(mFender);
            prod1.setActivo(true);

            Producto prod2 = new Producto();
            prod2.setSku("PROD-TEC-002");
            prod2.setNombre("Piano Digital Yamaha P-125B 88 Teclas Contrapesadas");
            prod2.setDescripcion("Teclado GHS contrapesado de 88 notas, motor de sonido Pure CF, polifonía de 192 notas y conectividad USB-MIDI.");
            prod2.setModelo("P-125B");
            prod2.setNumeroSerie("YMH7849102");
            prod2.setPrecioVenta(new BigDecimal("14890.00"));
            prod2.setStock(8);
            prod2.setStockMinimo(1);
            prod2.setCategoria(cTeclados);
            prod2.setMarca(mYamaha);
            prod2.setActivo(true);

            Producto prod3 = new Producto();
            prod3.setSku("PROD-BAT-003");
            prod3.setNombre("Batería Electrónica Roland V-Drums TD-07KV");
            prod3.setDescripcion("Pads de malla de doble capa con respuesta natural acústica, módulo TD-07 con 25 kits presets y Bluetooth integrado.");
            prod3.setModelo("TD-07KV");
            prod3.setNumeroSerie("ROL5629183");
            prod3.setPrecioVenta(new BigDecimal("24500.00"));
            prod3.setStock(5);
            prod3.setStockMinimo(1);
            prod3.setCategoria(cPercusion);
            prod3.setMarca(mRoland);
            prod3.setActivo(true);

            Producto prod4 = new Producto();
            prod4.setSku("PROD-GTR-004");
            prod4.setNombre("Guitarra Acústica Yamaha FG800 Folk Tradicional");
            prod4.setDescripcion("Tapa de abeto macizo, aros y fondo de nato/okume, refuerzo ondulado para sonido cálido y excelente proyección.");
            prod4.setModelo("FG800M");
            prod4.setNumeroSerie("YFG4401928");
            prod4.setPrecioVenta(new BigDecimal("5699.00"));
            prod4.setStock(15);
            prod4.setStockMinimo(3);
            prod4.setCategoria(cCuerdas);
            prod4.setMarca(mYamaha);
            prod4.setActivo(true);

            Producto prod5 = new Producto();
            prod5.setSku("PROD-AMP-005");
            prod5.setNombre("Amplificador Fender Champion 40");
            prod5.setDescripcion("Amplificador combo de 40W para guitarra con altavoz de 12 pulgadas, modelado de amplificadores y efectos incorporados.");
            prod5.setModelo("Champion 40");
            prod5.setNumeroSerie("FND389201");
            prod5.setPrecioVenta(new BigDecimal("5299.00"));
            prod5.setStock(10);
            prod5.setStockMinimo(2);
            prod5.setCategoria(cAudio);
            prod5.setMarca(mFender);
            prod5.setActivo(true);

            repositoryProducto.saveAll(List.of(prod1, prod2, prod3, prod4, prod5));
            log.info("5 productos/instrumentos sembrados exitosamente.");
        }
    }
}
