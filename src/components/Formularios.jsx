import { useState } from 'react';

const esEmailValido = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

function useForm(campos) {
  const [valores, setValores]   = useState(() => Object.fromEntries(campos.map((c) => [c, ''])));
  const [errores, setErrores]   = useState(() => Object.fromEntries(campos.map((c) => [c, ''])));
  const [exito, setExito]       = useState('');

  const set = (campo) => (e) => setValores((v) => ({ ...v, [campo]: e.target.value }));
  const reset = () => {
    setValores(Object.fromEntries(campos.map((c) => [c, ''])));
    setErrores(Object.fromEntries(campos.map((c) => [c, ''])));
  };

  return { valores, errores, setErrores, set, reset, exito, setExito };
}

/* ---------- INSCRIPCION ---------- */
function PanelInscripcion({ usuarios, setUsuarios }) {
  const { valores, errores, setErrores, set, reset, exito, setExito } = useForm(['nombre','email','password']);

  function procesar() {
    const errs = { nombre: '', email: '', password: '' };
    let ok = true;
    if (!valores.nombre.trim())             { errs.nombre   = 'El campo Nombre es obligatorio.'; ok = false; }
    if (!valores.email.trim())              { errs.email    = 'El campo Correo es obligatorio.'; ok = false; }
    else if (!esEmailValido(valores.email)) { errs.email    = 'Ingresa un correo electronico valido.'; ok = false; }
    if (!valores.password.trim())           { errs.password = 'El campo Contrasena es obligatorio.'; ok = false; }
    setErrores(errs);
    if (!ok) return;

    const existe = usuarios.some((u) => u.email === valores.email.trim().toLowerCase());
    if (existe) { setErrores((e) => ({ ...e, email: 'Este correo ya esta registrado.' })); return; }

    const nuevo = {
      nombre:   valores.nombre.trim(),
      email:    valores.email.trim().toLowerCase(),
      password: valores.password,
      fechaReg: new Date().toLocaleDateString('es-CL'),
    };
    setUsuarios((u) => [...u, nuevo]);
    localStorage.setItem('mundoAroma_email',    nuevo.email);
    localStorage.setItem('mundoAroma_password', nuevo.password);
    localStorage.setItem('mundoAroma_nombre',   nuevo.nombre);
    setExito('Registro exitoso. Bienvenido/a, ' + nuevo.nombre + '.');
    reset();
  }

  return (
    <div className="form-panel">
      <h3>Crear cuenta</h3>
      <div className="form-group">
        <label htmlFor="reg-nombre">Nombre completo</label>
        <input id="reg-nombre" type="text" placeholder="Juan Perez" value={valores.nombre} onChange={set('nombre')} autoComplete="name" />
        <div className="form-error">{errores.nombre}</div>
      </div>
      <div className="form-group">
        <label htmlFor="reg-email">Correo electronico</label>
        <input id="reg-email" type="email" placeholder="tu@correo.com" value={valores.email} onChange={set('email')} autoComplete="email" />
        <div className="form-error">{errores.email}</div>
      </div>
      <div className="form-group">
        <label htmlFor="reg-password">Contrasena</label>
        <input id="reg-password" type="password" placeholder="Minimo 6 caracteres" value={valores.password} onChange={set('password')} autoComplete="new-password" />
        <div className="form-error">{errores.password}</div>
      </div>
      <button className="btn-form" onClick={procesar}>Crear cuenta</button>
      <div className="form-success">{exito}</div>
    </div>
  );
}

/* ---------- LOGIN TAB ---------- */
function PanelLogin({ onLogin }) {
  const { valores, errores, setErrores, set, reset, exito, setExito } = useForm(['email','password']);

  function procesar() {
    const errs = { email: '', password: '' };
    let ok = true;
    if (!valores.email.trim())              { errs.email    = 'El campo Correo es obligatorio.'; ok = false; }
    else if (!esEmailValido(valores.email)) { errs.email    = 'Ingresa un correo electronico valido.'; ok = false; }
    if (!valores.password.trim())           { errs.password = 'El campo Contrasena es obligatorio.'; ok = false; }
    setErrores(errs);
    if (!ok) return;

    const savedEmail    = localStorage.getItem('mundoAroma_email');
    const savedPassword = localStorage.getItem('mundoAroma_password');
    const savedNombre   = localStorage.getItem('mundoAroma_nombre');

    if (valores.email.trim().toLowerCase() === savedEmail && valores.password === savedPassword) {
      localStorage.setItem('logueado', 'true');
      const nombre = savedNombre || valores.email.split('@')[0];
      onLogin(nombre);
      setExito('Sesion iniciada. Bienvenido/a, ' + nombre + '!');
      reset();
    } else {
      setErrores((e) => ({ ...e, password: 'Correo o contrasena incorrectos.' }));
    }
  }

  return (
    <div className="form-panel">
      <h3>Iniciar sesion</h3>
      <div className="form-group">
        <label htmlFor="tab-login-email">Correo electronico</label>
        <input id="tab-login-email" type="email" placeholder="tu@correo.com" value={valores.email} onChange={set('email')} autoComplete="email" />
        <div className="form-error">{errores.email}</div>
      </div>
      <div className="form-group">
        <label htmlFor="tab-login-password">Contrasena</label>
        <input id="tab-login-password" type="password" placeholder="••••••••" value={valores.password} onChange={set('password')} autoComplete="current-password" />
        <div className="form-error">{errores.password}</div>
      </div>
      <button className="btn-form" onClick={procesar}>Ingresar</button>
      <div className="form-success">{exito}</div>
    </div>
  );
}

/* ---------- CONTACTO ---------- */
function PanelContacto() {
  const { valores, errores, setErrores, set, reset, exito, setExito } = useForm(['nombre','email','mensaje']);

  function procesar() {
    const errs = { nombre: '', email: '', mensaje: '' };
    let ok = true;
    if (!valores.nombre.trim())             { errs.nombre  = 'El campo Nombre es obligatorio.'; ok = false; }
    if (!valores.email.trim())              { errs.email   = 'El campo Correo es obligatorio.'; ok = false; }
    else if (!esEmailValido(valores.email)) { errs.email   = 'Ingresa un correo electronico valido.'; ok = false; }
    if (!valores.mensaje.trim())            { errs.mensaje = 'El campo Mensaje es obligatorio.'; ok = false; }
    setErrores(errs);
    if (!ok) return;
    setExito('Mensaje enviado. Te responderemos a la brevedad.');
    reset();
  }

  return (
    <div className="form-panel">
      <h3>Envianos un mensaje</h3>
      <div className="form-group">
        <label htmlFor="contacto-nombre">Nombre</label>
        <input id="contacto-nombre" type="text" placeholder="Tu nombre" value={valores.nombre} onChange={set('nombre')} autoComplete="name" />
        <div className="form-error">{errores.nombre}</div>
      </div>
      <div className="form-group">
        <label htmlFor="contacto-email">Correo electronico</label>
        <input id="contacto-email" type="email" placeholder="tu@correo.com" value={valores.email} onChange={set('email')} autoComplete="email" />
        <div className="form-error">{errores.email}</div>
      </div>
      <div className="form-group">
        <label htmlFor="contacto-mensaje">Mensaje</label>
        <textarea id="contacto-mensaje" placeholder="Escribe tu consulta..." value={valores.mensaje} onChange={set('mensaje')} />
        <div className="form-error">{errores.mensaje}</div>
      </div>
      <button className="btn-form" onClick={procesar}>Enviar mensaje</button>
      <div className="form-success">{exito}</div>
    </div>
  );
}

/* ---------- CONTENEDOR PRINCIPAL ---------- */
const TABS = ['inscripcion', 'login', 'contacto'];

export default function Formularios({ activeTab, setActiveTab, onLogin }) {
  const [usuarios, setUsuarios] = useState([]);

  return (
    <section className="forms-section" id="formularios">
      <h2>Cuenta y Contacto</h2>

      <div className="forms-tabs">
        {TABS.map((t) => (
          <button
            key={t}
            className={`form-tab${activeTab === t ? ' active' : ''}`}
            onClick={() => setActiveTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'inscripcion' && <PanelInscripcion usuarios={usuarios} setUsuarios={setUsuarios} />}
      {activeTab === 'login'       && <PanelLogin onLogin={onLogin} />}
      {activeTab === 'contacto'    && <PanelContacto />}
    </section>
  );
}
