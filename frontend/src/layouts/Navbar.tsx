import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import {
  Music,
  ShoppingBag,
  User,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Shield,
  ClipboardList,
  BookOpen,
  Award,
  Warehouse,
  GraduationCap,
  PlusCircle,
} from 'lucide-react';
import { NeonButton } from '../components/ui/NeonButton';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, role, logout } = useAuthStore();
  const { getItemCount, openDrawer } = useCartStore();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const cartCount = getItemCount();

  // ── Helpers de rol ──────────────────────────────────────────────────────────
  const isAdmin = role === 'ROLE_ADMIN' || role === 'ROLE_ADMINISTRADOR';
  const isDocente = role === 'ROLE_DOCENTE' || role === 'ROLE_MAESTRO' || isAdmin;
  // Alumno/Cliente: todo lo que NO sea docente puro ni admin
  const isAlumnoOrCliente = !isDocente;

  const roleLabel = isAdmin
    ? 'Administrador'
    : role === 'ROLE_DOCENTE' || role === 'ROLE_MAESTRO'
    ? 'Docente'
    : 'Alumno / Cliente';

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-white/10 backdrop-blur-md">
      <div className="w-full max-w-[1440px] mx-auto px-4 xl:px-6 h-20 flex items-center justify-between gap-3">

        {/* LOGO */}
        <Link to="/" className="flex items-center gap-3.5 group shrink-0 mr-2 xl:mr-4">
          <div className="w-11 h-11 rounded-xl border border-purple-500/40 bg-dark-950 flex items-center justify-center overflow-hidden p-0.5 shadow-[0_0_12px_rgba(168,85,247,0.3)] group-hover:border-neon-pink/60 group-hover:shadow-[0_0_16px_rgba(168,85,247,0.5)] transition-all duration-300">
            <img
              src="/images/logo-sonorasync.png"
              alt="Logotipo SonoraSync"
              width={44}
              height={44}
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-neon text-3xl neon-text-yellow leading-none tracking-wide">SonoraSync</span>
            <span className="text-[10px] tracking-widest uppercase text-gray-300 font-medium">MelodyArt Enterprise</span>
          </div>
        </Link>

        {/* NAVEGACIÓN DESKTOP */}
        <nav className="hidden lg:flex items-center gap-3 shrink-0 2xl:gap-6 text-xs xl:text-sm font-medium whitespace-nowrap" aria-label="Navegación principal">
          <Link to="/" className="text-gray-300 hover:text-neon-cyan transition-colors py-1">Inicio</Link>
          <Link to="/catalogo" className="text-gray-300 hover:text-neon-cyan transition-colors py-1">
            Catálogo de Instrumentos
          </Link>
          <Link to="/academia/talleres" className="text-gray-300 hover:text-neon-pink transition-colors py-1">
            Academia Musical
          </Link>
          <Link to="/terminos" className="text-gray-300 hover:text-neon-green transition-colors py-1 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-neon-green" />
            Términos y Condiciones
          </Link>
          <Link to="/contacto" className="text-gray-300 hover:text-neon-yellow transition-colors py-1">
            Contacto & Soporte
          </Link>
        </nav>

        {/* ACCIONES DERECHA */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">

          {/* CARRITO (solo para alumnos / clientes) */}
          {isAlumnoOrCliente && (
            <button
              onClick={openDrawer}
              aria-label={`Ver carrito de compras con ${cartCount} artículos`}
              className="relative p-2.5 rounded-xl border border-white/10 hover:border-neon-pink/40 bg-dark-900/60 hover:bg-dark-850 transition-all duration-300 group"
              title="Ver carrito de compras"
            >
              <ShoppingBag className="w-5 h-5 text-gray-300 group-hover:text-neon-pink transition-colors" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-neon-pink text-white font-bold text-[11px] w-5 h-5 rounded-full flex items-center justify-center shadow-neon-pink animate-pulse">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>
          )}

          {/* AVATAR + DROPDOWN */}
          {isAuthenticated && user ? (
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                aria-label="Menú de perfil y opciones de usuario"
                aria-expanded={isUserMenuOpen}
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-neon-cyan/30 bg-neon-cyan/5 hover:bg-neon-cyan/10 transition-all"
              >
                <div className="w-7 h-7 rounded-lg bg-neon-cyan/20 border border-neon-cyan/50 flex items-center justify-center text-neon-cyan text-xs font-bold">
                  {user.nombre.charAt(0).toUpperCase()}
                </div>
                <div className="text-left text-xs">
                  <div className="font-semibold text-white max-w-[120px] truncate">{user.nombre}</div>
                  <div className="text-[10px] text-neon-cyan uppercase tracking-wider">{roleLabel}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl glass-panel border border-neon-cyan/30 py-2 shadow-2xl z-50">
                  {/* CABECERA */}
                  <div className="px-4 py-2 border-b border-white/10 text-xs">
                    <p className="text-gray-400">Conectado como:</p>
                    <p className="font-medium text-white truncate">{user.correo}</p>
                    <p className="text-[10px] text-neon-cyan mt-0.5 uppercase font-semibold tracking-wider">{roleLabel}</p>
                  </div>

                  {/* SIEMPRE: Mi Perfil */}
                  <Link
                    to="/perfil"
                    onClick={() => setIsUserMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-gray-300 hover:text-neon-cyan hover:bg-white/5 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    Mi Perfil & Derechos ARCO
                  </Link>

                  {/* ── ALUMNO / CLIENTE ── */}
                  {isAlumnoOrCliente && (
                    <div className="pt-1 border-t border-white/10">
                      <span className="px-4 py-1 text-[10px] uppercase tracking-wider text-neon-cyan font-semibold block">
                        Mi Cuenta
                      </span>
                      <Link
                        to="/mis-compras"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-1.5 text-xs text-gray-300 hover:text-neon-pink hover:bg-white/5 transition-colors"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 text-neon-pink" />
                        Mis Compras & Facturas
                      </Link>
                      <Link
                        to="/mis-clases"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-1.5 text-xs text-gray-300 hover:text-neon-yellow hover:bg-white/5 transition-colors"
                      >
                        <Music className="w-3.5 h-3.5 text-neon-yellow" />
                        Mis Clases & Asistencias
                      </Link>
                      <Link
                        to="/academia/inscripcion"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-1.5 text-xs text-gray-300 hover:text-neon-green hover:bg-white/5 transition-colors"
                      >
                        <PlusCircle className="w-3.5 h-3.5 text-neon-green" />
                        Inscribirme a un Taller
                      </Link>
                    </div>
                  )}

                  {/* ── DOCENTE (sin admin) ── */}
                  {isDocente && !isAdmin && (
                    <div className="pt-1 border-t border-white/10">
                      <span className="px-4 py-1 text-[10px] uppercase tracking-wider text-neon-yellow font-semibold block">
                        Portal Docente
                      </span>
                      <Link
                        to="/docente/pase-lista"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-1.5 text-xs text-gray-300 hover:text-neon-yellow hover:bg-white/5 transition-colors"
                      >
                        <ClipboardList className="w-3.5 h-3.5 text-neon-yellow" />
                        Pase de Lista
                      </Link>
                      <Link
                        to="/docente/bitacora"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-1.5 text-xs text-gray-300 hover:text-neon-cyan hover:bg-white/5 transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-neon-cyan" />
                        Bitácora Pedagógica
                      </Link>
                      <Link
                        to="/docente/evaluaciones"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-1.5 text-xs text-gray-300 hover:text-neon-pink hover:bg-white/5 transition-colors"
                      >
                        <Award className="w-3.5 h-3.5 text-neon-pink" />
                        Evaluaciones
                      </Link>
                    </div>
                  )}

                  {/* ── ADMINISTRADOR ── */}
                  {isAdmin && (
                    <div className="pt-1 border-t border-white/10">
                      <span className="px-4 py-1 text-[10px] uppercase tracking-wider text-neon-green font-semibold block">
                        Administración
                      </span>
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-1.5 text-xs text-neon-green hover:bg-white/5 transition-colors"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        Dashboard General
                      </Link>
                      <Link
                        to="/admin/inventario"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-1.5 text-xs text-gray-300 hover:text-neon-cyan hover:bg-white/5 transition-colors"
                      >
                        <Warehouse className="w-3.5 h-3.5 text-neon-cyan" />
                        Inventario & Kardex
                      </Link>
                      <Link
                        to="/admin/pase-lista"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-1.5 text-xs text-gray-300 hover:text-neon-yellow hover:bg-white/5 transition-colors"
                      >
                        <ClipboardList className="w-3.5 h-3.5 text-neon-yellow" />
                        Pase de Lista Admin
                      </Link>
                      <Link
                        to="/admin/aulas"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-1.5 text-xs text-gray-300 hover:text-neon-pink hover:bg-white/5 transition-colors"
                      >
                        <GraduationCap className="w-3.5 h-3.5 text-neon-pink" />
                        Aulas & Talleres
                      </Link>
                      <Link
                        to="/admin/estados-cuenta"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-1.5 text-xs text-gray-300 hover:text-neon-orange hover:bg-white/5 transition-colors"
                      >
                        <Shield className="w-3.5 h-3.5 text-neon-orange" />
                        Estados de Cuenta
                      </Link>
                      <Link
                        to="/admin/logs"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-1.5 text-xs text-gray-300 hover:text-orange-400 hover:bg-white/5 transition-colors"
                      >
                        <Shield className="w-3.5 h-3.5 text-orange-400" />
                        Logs de Auditoría
                      </Link>
                    </div>
                  )}

                  {/* CERRAR SESIÓN */}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-400 hover:bg-red-500/10 transition-colors border-t border-white/10 mt-1"
                  >
                    <LogOut className="w-4 h-4" />
                    Cerrar Sesión
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login">
                <NeonButton variant="cyan" className="py-2 px-4 text-xs">Iniciar Sesión</NeonButton>
              </Link>
              <Link to="/registro">
                <NeonButton variant="green" className="py-2 px-4 text-xs">Crear Cuenta</NeonButton>
              </Link>
            </div>
          )}
        </div>

        {/* BOTÓN HAMBURGUESA MÓVIL */}
        <div className="lg:hidden flex items-center gap-3">
          <button
            onClick={openDrawer}
            aria-label={`Ver carrito de compras con ${cartCount} artículos`}
            className="relative p-2 text-gray-300 hover:text-neon-pink"
          >
            <ShoppingBag className="w-6 h-6" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-neon-pink text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "Cerrar menú principal" : "Abrir menú principal"}
            aria-expanded={isMobileMenuOpen}
            className="p-2 text-gray-300 hover:text-white"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* MENÚ MÓVIL */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 glass-panel px-6 py-6 flex flex-col gap-4">
          <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="text-gray-200 hover:text-neon-cyan py-1">Inicio</Link>
          <Link to="/catalogo" onClick={() => setIsMobileMenuOpen(false)} className="text-gray-200 hover:text-neon-cyan py-1">Catálogo de Instrumentos</Link>
          <Link to="/academia/talleres" onClick={() => setIsMobileMenuOpen(false)} className="text-gray-200 hover:text-neon-pink py-1">Academia Musical</Link>
          <Link to="/terminos" onClick={() => setIsMobileMenuOpen(false)} className="text-gray-200 hover:text-neon-green py-1">Términos y Condiciones</Link>
          <Link to="/contacto" onClick={() => setIsMobileMenuOpen(false)} className="text-gray-200 hover:text-neon-yellow py-1">Contacto & Soporte</Link>

          <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
            {isAuthenticated ? (
              <>
                <Link to="/perfil" onClick={() => setIsMobileMenuOpen(false)} className="text-neon-cyan text-sm">Mi Perfil ({user?.nombre})</Link>
                {isAlumnoOrCliente && (
                  <>
                    <Link to="/mis-compras" onClick={() => setIsMobileMenuOpen(false)} className="text-neon-pink text-sm">Mis Compras</Link>
                    <Link to="/mis-clases" onClick={() => setIsMobileMenuOpen(false)} className="text-neon-yellow text-sm">Mis Clases</Link>
                    <Link to="/academia/inscripcion" onClick={() => setIsMobileMenuOpen(false)} className="text-neon-green text-sm">Inscribirme a un Taller</Link>
                  </>
                )}
                {isDocente && !isAdmin && (
                  <>
                    <Link to="/docente/pase-lista" onClick={() => setIsMobileMenuOpen(false)} className="text-neon-yellow text-sm">Pase de Lista</Link>
                    <Link to="/docente/bitacora" onClick={() => setIsMobileMenuOpen(false)} className="text-neon-cyan text-sm">Bitácora Pedagógica</Link>
                    <Link to="/docente/evaluaciones" onClick={() => setIsMobileMenuOpen(false)} className="text-neon-pink text-sm">Evaluaciones</Link>
                  </>
                )}
                {isAdmin && (
                  <Link to="/admin/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="text-neon-green text-sm">Dashboard Admin</Link>
                )}
                <button onClick={handleLogout} className="text-red-400 text-left text-sm">Cerrar Sesión</button>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                  <NeonButton variant="cyan" className="w-full">Iniciar Sesión</NeonButton>
                </Link>
                <Link to="/registro" onClick={() => setIsMobileMenuOpen(false)}>
                  <NeonButton variant="green" className="w-full">Crear Cuenta</NeonButton>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

