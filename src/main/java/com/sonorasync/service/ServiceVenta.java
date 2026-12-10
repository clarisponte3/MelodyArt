package com.sonorasync.service;

import com.sonorasync.dto.request.VentaRequestDTO;
import com.sonorasync.dto.response.DetalleVentaResponseDTO;
import com.sonorasync.dto.response.VentaResponseDTO;
import com.sonorasync.exception.ResourceNotFoundException;
import com.sonorasync.model.*;
import com.sonorasync.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ServiceVenta {

    private final RepositoryVenta repository;
    private final RepositoryUsuario repositoryUsuario;
    private final RepositoryUsuarioRol repositoryUsuarioRol;
    private final ServiceUsuario serviceUsuario;
    private final RepositoryMetodoPago repositoryMetodoPago;
    private final ServiceMetodoPago serviceMetodoPago;
    private final RepositoryProducto repositoryProducto;
    private final RepositoryDetalleVenta repositoryDetalleVenta;
    private final ServiceProducto serviceProducto;
    private final RepositoryMovimientoInventario repositoryMovimientoInventario;

    @Transactional(readOnly = true)
    public Page<VentaResponseDTO> findAll(Pageable pageable) {
        return repository.findAll(pageable).map(this::toResponseDTO);
    }

    @Transactional(readOnly = true)
    public VentaResponseDTO findById(Long id) {
        return repository.findById(id).map(this::toResponseDTO).orElse(null);
    }

    @Transactional
    public VentaResponseDTO save(VentaRequestDTO dto) {
        if (dto == null) {
            throw new IllegalArgumentException("Los datos de la venta son obligatorios.");
        }

        // 1. Validar y obtener método de pago
        MetodoPago metodoPago = repositoryMetodoPago.findById(dto.getIdMetodoPago())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Método de pago no encontrado con ID: " + dto.getIdMetodoPago()));

        if (!Boolean.TRUE.equals(metodoPago.getActivo())) {
            throw new IllegalStateException("El método de pago '" + metodoPago.getNombre() + "' no está activo.");
        }

        // 2. Resolver vendedor obligatorio (seleccionado, autenticado con rol vendedor, o vendedor activo por defecto)
        Usuario vendedor = resolveVendedor(dto.getIdUsuarioVendedor());

        // 3. Resolver cliente (si viene en payload o desde el usuario autenticado)
        Usuario cliente = resolveCliente(dto.getIdUsuarioCliente());

        // 4. Construir entidad Venta
        Venta venta = new Venta();
        String folio = (dto.getFolio() != null && !dto.getFolio().isBlank())
                ? dto.getFolio().trim()
                : "FOL-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        venta.setFolio(folio);
        venta.setFechaHora(dto.getFechaHora() != null ? dto.getFechaHora() : LocalDateTime.now());
        venta.setVendedor(vendedor);
        venta.setCliente(cliente);
        venta.setMetodoPago(metodoPago);
        venta.setTasaIva(dto.getTasaIva() != null ? dto.getTasaIva() : new BigDecimal("16.00"));
        venta.setEstado((dto.getEstado() != null && !dto.getEstado().isBlank()) ? dto.getEstado() : "COMPLETADA");

        Venta ventaGuardada = repository.save(venta);

        // 5. Procesar productos, validar y descontar stock, guardar detalles y movimientos
        List<DetalleVenta> detallesGuardados = new ArrayList<>();
        if (dto.getProductos() != null && !dto.getProductos().isEmpty()) {
            for (VentaRequestDTO.ItemVentaDTO item : dto.getProductos()) {
                if (item.getIdProducto() == null) {
                    throw new IllegalArgumentException("Cada producto de la venta debe incluir idProducto.");
                }
                if (item.getCantidad() == null || item.getCantidad() <= 0) {
                    throw new IllegalArgumentException("La cantidad de cada producto debe ser mayor a cero.");
                }

                Producto producto = repositoryProducto.findById(item.getIdProducto())
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Producto no encontrado con ID: " + item.getIdProducto()));

                if (!Boolean.TRUE.equals(producto.getActivo())) {
                    throw new IllegalStateException("El producto '" + producto.getNombre() + "' no está disponible.");
                }

                int stockActual = producto.getStock() != null ? producto.getStock() : 0;
                if (stockActual < item.getCantidad()) {
                    throw new IllegalStateException(
                            "Stock insuficiente para '" + producto.getNombre()
                                    + "'. Disponible: " + stockActual + ", solicitado: " + item.getCantidad());
                }

                // Descontar inventario
                producto.setStock(stockActual - item.getCantidad());
                repositoryProducto.save(producto);

                // Precio unitario: usar el precio oficial vigente del producto en BD
                BigDecimal precioUnitario = producto.getPrecioVenta() != null
                        ? producto.getPrecioVenta()
                        : (item.getPrecioUnitario() != null ? item.getPrecioUnitario() : BigDecimal.ZERO);

                DetalleVenta detalle = new DetalleVenta();
                detalle.setVenta(ventaGuardada);
                detalle.setProducto(producto);
                detalle.setCantidad(item.getCantidad());
                detalle.setPrecioUnitario(precioUnitario);
                detallesGuardados.add(repositoryDetalleVenta.save(detalle));

                // Registrar movimiento de salida en Kardex
                MovimientoInventario movimiento = new MovimientoInventario();
                movimiento.setProducto(producto);
                movimiento.setUsuario(vendedor);
                movimiento.setFechaHora(ventaGuardada.getFechaHora());
                movimiento.setTipoMovimiento("SALIDA");
                movimiento.setCantidad(item.getCantidad());
                movimiento.setMotivo("Venta registrada (" + metodoPago.getNombre() + ")");
                movimiento.setReferencia(ventaGuardada.getFolio());
                repositoryMovimientoInventario.save(movimiento);
            }
        }

        return buildResponseDTO(ventaGuardada, detallesGuardados);
    }

    @Transactional
    public VentaResponseDTO update(Long id, VentaRequestDTO dto) {
        return repository.findById(id).map(entity -> {
            if (dto.getFolio() != null && !dto.getFolio().isBlank()) entity.setFolio(dto.getFolio());
            if (dto.getFechaHora() != null) entity.setFechaHora(dto.getFechaHora());
            if (dto.getIdUsuarioVendedor() != null) {
                entity.setVendedor(resolveVendedor(dto.getIdUsuarioVendedor()));
            }
            if (dto.getIdUsuarioCliente() != null) {
                repositoryUsuario.findById(dto.getIdUsuarioCliente()).ifPresent(entity::setCliente);
            }
            if (dto.getIdMetodoPago() != null) {
                MetodoPago metodoPago = repositoryMetodoPago.findById(dto.getIdMetodoPago())
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Método de pago no encontrado con ID: " + dto.getIdMetodoPago()));
                entity.setMetodoPago(metodoPago);
            }
            if (dto.getTasaIva() != null) entity.setTasaIva(dto.getTasaIva());
            if (dto.getEstado() != null) entity.setEstado(dto.getEstado());
            return toResponseDTO(repository.save(entity));
        }).orElse(null);
    }

    @Transactional
    public void delete(Long id) {
        repository.deleteById(id);
    }

    private Usuario resolveVendedor(Long idUsuarioVendedor) {
        if (idUsuarioVendedor != null) {
            Usuario vendedor = repositoryUsuario.findById(idUsuarioVendedor)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Vendedor no encontrado con ID: " + idUsuarioVendedor));
            if (!Boolean.TRUE.equals(vendedor.getActivo())) {
                throw new IllegalStateException("El vendedor seleccionado no se encuentra activo.");
            }
            return vendedor;
        }

        // Si el usuario autenticado posee rol ROLE_VENDEDOR, asignarlo automáticamente
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !(auth instanceof AnonymousAuthenticationToken)) {
            boolean esVendedorAutenticado = auth.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_VENDEDOR".equalsIgnoreCase(a.getAuthority()));
            if (esVendedorAutenticado) {
                Usuario usuarioAuth = repositoryUsuario.findByCorreo(auth.getName()).orElse(null);
                if (usuarioAuth != null && Boolean.TRUE.equals(usuarioAuth.getActivo())) {
                    return usuarioAuth;
                }
            }
        }

        // Asignar vendedor activo por defecto con ROLE_VENDEDOR
        return repositoryUsuarioRol.findByRol_NombreAndActivoTrue("ROLE_VENDEDOR").stream()
                .map(UsuarioRol::getUsuario)
                .filter(u -> u != null && Boolean.TRUE.equals(u.getActivo()))
                .findFirst()
                .or(() -> repositoryUsuarioRol.findByRol_NombreAndActivoTrue("ROLE_ADMINISTRADOR").stream()
                        .map(UsuarioRol::getUsuario)
                        .filter(u -> u != null && Boolean.TRUE.equals(u.getActivo()))
                        .findFirst())
                .or(() -> repositoryUsuario.findAll().stream()
                        .filter(u -> Boolean.TRUE.equals(u.getActivo()))
                        .findFirst())
                .orElseThrow(() -> new IllegalStateException(
                        "No existe ningún vendedor activo disponible para procesar la venta."));
    }

    private Usuario resolveCliente(Long idUsuarioCliente) {
        if (idUsuarioCliente != null) {
            return repositoryUsuario.findById(idUsuarioCliente).orElse(null);
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !(auth instanceof AnonymousAuthenticationToken)) {
            return repositoryUsuario.findByCorreo(auth.getName()).orElse(null);
        }
        return null;
    }

    public VentaResponseDTO toResponseDTO(Venta entity) {
        if (entity == null) return null;
        List<DetalleVenta> detalles = repositoryDetalleVenta.findByVenta_IdVenta(entity.getIdVenta());
        return buildResponseDTO(entity, detalles);
    }

    private VentaResponseDTO buildResponseDTO(Venta entity, List<DetalleVenta> detalles) {
        VentaResponseDTO dto = new VentaResponseDTO();
        dto.setIdVenta(entity.getIdVenta());
        dto.setFolio(entity.getFolio());
        dto.setFechaHora(entity.getFechaHora());
        if (entity.getVendedor() != null) {
            dto.setVendedor(serviceUsuario.toResponseDTO(entity.getVendedor()));
        }
        if (entity.getCliente() != null) {
            dto.setCliente(serviceUsuario.toResponseDTO(entity.getCliente()));
        }
        if (entity.getMetodoPago() != null) {
            dto.setMetodoPago(serviceMetodoPago.toResponseDTO(entity.getMetodoPago()));
        }
        BigDecimal tasaIva = entity.getTasaIva() != null ? entity.getTasaIva() : new BigDecimal("16.00");
        dto.setTasaIva(tasaIva);
        dto.setEstado(entity.getEstado());

        BigDecimal totalBruto = BigDecimal.ZERO;
        List<DetalleVentaResponseDTO> detalleDTOs = new ArrayList<>();
        if (detalles != null) {
            for (DetalleVenta d : detalles) {
                DetalleVentaResponseDTO detDto = new DetalleVentaResponseDTO();
                detDto.setIdDetalleVenta(d.getIdDetalleVenta());
                detDto.setIdVenta(entity.getIdVenta());
                if (d.getProducto() != null) {
                    detDto.setProducto(serviceProducto.toResponseDTO(d.getProducto()));
                }
                detDto.setCantidad(d.getCantidad());
                detDto.setPrecioUnitario(d.getPrecioUnitario());
                detalleDTOs.add(detDto);

                if (d.getPrecioUnitario() != null && d.getCantidad() != null) {
                    totalBruto = totalBruto.add(
                            d.getPrecioUnitario().multiply(BigDecimal.valueOf(d.getCantidad())));
                }
            }
        }

        // Los precios de venta en SonoraSync ya incluyen el IVA trasladado (LFPC Art. 7 bis)
        BigDecimal divisor = BigDecimal.ONE.add(tasaIva.divide(new BigDecimal("100"), 6, RoundingMode.HALF_UP));
        BigDecimal subtotal = divisor.compareTo(BigDecimal.ZERO) > 0
                ? totalBruto.divide(divisor, 2, RoundingMode.HALF_UP)
                : totalBruto.setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = totalBruto.setScale(2, RoundingMode.HALF_UP);
        BigDecimal iva = total.subtract(subtotal).setScale(2, RoundingMode.HALF_UP);

        dto.setSubtotal(subtotal);
        dto.setIva(iva);
        dto.setTotal(total);
        dto.setDetalles(detalleDTOs);
        return dto;
    }

    public Venta toEntity(VentaRequestDTO dto) {
        if (dto == null) return null;
        Venta entity = new Venta();
        if (dto.getFolio() != null) entity.setFolio(dto.getFolio());
        if (dto.getFechaHora() != null) entity.setFechaHora(dto.getFechaHora());
        if (dto.getIdUsuarioVendedor() != null) {
            repositoryUsuario.findById(dto.getIdUsuarioVendedor()).ifPresent(entity::setVendedor);
        }
        if (dto.getIdUsuarioCliente() != null) {
            repositoryUsuario.findById(dto.getIdUsuarioCliente()).ifPresent(entity::setCliente);
        }
        if (dto.getIdMetodoPago() != null) {
            repositoryMetodoPago.findById(dto.getIdMetodoPago()).ifPresent(entity::setMetodoPago);
        }
        if (dto.getTasaIva() != null) entity.setTasaIva(dto.getTasaIva());
        if (dto.getEstado() != null) entity.setEstado(dto.getEstado());
        return entity;
    }
}
