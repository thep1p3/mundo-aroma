import { useState, useEffect, useRef, useCallback } from 'react';

const slides = [
  { img: 'imagenes/chanel-No-5-Parfum.jpg',    caption: 'Chanel No.5 — Elegancia atemporal' },
  { img: 'imagenes/sauvage dior.jpg',           caption: 'Sauvage Dior — Frescura salvaje' },
  { img: 'imagenes/valentino born in roma.jpg', caption: 'Valentino Born in Roma — Pasion italiana' },
  { img: 'imagenes/versage eros energy.jpg',    caption: 'Versace Eros Energy — Intensidad masculina' },
  { img: 'imagenes/212 vip.jpg',                caption: '212 VIP — Glamour nocturno' },
];

const PLACEHOLDER = 'https://via.placeholder.com/700x380/000000/d4af37?text=Fragancia';

export default function Carrusel() {
  const [index, setIndex] = useState(0);
  const intervalRef = useRef(null);

  const cambiar = useCallback((dir) =>
    setIndex((prev) => (prev + dir + slides.length) % slides.length), []);

  const iniciar = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => cambiar(1), 4000);
  }, [cambiar]);

  const detener = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    iniciar();
    return detener;
  }, [iniciar, detener]);

  return (
    <section className="carrusel-section" aria-label="Carrusel de fragancias destacadas">
      <h2 className="carrusel-titulo">Fragancias Destacadas</h2>

      <div
        className="carrusel-wrapper"
        onMouseEnter={detener}
        onMouseLeave={iniciar}
      >
        <div
          className="carrusel-track"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((s, i) => (
            <div className="carrusel-slide" key={i}>
              <img
                src={s.img}
                alt={s.caption}
                onError={(e) => { e.target.src = PLACEHOLDER; }}
              />
              <div className="carrusel-caption">{s.caption}</div>
            </div>
          ))}
        </div>

        <button className="carrusel-btn prev" onClick={() => cambiar(-1)} aria-label="Imagen anterior">←</button>
        <button className="carrusel-btn next" onClick={() => cambiar(1)}  aria-label="Imagen siguiente">→</button>
      </div>

      <div className="carrusel-dots">
        {slides.map((_, i) => (
          <button
            key={i}
            className={`dot${i === index ? ' active' : ''}`}
            onClick={() => setIndex(i)}
            aria-label={`Ir a slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
