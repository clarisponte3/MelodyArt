package com.sonorasync.repository;

import com.sonorasync.model.MetodoPago;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RepositoryMetodoPago extends JpaRepository<MetodoPago, Long> {
    Optional<MetodoPago> findByNombreIgnoreCase(String nombre);
    List<MetodoPago> findByActivoTrueOrderByIdMetodoPagoAsc();
}
