export default function Header({ cartCount, onOpenCart, onOpenLogin, onGoToForm, usuario, onLogout, onOpenAccesibilidad }) {
  return (
    <header>
      <div className="brand">
        <div className="logo">P</div>
        <div>
          <div className="brand-name">Mundo Aroma</div>
          <div className="brand-sub">Seleccion de fragancias</div>
        </div>
      </div>

      <nav>
        <a href="#productos">Novedades</a>
        <a href="#explorador">Explorador</a>
        <a href="#formularios">Categorias</a>
        <a href="#formularios">Contacto</a>

        <span className="usuario-box">
          {usuario ? (
            <>
              <span>Hola, {usuario}</span>
              <button onClick={onLogout}>Salir</button>
            </>
          ) : (
            <>
              <button className="btn-nav" onClick={onOpenLogin}>Iniciar sesion</button>
              <button
                className="btn-nav-primary"
                onClick={() => onGoToForm('inscripcion')}
              >
                Registrarse
              </button>
            </>
          )}
        </span>

        <span className="cart-icon" onClick={onOpenCart}>
          🛒 <span className="cart-count">{cartCount}</span>
        </span>

        <span className="acc-icon" onClick={onOpenAccesibilidad} title="Opciones de accesibilidad">
          ♿
        </span>
      </nav>
    </header>
  );
}
