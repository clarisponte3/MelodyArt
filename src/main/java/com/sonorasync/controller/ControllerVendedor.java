package com.sonorasync.controller;

import com.sonorasync.dto.response.UsuarioResponseDTO;
import com.sonorasync.service.ServiceUsuario;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Controlador público de consulta de vendedores activos para asignación de ventas.
 */
@RestController
@RequestMapping("/api/vendedores")
@RequiredArgsConstructor
public class ControllerVendedor {

    private final ServiceUsuario serviceUsuario;

    @GetMapping
    public List<UsuarioResponseDTO> findAll() {
        return serviceUsuario.findVendedores();
    }
}
