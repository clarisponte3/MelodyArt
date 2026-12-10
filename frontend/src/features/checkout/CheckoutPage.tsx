import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { VentasService } from '../../api/ventas.service';
import { ProductosService } from '../../api/productos.service';
import { MetodoPagoResponseDTO, UsuarioResponseDTO, VentaRequestDTO } from '../../types';
import { showToast } from '../../store/notificationStore';
import { NeonButton } from '../../components/ui/NeonButton';
import { GlassCard } from '../../components/ui/GlassCard';
import {
  CreditCard,
  Banknote,
  Building2,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  User,
  FileCheck,
  Lock,
  UserCheck,
  RefreshCw,
} from 'lucide-react';

export const CheckoutPage: React.FC = () => {
  const { user } = useAuthStore();
  const { items, getSubtotal, getIva, getTotal, clearCart } = useCartStore();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Paso 1: Datos de Entrega y Mayoría de Edad
  const [shippingData, setShippingData] = useState({
    nombreCompleto: user?.nombre || '',
    correo: user?.correo || '',
    telefono: '',
    direccion: '',
    codigoPostal: '',
    ciudad: 'Ciudad de México',
    estado: 'CDMX',
    esMayorEdad: false,
  });

  // Paso 2: Método de Pago y Vendedor Asignado
  const [metodosPago, setMetodosPago] = useState<MetodoPagoResponseDTO[]>([]);
  const [loadingMetodos, setLoadingMetodos] = useState<boolean>(true);
  const [metodosError, setMetodosError] = useState<string | null>(null);
  const [selectedMetodoId, setSelectedMetodoId] = useState<number | null>(null);
  const [vendedores, setVendedores] = useState<UsuarioResponseDTO[]>([]);
  const [selectedVendedorId, setSelectedVendedorId] = useState<number | null>(null);

  // Paso 3: Aceptación Legal PROFECO y Procesamiento
  const [acceptProfeco, setAcceptProfeco] = useState(false);
  const [loading, setLoading] = useState(false);

  const subtotal = getSubtotal();
  const iva = getIva();
  const total = getTotal();

  // Redirigir si el carrito está vacío
  useEffect(() => {
    if (items.length === 0) {
      navigate('/carrito');
    }
  }, [items, navigate]);

  // Carga de Métodos de Pago y Vendedores activos desde Backend
  const fetchCheckoutCatalogs = async () => {
    setLoadingMetodos(true);
    setMetodosError(null);
    try {
      const [metodosRes, vendedoresRes] = await Promise.allSettled([
        VentasService.getMetodosPago(),
        VentasService.getVendedores(),
      ]);

      if (metodosRes.status === 'fulfilled' && Array.isArray(metodosRes.value) && metodosRes.value.length > 0) {
        const activos = metodosRes.value.filter((m) => m.activo !== false);
        const lista = activos.length > 0 ? activos : metodosRes.value;
        setMetodosPago(lista);
        setSelectedMetodoId((prev) =>
          prev && lista.some((m) => m.idMetodoPago === prev) ? prev : lista[0].idMetodoPago
        );
      } else {
        setMetodosError('No se pudieron cargar los métodos de pago desde el servidor.');
        setMetodosPago([]);
      }

      if (vendedoresRes.status === 'fulfilled' && Array.isArray(vendedoresRes.value) && vendedoresRes.value.length > 0) {
        setVendedores(vendedoresRes.value);
        const matchUser = vendedoresRes.value.find((v) => v.idUsuario === user?.userId);
        setSelectedVendedorId(matchUser ? matchUser.idUsuario : vendedoresRes.value[0].idUsuario);
      }
    } catch {
      setMetodosError('Error al conectar con el servicio de pagos.');
    } finally {
      setLoadingMetodos(false);
    }
  };

  useEffect(() => {
    fetchCheckoutCatalogs();
  }, [user?.userId]);

  const handleNextStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingData.esMayorEdad) {
      showToast('warning', 'Debes confirmar la mayoría de edad (18+ años) conforme a la LFPC.', 'Validación Requerida');
      return;
    }
    setCurrentStep(2);
  };

  const handleNextStep2 = () => {
    if (!selectedMetodoId) {
      showToast('warning', 'Selecciona un método de pago para continuar.', 'Selección Requerida');
      return;
    }
    setCurrentStep(3);
  };

  const handleConfirmOrder = async () => {
    if (!acceptProfeco) {
      showToast('warning', 'Debes aceptar las políticas comerciales de la PROFECO para finalizar.', 'Términos Requeridos');
      return;
    }

    if (!selectedMetodoId) {
      showToast('warning', 'Debes seleccionar un método de pago válido.', 'Método de Pago Requerido');
      setCurrentStep(2);
      return;
    }

    setLoading(true);
    const folio = `FOL-${Date.now().toString().slice(-6)}-MX`;

    try {
      // 1. Registrar la Venta de forma atómica con vendedor, método de pago y productos
      const ventaPayload: VentaRequestDTO = {
        folio,
        id_vendedor: selectedVendedorId ?? undefined,
        idUsuarioVendedor: selectedVendedorId ?? undefined,
        idUsuarioCliente: user?.userId,
        id_metodo_pago: selectedMetodoId,
        idMetodoPago: selectedMetodoId,
        metodoPagoId: selectedMetodoId,
        tasaIva: 16.0,
        estado: 'COMPLETADA',
        productos: items.map((item) => ({
          id_producto: item.producto.idProducto,
          idProducto: item.producto.idProducto,
          cantidad: item.cantidad,
          precioUnitario: Number(item.producto.precioVenta),
        })),
      };

      const ventaGuardada = await VentasService.createVenta(ventaPayload);

      // 2. Refrescar inventario desde el backend para reflejar el descuento de stock
      try {
        await ProductosService.getProductos({ page: 0, size: 50 });
        window.dispatchEvent(new CustomEvent('sonorasync:inventory-updated'));
      } catch {
        // El refresco silencioso de catálogo no bloquea la confirmación de venta
      }

      const folioFinal = ventaGuardada.folio || folio;
      const totalFinal = ventaGuardada.total ?? total;
      const metodoNombre =
        ventaGuardada.metodoPago?.nombre ||
        metodosPago.find((m) => m.idMetodoPago === selectedMetodoId)?.nombre ||
        '';
      const vendedorNombre = ventaGuardada.vendedor
        ? `${ventaGuardada.vendedor.nombre} ${ventaGuardada.vendedor.apellidos}`.trim()
        : '';

      // 3. Limpiar carrito y redirigir a comprobante de éxito
      clearCart();
      showToast('success', `¡Pedido #${folioFinal} confirmado con éxito!`, 'Compra Procesada');
      navigate(
        `/checkout/exito?folio=${encodeURIComponent(folioFinal)}&total=${totalFinal}&metodo=${encodeURIComponent(
          metodoNombre
        )}&vendedor=${encodeURIComponent(vendedorNombre)}`
      );
    } catch (err: any) {
      showToast(
        'error',
        err?.message || 'Hubo un inconveniente al procesar tu orden en el backend. Intenta de nuevo.',
        'Error al Registrar Venta'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-6 py-12 max-w-5xl">
      {/* STEPPER DE 3 PASOS */}
      <div className="flex items-center justify-between max-w-2xl mx-auto mb-12">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs border ${
              currentStep >= 1
                ? 'border-neon-cyan bg-neon-cyan/20 text-neon-cyan shadow-neon-cyan'
                : 'border-white/20 text-gray-500'
            }`}
          >
            1
          </div>
          <span className={`text-xs font-semibold ${currentStep >= 1 ? 'text-white' : 'text-gray-500'}`}>
            Identificación
          </span>
        </div>

        <div className={`flex-1 h-0.5 mx-4 ${currentStep >= 2 ? 'bg-neon-cyan' : 'bg-white/10'}`} />

        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs border ${
              currentStep >= 2
                ? 'border-neon-pink bg-neon-pink/20 text-neon-pink shadow-neon-pink'
                : 'border-white/20 text-gray-500'
            }`}
          >
            2
          </div>
          <span className={`text-xs font-semibold ${currentStep >= 2 ? 'text-white' : 'text-gray-500'}`}>
            Método de Pago
          </span>
        </div>

        <div className={`flex-1 h-0.5 mx-4 ${currentStep >= 3 ? 'bg-neon-green' : 'bg-white/10'}`} />

        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs border ${
              currentStep === 3
                ? 'border-neon-green bg-neon-green/20 text-neon-green shadow-neon-green'
                : 'border-white/20 text-gray-500'
            }`}
          >
            3
          </div>
          <span className={`text-xs font-semibold ${currentStep === 3 ? 'text-white' : 'text-gray-500'}`}>
            Confirmación
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* COLUMNA PRINCIPAL DE FORMULARIOS SEGÚN PASO */}
        <div className="lg:col-span-2">
          {/* ===================================================================
              PASO 1: DATOS DE ENTREGA Y MAYORÍA DE EDAD (PROFECO)
              =================================================================== */}
          {currentStep === 1 && (
            <GlassCard accent="cyan" className="p-8">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
                <User className="w-5 h-5 text-neon-cyan" />
                <h2 className="text-xl font-bold text-white">Datos de Entrega y Facturación</h2>
              </div>

              <form onSubmit={handleNextStep1} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="chk-nombre" className="block text-xs text-gray-300 mb-1">Nombre Completo *</label>
                    <input
                      id="chk-nombre"
                      type="text"
                      value={shippingData.nombreCompleto}
                      onChange={(e) => setShippingData({ ...shippingData, nombreCompleto: e.target.value })}
                      required
                      className="w-full bg-dark-900 border border-white/15 focus:border-neon-cyan rounded-xl py-2 px-3 text-xs text-white outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="chk-correo" className="block text-xs text-gray-300 mb-1">Correo Electrónico *</label>
                    <input
                      id="chk-correo"
                      type="email"
                      value={shippingData.correo}
                      onChange={(e) => setShippingData({ ...shippingData, correo: e.target.value })}
                      required
                      className="w-full bg-dark-900 border border-white/15 focus:border-neon-cyan rounded-xl py-2 px-3 text-xs text-white outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="chk-telefono" className="block text-xs text-gray-300 mb-1">Teléfono de Contacto *</label>
                    <input
                      id="chk-telefono"
                      type="tel"
                      value={shippingData.telefono}
                      onChange={(e) => setShippingData({ ...shippingData, telefono: e.target.value })}
                      placeholder="55 1234 5678"
                      required
                      className="w-full bg-dark-900 border border-white/15 focus:border-neon-cyan rounded-xl py-2 px-3 text-xs text-white outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="chk-cp" className="block text-xs text-gray-300 mb-1">Código Postal *</label>
                    <input
                      id="chk-cp"
                      type="text"
                      maxLength={5}
                      value={shippingData.codigoPostal}
                      onChange={(e) => setShippingData({ ...shippingData, codigoPostal: e.target.value })}
                      placeholder="Ej. 03100"
                      required
                      className="w-full bg-dark-900 border border-white/15 focus:border-neon-cyan rounded-xl py-2 px-3 text-xs text-white outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="chk-direccion" className="block text-xs text-gray-300 mb-1">Dirección de Entrega Completa *</label>
                  <input
                    id="chk-direccion"
                    type="text"
                    value={shippingData.direccion}
                    onChange={(e) => setShippingData({ ...shippingData, direccion: e.target.value })}
                    placeholder="Calle, Número exterior e interior, Colonia, Municipio"
                    required
                    className="w-full bg-dark-900 border border-white/15 focus:border-neon-cyan rounded-xl py-2 px-3 text-xs text-white outline-none"
                  />
                </div>

                {/* DECLARACIÓN OBLIGATORIA DE MAYORÍA DE EDAD PROFECO */}
                <div className="p-4 rounded-xl border border-neon-cyan/30 bg-neon-cyan/5">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shippingData.esMayorEdad}
                      onChange={(e) => setShippingData({ ...shippingData, esMayorEdad: e.target.checked })}
                      className="mt-0.5 w-4 h-4 text-neon-cyan rounded focus:ring-0 cursor-pointer"
                    />
                    <span className="text-xs text-gray-200 leading-relaxed">
                      <strong>Declaración de Mayoría de Edad (Obligatorio LFPC / PROFECO):</strong> Declaro bajo protesta de decir verdad que cuento con al menos 18 años de edad cumplidos y tengo plena capacidad legal para celebrar transacciones comerciales en México.
                    </span>
                  </label>
                </div>

                <div className="flex justify-end pt-4">
                  <NeonButton variant="cyan" type="submit" className="py-3 px-6 text-xs">
                    <span>Continuar a Métodos de Pago</span>
                    <ArrowRight className="w-4 h-4" />
                  </NeonButton>
                </div>
              </form>
            </GlassCard>
          )}

          {/* ===================================================================
              PASO 2: SELECCIÓN DE MÉTODO DE PAGO Y VENDEDOR
              =================================================================== */}
          {currentStep === 2 && (
            <GlassCard accent="pink" className="p-8">
              <div className="flex items-center justify-between gap-3 mb-6 pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-neon-pink" />
                  <h2 className="text-xl font-bold text-white">Selecciona tu Forma de Pago</h2>
                </div>
                <button
                  type="button"
                  onClick={fetchCheckoutCatalogs}
                  disabled={loadingMetodos}
                  className="text-xs text-neon-cyan hover:text-white flex items-center gap-1.5 transition-colors"
                  aria-label="Recargar métodos de pago"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingMetodos ? 'animate-spin' : ''}`} />
                  <span>Actualizar</span>
                </button>
              </div>

              {loadingMetodos ? (
                <div className="space-y-3 mb-8 animate-pulse">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="h-16 rounded-xl bg-white/5 border border-white/10" />
                  ))}
                </div>
              ) : metodosError || metodosPago.length === 0 ? (
                <div className="p-5 rounded-xl border border-red-500/30 bg-red-500/10 text-xs text-red-300 space-y-3 mb-8">
                  <p>{metodosError || 'No hay métodos de pago disponibles en este momento.'}</p>
                  <button
                    type="button"
                    onClick={fetchCheckoutCatalogs}
                    className="px-4 py-2 rounded-lg bg-red-500/20 border border-red-400/40 text-white hover:bg-red-500/30 transition-colors"
                  >
                    Reintentar carga de métodos de pago
                  </button>
                </div>
              ) : (
                <div className="space-y-4 mb-6">
                  {metodosPago.map((metodo) => {
                    const isSelected = selectedMetodoId === metodo.idMetodoPago;
                    const lowerName = metodo.nombre.toLowerCase();

                    return (
                      <div
                        key={metodo.idMetodoPago}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedMetodoId(metodo.idMetodoPago)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedMetodoId(metodo.idMetodoPago);
                          }
                        }}
                        className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'border-neon-pink bg-neon-pink/10 shadow-neon-pink/20'
                            : 'border-white/10 hover:border-white/30 bg-dark-900/60'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center border ${
                              isSelected
                                ? 'border-neon-pink text-neon-pink bg-dark-950'
                                : 'border-white/10 text-gray-400 bg-dark-900'
                            }`}
                          >
                            {lowerName.includes('tarjeta') || lowerName.includes('crédito') || lowerName.includes('débito') ? (
                              <CreditCard className="w-5 h-5" />
                            ) : lowerName.includes('transferencia') || lowerName.includes('spei') ? (
                              <Building2 className="w-5 h-5" />
                            ) : (
                              <Banknote className="w-5 h-5" />
                            )}
                          </div>

                          <div>
                            <h4 className="text-sm font-semibold text-white">{metodo.nombre}</h4>
                            <span className="text-[11px] text-gray-400">
                              {metodo.descripcion || 'Procesado de forma segura y encriptada (HTTPS / SSL)'}
                            </span>
                          </div>
                        </div>

                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                            isSelected ? 'border-neon-pink bg-neon-pink' : 'border-gray-500'
                          }`}
                        >
                          {isSelected && <div className="w-2 h-2 rounded-full bg-black" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* ASESOR / VENDEDOR ASIGNADO */}
              {vendedores.length > 0 && (
                <div className="p-4 rounded-xl border border-white/10 bg-dark-900/60 mb-8">
                  <label htmlFor="chk-vendedor" className="flex items-center gap-2 text-xs font-semibold text-neon-cyan mb-2">
                    <UserCheck className="w-4 h-4" />
                    <span>Vendedor / Asesor Comercial Asignado</span>
                  </label>
                  <select
                    id="chk-vendedor"
                    value={selectedVendedorId ?? ''}
                    onChange={(e) => setSelectedVendedorId(e.target.value ? Number(e.target.value) : null)}
                    className="w-full bg-dark-950 border border-white/15 focus:border-neon-cyan rounded-xl py-2 px-3 text-xs text-white outline-none"
                  >
                    {vendedores.map((v) => (
                      <option key={v.idUsuario} value={v.idUsuario}>
                        {v.nombre} {v.apellidos} ({v.correo})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="text-xs text-gray-400 hover:text-white flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver a Datos de Entrega</span>
                </button>

                <NeonButton
                  variant="pink"
                  onClick={handleNextStep2}
                  disabled={!selectedMetodoId || loadingMetodos}
                  className="py-3 px-6 text-xs"
                >
                  <span>Revisar y Confirmar Pedido</span>
                  <ArrowRight className="w-4 h-4" />
                </NeonButton>
              </div>
            </GlassCard>
          )}

          {/* ===================================================================
              PASO 3: CONFIRMACIÓN Y CUMPLIMIENTO PROFECO
              =================================================================== */}
          {currentStep === 3 && (
            <GlassCard accent="gold" className="p-8">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
                <FileCheck className="w-5 h-5 text-neon-green" />
                <h2 className="text-xl font-bold text-white">Revisión Final y Confirmación</h2>
              </div>

              {/* RESUMEN DE MÉTODO DE PAGO Y VENDEDOR */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 text-xs">
                <div className="p-3 rounded-xl bg-dark-900/70 border border-white/10">
                  <span className="text-gray-400 block mb-0.5">Método de Pago Seleccionado:</span>
                  <strong className="text-neon-pink">
                    {metodosPago.find((m) => m.idMetodoPago === selectedMetodoId)?.nombre || '—'}
                  </strong>
                </div>
                <div className="p-3 rounded-xl bg-dark-900/70 border border-white/10">
                  <span className="text-gray-400 block mb-0.5">Vendedor Asignado:</span>
                  <strong className="text-neon-cyan">
                    {(() => {
                      const v = vendedores.find((item) => item.idUsuario === selectedVendedorId);
                      return v ? `${v.nombre} ${v.apellidos}` : 'Tienda SonoraSync Web';
                    })()}
                  </strong>
                </div>
              </div>

              {/* LISTA COMPACTA DE PRODUCTOS */}
              <div className="divide-y divide-white/5 mb-6">
                {items.map((item) => (
                  <div key={item.producto.idProducto} className="py-3 flex justify-between items-center text-xs">
                    <div>
                      <span className="text-white font-medium">{item.producto.nombre}</span>
                      <span className="text-gray-400 block">
                        Cantidad: {item.cantidad} x ${Number(item.producto.precioVenta).toLocaleString('es-MX')}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-neon-pink">
                      ${(Number(item.producto.precioVenta) * item.cantidad).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
                    </span>
                  </div>
                ))}
              </div>

              {/* LEYENDA OBLIGATORIA PROFECO DE PRECIO DEFINITIVO */}
              <div className="p-4 rounded-xl border border-neon-green/30 bg-neon-green/5 text-xs text-gray-300 space-y-2 mb-6">
                <div className="flex items-center gap-2 text-neon-green font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Protección al Consumidor (Ley Federal de Protección al Consumidor)</span>
                </div>
                <p>
                  El precio final de <strong className="text-white">${total.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</strong> incluye el 16.00% de IVA de ley y cubre la totalidad de los costos. SonoraSync garantiza que no se aplicarán cargos ocultos, propinas ni cobros extraordinarios no autorizados.
                </p>
                <p className="text-[11px] text-gray-400">
                  Cuentas con un plazo de <strong>5 días hábiles</strong> posteriores a la entrega para revocar tu compra (Art. 56 LFPC) y una garantía legal mínima de <strong>90 días naturales</strong>.
                </p>
              </div>

              {/* CHECKBOX OBLIGATORIO PROFECO */}
              <div className="mb-6">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptProfeco}
                    onChange={(e) => setAcceptProfeco(e.target.checked)}
                    className="mt-0.5 w-4 h-4 text-neon-green rounded focus:ring-0 cursor-pointer"
                  />
                  <span className="text-xs text-gray-300 leading-relaxed">
                    Acepto los{' '}
                    <Link to="/terminos" target="_blank" className="text-neon-cyan hover:underline font-medium">
                      Términos y Condiciones Comerciales
                    </Link>
                    , políticas de garantía y lineamientos de devolución y revocación de la PROFECO.
                  </span>
                </label>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="text-xs text-gray-400 hover:text-white flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Modificar Método de Pago</span>
                </button>

                <NeonButton
                  variant="green"
                  disabled={!acceptProfeco || loading}
                  onClick={handleConfirmOrder}
                  className={`py-3.5 px-8 text-sm ${!acceptProfeco || loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Lock className="w-4 h-4" />
                  <span>{loading ? 'Generando Venta...' : 'Pagar y Confirmar Pedido'}</span>
                </NeonButton>
              </div>
            </GlassCard>
          )}
        </div>

        {/* COLUMNA LATERAL: RESUMEN FINANCIERO */}
        <div className="lg:col-span-1">
          <GlassCard accent="cyan" className="p-6 sticky top-28 space-y-4">
            <h3 className="text-sm font-bold text-white border-b border-white/10 pb-3 uppercase tracking-wider">
              Desglose de Pago (MXN)
            </h3>

            <div className="space-y-2 text-xs text-gray-300">
              <div className="flex justify-between">
                <span>Total de Artículos:</span>
                <span className="text-white font-medium">{items.reduce((acc, i) => acc + i.cantidad, 0)}</span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal (Base Imponible):</span>
                <span className="font-mono text-white">
                  ${subtotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neon-cyan">IVA Trasladado (16.00%):</span>
                <span className="font-mono text-neon-cyan font-bold">
                  ${iva.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Envío Terrestre:</span>
                <span className="text-neon-green font-semibold">Gratis</span>
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-between items-baseline">
                <span className="text-sm font-bold text-white">Total a Cobrar:</span>
                <span className="text-xl font-black text-neon-pink font-mono">
                  ${total.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
                </span>
              </div>
            </div>

            <div className="pt-2 text-[10px] text-gray-500 text-center">
              Transacción protegida por el backend de SonoraSync (Spring Boot 3.3.5 en Render).
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
