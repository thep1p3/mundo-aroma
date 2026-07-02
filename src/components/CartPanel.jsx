export default function CartPanel({ carrito, open, onClose, onEliminar }) {
  const total = carrito.reduce((s, p) => s + p.precio, 0);

  return (
    <div className={`cart-panel${open ? ' active' : ''}`}>
      <h2>🛒 Carrito</h2>
      <ul className="cart-items">
        {carrito.map((p, i) => (
          <li key={i}>
            <span>{p.nombre} - ${p.precio.toLocaleString('es-CL')}</span>
            <button onClick={() => onEliminar(i)} title="Eliminar">❌</button>
          </li>
        ))}
      </ul>
      <p className="cart-total">Total: ${total.toLocaleString('es-CL')} CLP</p>
      <button className="cart-close-btn" onClick={onClose}>Cerrar carrito</button>
    </div>
  );
}
