import React, { useState } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { NeonButton } from '../../components/ui/NeonButton';
import { showToast } from '../../store/notificationStore';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  Send,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const ContactoPage: React.FC = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    telefono: '',
    departamento: 'academia',
    mensaje: '',
  });
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ticketEnviado, setTicketEnviado] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!formData.nombre.trim() || !formData.correo.trim() || !formData.mensaje.trim()) {
      setErrorMsg('Por favor completa todos los campos obligatorios (*).');
      return;
    }

    // Validación básica de correo
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.correo.trim())) {
      setErrorMsg('Ingresa un correo electrónico con formato válido.');
      return;
    }

    if (!acceptPrivacy) {
      setErrorMsg('Debes aceptar el Aviso de Privacidad para enviar tu consulta.');
      return;
    }

    setLoading(true);

    // Simulación de envío al backend de soporte con generación de folio de ticket
    setTimeout(() => {
      const ticketId = `SS-TICK-${Math.floor(100000 + Math.random() * 900000)}`;
      setTicketEnviado(ticketId);
      setLoading(false);
      showToast(
        'success',
        `Tu solicitud ha sido recibida con el folio ${ticketId}. Un asesor te responderá en menos de 24 horas hábiles.`,
        'Mensaje Enviado con Éxito'
      );
    }, 800);
  };

  const handleReset = () => {
    setFormData({
      nombre: '',
      correo: '',
      telefono: '',
      departamento: 'academia',
      mensaje: '',
    });
    setAcceptPrivacy(false);
    setTicketEnviado(null);
    setErrorMsg(null);
  };

  return (
    <div className="container mx-auto px-6 py-12 max-w-5xl">
      {/* HEADER DE ATENCIÓN AL USUARIO */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan text-xs font-semibold uppercase tracking-wider mb-3">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Atención al Usuario & Soporte Oficial</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          Centro de Contacto <span className="neon-text-cyan">SonoraSync</span>
        </h1>
        <p className="text-xs text-gray-400 max-w-xl mx-auto">
          ¿Tienes dudas sobre los talleres musicales, garantías de instrumentos o el uso de la plataforma?
          Nuestro equipo de atención académica y comercial está para asistirte conforme a la normativa mexicana.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* COLUMNA IZQUIERDA: CANALES DE ATENCIÓN DIRECTA */}
        <div className="space-y-4">
          <GlassCard accent="cyan" className="p-6 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-white/10 pb-2">
              <MessageSquare className="w-4 h-4 text-neon-cyan" />
              Canales Directos
            </h3>

            <div className="space-y-3 text-xs text-gray-300">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-dark-900/60 border border-white/10">
                <Phone className="w-4 h-4 text-neon-green flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Línea Telefónica</strong>
                  <span>(+52) 55 1234 5678</span>
                  <span className="text-[10px] text-gray-400 block mt-0.5">Atención en horario laboral</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-dark-900/60 border border-white/10">
                <Mail className="w-4 h-4 text-neon-pink flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Correo Electrónico</strong>
                  <span className="text-neon-cyan">contacto@sonorasync.com</span>
                  <span className="text-[10px] text-gray-400 block mt-0.5">SLA de respuesta: &lt; 24 hrs</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-dark-900/60 border border-white/10">
                <Clock className="w-4 h-4 text-neon-yellow flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Horario de Servicio</strong>
                  <span>Lunes a Viernes: 9:00 - 18:00 hrs</span>
                  <span className="text-[10px] text-gray-400 block mt-0.5">Sábados: 9:00 - 14:00 hrs</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-dark-900/60 border border-white/10">
                <MapPin className="w-4 h-4 text-neon-cyan flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Oficinas y Academia Central</strong>
                  <span>Av. Insurgentes Sur 1200, Benito Juárez, CDMX, C.P. 03100</span>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* DERECHOS ARCO Y PROFECO */}
          <GlassCard accent="gold" className="p-5 text-xs text-gray-300 space-y-2">
            <div className="flex items-center gap-2 text-neon-green font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Garantía y Protección de Datos</span>
            </div>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Para trámites de revocación a 5 días o garantías de 90 días PROFECO, ten a la mano tu número de folio de compra.
              Para ejercer tus Derechos ARCO, escríbenos a{' '}
              <strong className="text-neon-cyan">privacidad@sonorasync.com</strong> o visita la sección{' '}
              <Link to="/perfil" className="text-neon-green hover:underline">
                Mi Perfil
              </Link>.
            </p>
          </GlassCard>
        </div>

        {/* COLUMNA DERECHA: FORMULARIO DE ATENCIÓN AL USUARIO */}
        <div className="lg:col-span-2">
          <GlassCard accent="pink" className="p-8">
            {ticketEnviado ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 rounded-full bg-neon-green/10 border-2 border-neon-green/40 flex items-center justify-center mx-auto text-neon-green">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-white">¡Solicitud Registrada con Éxito!</h3>
                <p className="text-xs text-gray-300 max-w-md mx-auto">
                  Hemos generado tu folio de atención oficial:
                </p>
                <div className="inline-block px-5 py-2.5 rounded-xl border border-neon-green/40 bg-dark-900 font-mono text-neon-green text-lg font-bold">
                  {ticketEnviado}
                </div>
                <p className="text-[11px] text-gray-400 max-w-sm mx-auto">
                  Enviamos una copia de confirmación a tu correo. Un coordinador te atenderá en un lapso máximo de 24 horas hábiles.
                </p>
                <div className="pt-4">
                  <NeonButton variant="cyan" onClick={handleReset} className="py-2.5 px-6 text-xs">
                    Enviar otra consulta
                  </NeonButton>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
                  <Send className="w-5 h-5 text-neon-pink" />
                  Envíanos un Mensaje
                </h2>
                <p className="text-xs text-gray-400 mb-6">
                  Completa el formulario para canalizar tu solicitud directamente al área correspondiente.
                </p>

                {errorMsg && (
                  <div className="mb-6 p-3.5 rounded-xl border border-red-500/40 bg-red-950/40 flex items-center gap-2.5 text-xs text-red-300">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contacto-nombre" className="block text-xs font-medium text-gray-300 mb-1">
                        Nombre Completo *
                      </label>
                      <input
                        id="contacto-nombre"
                        type="text"
                        name="nombre"
                        value={formData.nombre}
                        onChange={handleChange}
                        placeholder="Ej. Sofía Morales"
                        required
                        className="w-full bg-dark-900 border border-white/15 focus:border-neon-pink rounded-xl py-2.5 px-3 text-xs text-white placeholder-gray-500 outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="contacto-correo" className="block text-xs font-medium text-gray-300 mb-1">
                        Correo Electrónico *
                      </label>
                      <input
                        id="contacto-correo"
                        type="email"
                        name="correo"
                        value={formData.correo}
                        onChange={handleChange}
                        placeholder="tu-correo@ejemplo.com"
                        required
                        className="w-full bg-dark-900 border border-white/15 focus:border-neon-pink rounded-xl py-2.5 px-3 text-xs text-white placeholder-gray-500 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contacto-telefono" className="block text-xs font-medium text-gray-300 mb-1">
                        Teléfono (Opcional)
                      </label>
                      <input
                        id="contacto-telefono"
                        type="tel"
                        name="telefono"
                        value={formData.telefono}
                        onChange={handleChange}
                        placeholder="55 1234 5678"
                        className="w-full bg-dark-900 border border-white/15 focus:border-neon-pink rounded-xl py-2.5 px-3 text-xs text-white placeholder-gray-500 outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="contacto-depto" className="block text-xs font-medium text-gray-300 mb-1">
                        Área de Atención *
                      </label>
                      <select
                        id="contacto-depto"
                        name="departamento"
                        value={formData.departamento}
                        onChange={handleChange}
                        className="w-full bg-dark-900 border border-white/15 focus:border-neon-pink rounded-xl py-2.5 px-3 text-xs text-white outline-none transition-colors"
                      >
                        <option value="academia">Inscripciones y Talleres Musicales</option>
                        <option value="tienda">Catálogo de Instrumentos y Envíos</option>
                        <option value="profeco">Garantías y Devoluciones (PROFECO)</option>
                        <option value="facturacion">Facturación CFDI y Pagos</option>
                        <option value="soporte">Soporte Técnico en Plataforma</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contacto-mensaje" className="block text-xs font-medium text-gray-300 mb-1">
                      Descripción del Mensaje o Consulta *
                    </label>
                    <textarea
                      id="contacto-mensaje"
                      name="mensaje"
                      rows={4}
                      value={formData.mensaje}
                      onChange={handleChange}
                      placeholder="Describe detalladamente tu consulta, número de pedido o taller de interés..."
                      required
                      className="w-full bg-dark-900 border border-white/15 focus:border-neon-pink rounded-xl p-3 text-xs text-white placeholder-gray-500 outline-none transition-colors resize-none"
                    />
                  </div>

                  <div className="p-3.5 rounded-xl bg-dark-900/60 border border-white/10">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={acceptPrivacy}
                        onChange={(e) => setAcceptPrivacy(e.target.checked)}
                        className="mt-0.5 w-4 h-4 text-neon-pink rounded focus:ring-0 cursor-pointer"
                      />
                      <span className="text-[11px] text-gray-300 leading-relaxed">
                        Acepto el tratamiento de mis datos de contacto conforme al{' '}
                        <Link to="/privacidad" target="_blank" className="text-neon-cyan hover:underline font-medium">
                          Aviso de Privacidad Integral
                        </Link>{' '}
                        para dar seguimiento y respuesta a mi solicitud.
                      </span>
                    </label>
                  </div>

                  <div className="pt-2">
                    <NeonButton
                      variant="pink"
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 justify-center text-xs"
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                          Enviando solicitud...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Send className="w-4 h-4" />
                          Enviar Consulta al Equipo de Soporte
                        </span>
                      )}
                    </NeonButton>
                  </div>
                </form>
              </>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
