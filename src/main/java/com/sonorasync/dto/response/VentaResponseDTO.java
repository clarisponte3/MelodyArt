package com.sonorasync.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VentaResponseDTO {
    private Long idVenta;
    private String folio;
    private LocalDateTime fechaHora;
    private UsuarioResponseDTO vendedor;
    private UsuarioResponseDTO cliente;
    private MetodoPagoResponseDTO metodoPago;
    private BigDecimal tasaIva;
    private String estado;
    private BigDecimal subtotal;
    private BigDecimal iva;
    private BigDecimal total;
    private List<DetalleVentaResponseDTO> detalles;
}
