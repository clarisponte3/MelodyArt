package com.sonorasync.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Controlador de diagnóstico de instancia para balanceo de carga (Nginx / Cloud).
 * Permite identificar qué réplica/nodo atendió la solicitud.
 */
@RestController
@RequestMapping("/api")
public class InstanceController {

    @GetMapping("/instance")
    public Map<String, String> instance() {
        String instance = System.getenv().getOrDefault("APP_INSTANCE", "INSTANCIA_1");
        return Map.of(
            "instance", instance,
            "message", "Solicitud atendida correctamente"
        );
    }
}
