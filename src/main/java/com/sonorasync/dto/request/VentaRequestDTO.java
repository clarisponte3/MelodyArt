package com.sonorasync.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VentaRequestDTO {

    @Size(max = 50, message = "El folio no puede exceder 50 caracteres")
    private String folio;

    private LocalDateTime fechaHora;

    @JsonAlias({"id_vendedor", "id_usuario_vendedor", "vendedorId"})
    private Long idUsuarioVendedor;

    @JsonAlias({"id_cliente", "id_usuario_cliente", "clienteId"})
    private Long idUsuarioCliente;

    @NotNull(message = "El ID del método de pago es obligatorio")
    @JsonAlias({"id_metodo_pago", "metodoPagoId"})
    private Long idMetodoPago;

    @PositiveOrZero(message = "La tasa de IVA no puede ser negativa")
    private BigDecimal tasaIva;

    @Size(max = 20, message = "El estado no puede exceder 20 caracteres")
    private String estado;

    @Valid
    @JsonAlias({"items", "detalles"})
    private List<ItemVentaDTO> productos;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItemVentaDTO {
        @NotNull(message = "El ID del producto es obligatorio")
        @JsonAlias({"id_producto", "productoId"})
        private Long idProducto;

        @NotNull(message = "La cantidad es obligatoria")
        @Positive(message = "La cantidad debe ser mayor a cero")
        private Integer cantidad;

        @PositiveOrZero(message = "El precio unitario no puede ser negativo")
        @JsonAlias({"precio_unitario", "precio"})
        private BigDecimal precioUnitario;
    }

    public Long getIdVendedor() { return idUsuarioVendedor; }
    public void setIdVendedor(Long id) { this.idUsuarioVendedor = id; }
    public Long getIdCliente() { return idUsuarioCliente; }
    public void setIdCliente(Long id) { this.idUsuarioCliente = id; }
    public Long getMetodoPagoId() { return idMetodoPago; }
    public void setMetodoPagoId(Long id) { this.idMetodoPago = id; }
}
