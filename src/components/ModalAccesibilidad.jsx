export default function ModalAccesibilidad({ open, onClose, fontSize, onFontSize, darkMode, onToggleDark }) {
  if (!open) return null;

  return (
    <div className="accesibilidad-overlay" onClick={onClose}>
      <div className="accesibilidad-modal" onClick={(e) => e.stopPropagation()}>

        <div className="accesibilidad-header">
          <span className="accesibilidad-titulo">
            ♿ Accesibilidad
          </span>
          <button className="accesibilidad-close" onClick={onClose}>✕</button>
        </div>

        {/* MODO CLARO / OSCURO */}
        <div className="accesibilidad-section">
          <p className="accesibilidad-label">Modo de color</p>
          <div className="accesibilidad-row">
            <button
              className={`acc-btn-modo${!darkMode ? ' active' : ''}`}
              onClick={() => darkMode && onToggleDark()}
            >
              ☀️ Claro
            </button>
            <button
              className={`acc-btn-modo${darkMode ? ' active' : ''}`}
              onClick={() => !darkMode && onToggleDark()}
            >
              🌙 Oscuro
            </button>
          </div>
        </div>

        {/* TAMAÑO DE FUENTE */}
        <div className="accesibilidad-section">
          <p className="accesibilidad-label">
            Tamaño de texto &nbsp;
            <span className="acc-font-preview" style={{ fontSize: `${fontSize}px` }}>
              Aa
            </span>
          </p>
          <div className="accesibilidad-row">
            <button
              className="acc-btn-font"
              onClick={() => onFontSize(Math.max(12, fontSize - 2))}
              aria-label="Reducir texto"
            >
              A−
            </button>
            <div className="acc-font-bar">
              <div
                className="acc-font-fill"
                style={{ width: `${((fontSize - 12) / (24 - 12)) * 100}%` }}
              />
            </div>
            <button
              className="acc-btn-font"
              onClick={() => onFontSize(Math.min(24, fontSize + 2))}
              aria-label="Aumentar texto"
            >
              A+
            </button>
          </div>
          <p className="acc-font-value">{fontSize}px</p>
        </div>

        {/* RESETEAR */}
        <button
          className="acc-btn-reset"
          onClick={() => { onFontSize(16); if (!darkMode) onToggleDark(); }}
        >
          ↺ Restablecer
        </button>

      </div>
    </div>
  );
}
