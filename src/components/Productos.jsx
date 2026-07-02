const productos = [
  { nombre: 'Chanel No.5',           img: 'imagenes/chanel-No-5-Parfum.jpg',       precio: 139990 },
  { nombre: '212 VIP',               img: 'imagenes/212 vip.jpg',                  precio: 86990  },
  { nombre: 'Vulcan Feu',            img: 'imagenes/Vulcan Feu.jpg',               precio: 34990  },
  { nombre: 'Mandarin Sky',          img: 'imagenes/mandarin sky.jpg',             precio: 34990  },
  { nombre: 'Valentino Born in Roma',img: 'imagenes/valentino born in roma.jpg',   precio: 124990 },
  { nombre: 'Afnan 9 PM',            img: 'imagenes/afnan 9 pm.jpg',              precio: 26990  },
];

export default function Productos({ onAgregarCarrito }) {
  return (
    <main className="productos-main" id="productos">
      <h1>Perfumes destacados</h1>
      <section className="grid">
        {productos.map((p) => (
          <article className="card" key={p.nombre}>
            <figure className="card-figure">
              <img src={p.img} alt={p.nombre} />
            </figure>
            <div>{p.nombre}</div>
            <div className="price">${p.precio.toLocaleString('es-CL')} CLP</div>
            <button className="buy" onClick={() => onAgregarCarrito(p.nombre, p.precio)}>
              Comprar
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}
