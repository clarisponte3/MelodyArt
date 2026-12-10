package com.sonorasync.repository;

import com.sonorasync.model.Usuario;
import com.sonorasync.model.UsuarioRol;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RepositoryUsuarioRol extends JpaRepository<UsuarioRol, UsuarioRol.UsuarioRolId> {
    List<UsuarioRol> findByUsuario(Usuario usuario);
    List<UsuarioRol> findByUsuario_IdUsuario(Long idUsuario);
    List<UsuarioRol> findByRol_NombreAndActivoTrue(String nombre);
}
