import { useState } from 'react';

export default function ModalLogin({ open, onClose, onLogin }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [errEmail, setErrEmail] = useState('');
  const [errPass, setErrPass]   = useState('');

  const esEmailValido = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  function handleLogin() {
    setErrEmail(''); setErrPass('');
    let ok = true;
    if (!email.trim())            { setErrEmail('El campo Correo es obligatorio.'); ok = false; }
    else if (!esEmailValido(email)){ setErrEmail('Ingresa un correo electronico valido.'); ok = false; }
    if (!password.trim())          { setErrPass('El campo Contrasena es obligatorio.'); ok = false; }
    if (!ok) return;

    const savedEmail    = localStorage.getItem('mundoAroma_email');
    const savedPassword = localStorage.getItem('mundoAroma_password');
    const savedNombre   = localStorage.getItem('mundoAroma_nombre');

    if (email.trim().toLowerCase() === savedEmail && password === savedPassword) {
      localStorage.setItem('logueado', 'true');
      onLogin(savedNombre || email.split('@')[0]);
      setEmail(''); setPassword('');
      onClose();
    } else {
      setErrPass('Correo o contrasena incorrectos.');
    }
  }

  if (!open) return null;

  return (
    <div className={`modal-overlay${open ? ' open' : ''}`}>
      <div className="modal-box">
        <h2>Iniciar sesion</h2>

        <div>
          <label htmlFor="modal-email">Correo electronico</label>
          <input
            id="modal-email"
            type="email"
            placeholder="tu@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          <div className="modal-error">{errEmail}</div>
        </div>

        <div>
          <label htmlFor="modal-password">Contrasena</label>
          <input
            id="modal-password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          <div className="modal-error">{errPass}</div>
        </div>

        <button className="modal-btn-primary" onClick={handleLogin}>Entrar</button>
        <button className="modal-btn-secondary" onClick={onClose}>Cancelar</button>
      </div>
    </div>
  );
}
