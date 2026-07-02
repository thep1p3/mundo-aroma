import { useState, useEffect } from 'react';
import OfertasBanner        from './components/OfertasBanner';
import Header               from './components/Header';
import CartPanel            from './components/CartPanel';
import ModalLogin           from './components/ModalLogin';
import ModalAccesibilidad   from './components/ModalAccesibilidad';
import Carrusel             from './components/Carrusel';
import BuscadorFragancias   from './components/BuscadorFragancias';
import Productos            from './components/Productos';
import Formularios          from './components/Formularios';
import Footer               from './components/Footer';

export default function App() {
  const [carrito,      setCarrito]      = useState([]);
  const [cartOpen,     setCartOpen]     = useState(false);
  const [loginOpen,    setLoginOpen]    = useState(false);
  const [accOpen,      setAccOpen]      = useState(false);
  const [usuario,      setUsuario]      = useState(() => {
    const logueado = localStorage.getItem('logueado');
    const nombre   = localStorage.getItem('mundoAroma_nombre');
    const email    = localStorage.getItem('mundoAroma_email');
    if (logueado === 'true' && email) {
      return nombre || email.split('@')[0];
    }
    return null;
  });
  const [activeTab,    setActiveTab]    = useState('inscripcion');

  // Accesibilidad
  const [darkMode,  setDarkMode]  = useState(true);   // oscuro por defecto
  const [fontSize,  setFontSize]  = useState(16);

  // Aplicar modo claro/oscuro al <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Aplicar tamaño de fuente al <html>
  useEffect(() => {
    document.documentElement.style.fontSize = `${fontSize}px`;
  }, [fontSize]);

  function agregarCarrito(nombre, precio) {
    setCarrito((c) => [...c, { nombre, precio }]);
    setCartOpen(true);
  }

  function eliminarProducto(index) {
    setCarrito((c) => c.filter((_, i) => i !== index));
  }

  function handleLogin(nombre) { setUsuario(nombre); }

  function handleLogout() {
    localStorage.removeItem('logueado');
    setUsuario(null);
  }

  function goToForm(tab) {
    setActiveTab(tab);
    document.getElementById('formularios')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <>
      <OfertasBanner />

      <Header
        cartCount={carrito.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenLogin={() => setLoginOpen(true)}
        onGoToForm={goToForm}
        usuario={usuario}
        onLogout={handleLogout}
        onOpenAccesibilidad={() => setAccOpen(true)}
      />

      <CartPanel
        carrito={carrito}
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onEliminar={eliminarProducto}
      />

      <ModalLogin
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onLogin={handleLogin}
      />

      <ModalAccesibilidad
        open={accOpen}
        onClose={() => setAccOpen(false)}
        fontSize={fontSize}
        onFontSize={setFontSize}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
      />

      <Carrusel />
      <BuscadorFragancias onAgregarCarrito={agregarCarrito} />
      <Productos onAgregarCarrito={agregarCarrito} />
      <Formularios
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogin={handleLogin}
      />
      <Footer />
    </>
  );
}
