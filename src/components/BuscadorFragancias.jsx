import { useState, useEffect, useCallback, useRef } from 'react';

const API_BASE = 'https://api.fragella.com/api/v1/fragrances';
const API_KEY  = import.meta.env.VITE_FRAGELLA_KEY || '';
const PAGE_SIZE = 12;

const GENEROS = ['Todos', 'men', 'women', 'unisex'];
const GENERO_LABEL = { Todos: 'Todos', men: 'Hombre', women: 'Mujer', unisex: 'Unisex' };

// Caché en memoria compartida entre renders/componentes: evita repetir la
// misma consulta a la API mientras la pestaña siga abierta.
const cacheResultados = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutos

function claveCache(q, gen, pg) {
  return `${q.trim().toLowerCase()}|${gen}|${pg}`;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/* ─── Skeleton Card ─── */
function SkeletonCard() {
  return (
    <div className="api-card api-card--skeleton">
      <div className="api-card-img skeleton-pulse" />
      <div className="api-card-body">
        <div className="skeleton-line skeleton-line--title skeleton-pulse" />
        <div className="skeleton-line skeleton-line--sub skeleton-pulse" />
        <div className="skeleton-line skeleton-line--short skeleton-pulse" />
        <div className="skeleton-badges">
          <div className="skeleton-badge skeleton-pulse" />
          <div className="skeleton-badge skeleton-pulse" />
        </div>
      </div>
    </div>
  );
}

/* ─── Tarjeta de fragancia ─── */
function FraganciaCard({ item, onAgregarCarrito, onVerDetalle }) {
  const [imgSrc, setImgSrc] = useState(item['Image URL'] || item['Image URL Transparent'] || null);
  const fallbacks = [
    item['Image URL Transparent'],
    ...(item['Image Fallbacks'] || []),
    `https://via.placeholder.com/200x200/111111/d4af37?text=${encodeURIComponent(item.Name || '?')}`
  ].filter(Boolean);
  const fallbackIdx = useRef(0);

  function handleImgError() {
    const next = fallbacks[fallbackIdx.current++];
    if (next) setImgSrc(next);
  }

  const accords  = (item['Main Accords'] || []).slice(0, 3);
  const notes    = (item['General Notes'] || []).slice(0, 3);
  const rating   = parseFloat(item.rating) || 0;
  const stars    = '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
  const precio   = parseFloat(item.Price);

  return (
    <article
      className="api-card api-card--clickable"
      onClick={() => onVerDetalle && onVerDetalle(item)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' && onVerDetalle) onVerDetalle(item); }}
    >
      <div className="api-card-img-wrap">
        {imgSrc
          ? <img src={imgSrc} alt={item.Name} onError={handleImgError} />
          : <div className="api-card-img-placeholder">🌸</div>
        }
        {item.OilType && <span className="api-badge-oiltype">{item.OilType}</span>}
        {item.Popularity === 'High' && <span className="api-badge-popular">Popular</span>}
      </div>

      <div className="api-card-body">
        <p className="api-card-brand">{item.Brand || 'Marca desconocida'}</p>
        <h3 className="api-card-name">{item.Name}</h3>

        <div className="api-card-meta">
          <span className="api-card-stars" title={`Rating: ${rating}/5`}>{stars}</span>
          {item.Year && <span className="api-card-year">{item.Year}</span>}
          {item.Country && <span className="api-card-country">🌍 {item.Country}</span>}
        </div>

        {accords.length > 0 && (
          <div className="api-card-accords">
            {accords.map(a => <span key={a} className="api-accord-tag">{a}</span>)}
          </div>
        )}

        {notes.length > 0 && (
          <p className="api-card-notes">
            <span className="api-notes-label">Notas:</span> {notes.join(', ')}
          </p>
        )}

        <div className="api-card-footer">
          {!isNaN(precio) && precio > 0 && (
            <span className="api-card-price">${precio.toFixed(2)} USD</span>
          )}
          {onAgregarCarrito && (
            <button
              className="api-card-btn"
              onClick={(e) => {
                e.stopPropagation();
                onAgregarCarrito(item.Name, Math.round(precio * 950) || 49990);
              }}
            >
              Agregar 🛒
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

/* ─── Modal de detalle de fragancia ─── */
function ModalDetalleFragancia({ item, onClose, onAgregarCarrito }) {
  const [imgSrc, setImgSrc] = useState(
    item['Image URL'] || item['Image URL Transparent'] || null
  );
  const fallbacks = [
    item['Image URL Transparent'],
    ...(item['Image Fallbacks'] || []),
    `https://via.placeholder.com/400x400/111111/d4af37?text=${encodeURIComponent(item.Name || '?')}`
  ].filter(Boolean);
  const fallbackIdx = useRef(0);

  function handleImgError() {
    const next = fallbacks[fallbackIdx.current++];
    if (next) setImgSrc(next);
  }

  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const rating  = parseFloat(item.rating) || 0;
  const stars   = '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
  const precio  = parseFloat(item.Price);

  const accords    = item['Main Accords'] || [];
  const notasTop   = item['Top Notes'] || item['TopNotes'] || [];
  const notasMedio = item['Middle Notes'] || item['MiddleNotes'] || item['Heart Notes'] || [];
  const notasBase  = item['Base Notes'] || item['BaseNotes'] || [];
  const notasGen   = (notasTop.length || notasMedio.length || notasBase.length)
    ? []
    : (item['General Notes'] || item['Notes'] || []);

  const genderLabel = { men: 'Hombre', women: 'Mujer', unisex: 'Unisex' }[item.Gender] || item.Gender;

  const detalles = [
    { label: 'Marca',            value: item.Brand },
    { label: 'Género',           value: genderLabel },
    { label: 'Año',              value: item.Year },
    { label: 'País',             value: item.Country },
    { label: 'Concentración',    value: item.Concentration },
    { label: 'Perfumista(s)',    value: Array.isArray(item.Perfumers) ? item.Perfumers.join(', ') : item.Perfumers },
    { label: 'Longevidad',       value: item.Longevity },
    { label: 'Estela (Sillage)', value: item.Sillage },
    { label: 'Temporada',        value: Array.isArray(item.Season) ? item.Season.join(', ') : item.Season },
    { label: 'Tipo de aceite',   value: item.OilType },
    { label: 'Popularidad',      value: item.Popularity },
  ].filter(d => d.value);

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="detalle-modal-box" onClick={(e) => e.stopPropagation()}>
        <button className="detalle-modal-close" onClick={onClose} aria-label="Cerrar">✕</button>

        <div className="detalle-modal-content">
          <div className="detalle-modal-img-wrap">
            {imgSrc
              ? <img src={imgSrc} alt={item.Name} onError={handleImgError} />
              : <div className="api-card-img-placeholder">🌸</div>
            }
          </div>

          <div className="detalle-modal-info">
            <p className="api-card-brand">{item.Brand || 'Marca desconocida'}</p>
            <h2 className="detalle-modal-nombre">{item.Name}</h2>

            <div className="api-card-meta">
              <span className="api-card-stars" title={`Rating: ${rating}/5`}>{stars}</span>
              <span>({rating.toFixed(1)}/5)</span>
            </div>

            {item.Description && (
              <p className="detalle-modal-desc">{item.Description}</p>
            )}

            {accords.length > 0 && (
              <>
                <h4 className="detalle-modal-subtitulo">Acordes principales</h4>
                <div className="api-card-accords">
                  {accords.map(a => <span key={a} className="api-accord-tag">{a}</span>)}
                </div>
              </>
            )}

            {notasGen.length > 0 && (
              <>
                <h4 className="detalle-modal-subtitulo">Notas</h4>
                <p className="api-card-notes">{notasGen.join(', ')}</p>
              </>
            )}

            {notasTop.length > 0 && (
              <>
                <h4 className="detalle-modal-subtitulo">Notas de salida</h4>
                <p className="api-card-notes">{notasTop.join(', ')}</p>
              </>
            )}
            {notasMedio.length > 0 && (
              <>
                <h4 className="detalle-modal-subtitulo">Notas de corazón</h4>
                <p className="api-card-notes">{notasMedio.join(', ')}</p>
              </>
            )}
            {notasBase.length > 0 && (
              <>
                <h4 className="detalle-modal-subtitulo">Notas de fondo</h4>
                <p className="api-card-notes">{notasBase.join(', ')}</p>
              </>
            )}

            {detalles.length > 0 && (
              <div className="detalle-modal-grid">
                {detalles.map(d => (
                  <div key={d.label} className="detalle-modal-item">
                    <span className="detalle-modal-item-label">{d.label}</span>
                    <span className="detalle-modal-item-value">{d.value}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="detalle-modal-footer">
              {!isNaN(precio) && precio > 0 && (
                <span className="api-card-price">${precio.toFixed(2)} USD</span>
              )}
              {onAgregarCarrito && (
                <button
                  className="api-card-btn"
                  onClick={() => {
                    onAgregarCarrito(item.Name, Math.round(precio * 950) || 49990);
                    onClose();
                  }}
                >
                  Agregar 🛒
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Componente principal ─── */
export default function BuscadorFragancias({ onAgregarCarrito }) {
  const [query,      setQuery]      = useState('');
  const [genero,     setGenero]     = useState('Todos');
  const [items,      setItems]      = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState(null);
  const [page,       setPage]       = useState(1);
  const [hasMore,    setHasMore]    = useState(true);
  const [seleccionado, setSeleccionado] = useState(null);

  const debounceRef = useRef(null);
  const abortRef = useRef(null);

  /* --- fetch con caché y reintento automático ante 429 --- */
  const fetchFragancias = useCallback(async (q, gen, pg) => {
    // Cancela cualquier petición anterior que siga en curso (evita
    // duplicados por StrictMode en dev y por escritura rápida)
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    // 1) ¿Ya tenemos este resultado en caché y sigue vigente?
    const key = claveCache(q, gen, pg);
    const cached = cacheResultados.get(key);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      if (pg === 1) setItems(cached.list);
      else setItems(prev => [...prev, ...cached.list]);
      setHasMore(cached.list.length === PAGE_SIZE);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    const params = new URLSearchParams({
      limit:  String(PAGE_SIZE),
      page:   String(pg),
      ...(q   ? { search: q }      : {}),
      ...(gen !== 'Todos' ? { gender: gen } : {}),
    });

    const headers = {};
    if (API_KEY) headers['x-api-key'] = API_KEY;

    const MAX_INTENTOS = 3;
    let intento = 0;

    try {
      while (true) {
        intento++;
        const res = await fetch(`${API_BASE}?${params}`, { headers, signal: controller.signal });

        if (res.status === 429) {
          if (intento >= MAX_INTENTOS) {
            throw new Error('Demasiadas solicitudes a la API (límite alcanzado). Espera un momento y vuelve a intentar.');
          }
          // Respeta el header Retry-After si la API lo envía; si no, backoff exponencial (1s, 2s, 4s...)
          const retryAfterHeader = parseFloat(res.headers.get('Retry-After'));
          const esperaMs = !isNaN(retryAfterHeader)
            ? retryAfterHeader * 1000
            : 1000 * 2 ** (intento - 1);
          await sleep(esperaMs);
          continue; // reintenta
        }

        if (!res.ok) {
          throw new Error(`Error ${res.status}: ${res.statusText}`);
        }

        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.results || data.data || []);

        cacheResultados.set(key, { list, timestamp: Date.now() });

        if (pg === 1) {
          setItems(list);
        } else {
          setItems(prev => [...prev, ...list]);
        }
        setHasMore(list.length === PAGE_SIZE);
        break;
      }
    } catch (e) {
      if (e.name === 'AbortError') return; // petición cancelada a propósito, ignorar
      setError(e.message || 'No se pudo conectar con la API de Fragella.');
    } finally {
      setLoading(false);
    }
  }, []);

  /* --- debounce search (700ms para no gatillar tantas peticiones) --- */
  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      fetchFragancias(query, genero, 1);
    }, 700);
    return () => clearTimeout(debounceRef.current);
  }, [query, genero, fetchFragancias]);

  function cargarMas() {
    const next = page + 1;
    setPage(next);
    fetchFragancias(query, genero, next);
  }

  const noKey = !API_KEY;

  return (
    <section className="buscador-section" id="explorador">
      <div className="buscador-inner">

        {/* Header */}
        <div className="buscador-header">
          <h2 className="buscador-titulo">Explorador de Fragancias</h2>
          <p className="buscador-sub">
            Más de 74,000 fragancias · Datos en tiempo real vía{' '}
            <a href="https://api.fragella.com" target="_blank" rel="noopener noreferrer">
              Fragella API
            </a>
          </p>
        </div>

        {/* Aviso sin API key */}
        {noKey && (
          <div className="buscador-nokey">
            <span>🔑</span>
            <div>
              <strong>API Key no configurada.</strong>{' '}
              Regístrate gratis en{' '}
              <a href="https://api.fragella.com" target="_blank" rel="noopener noreferrer">
                api.fragella.com
              </a>{' '}
              y agrega tu clave en <code>.env.local</code> como{' '}
              <code>VITE_FRAGELLA_KEY=tu_clave</code>.
            </div>
          </div>
        )}

        {/* Controles */}
        <div className="buscador-controles">
          <div className="buscador-search-wrap">
            <span className="buscador-search-icon">🔍</span>
            <input
              id="buscador-input"
              className="buscador-input"
              type="search"
              placeholder="Buscar fragancia... (ej: Sauvage, Aventus, Chanel)"
              value={query}
              onChange={e => { setQuery(e.target.value); setPage(1); }}
              autoComplete="off"
            />
          </div>

          <div className="buscador-filtros">
            {GENEROS.map(g => (
              <button
                key={g}
                className={`buscador-filtro-btn${genero === g ? ' active' : ''}`}
                onClick={() => { setGenero(g); setPage(1); }}
              >
                {GENERO_LABEL[g]}
              </button>
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="buscador-error">
            ⚠️ {error}
          </div>
        )}

        {/* Contador */}
        {!loading && !error && items.length > 0 && (
          <p className="buscador-count">
            Mostrando <strong>{items.length}</strong> resultados
            {query && <> para "<em>{query}</em>"</>}
          </p>
        )}

        {/* Grid */}
        <div className="api-grid">
          {items.map((item, i) => (
            <FraganciaCard
              key={item._id || item.Name + i}
              item={item}
              onAgregarCarrito={onAgregarCarrito}
              onVerDetalle={setSeleccionado}
            />
          ))}
          {loading && Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <SkeletonCard key={`sk-${i}`} />
          ))}
        </div>

        {/* Sin resultados */}
        {!loading && !error && items.length === 0 && (
          <div className="buscador-empty">
            <span>🌸</span>
            <p>No se encontraron fragancias{query ? ` para "${query}"` : ''}.</p>
          </div>
        )}

        {/* Cargar más */}
        {!loading && hasMore && items.length > 0 && (
          <div className="buscador-load-more">
            <button className="buscador-btn-more" onClick={cargarMas}>
              Cargar más fragancias ↓
            </button>
          </div>
        )}
      </div>

      {seleccionado && (
        <ModalDetalleFragancia
          item={seleccionado}
          onClose={() => setSeleccionado(null)}
          onAgregarCarrito={onAgregarCarrito}
        />
      )}
    </section>
  );
}
