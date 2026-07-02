# Arquitectura de la Aplicación — Mundo Aroma
**Asignatura:** Programación Front End - TI3031  
**Evaluación:** Sumativa N°3 — SPA con React  

---

## Descripción General

Mundo Aroma es una aplicación web SPA (Single Page Application) desarrollada
con **React + Vite**. Migrada desde una landing page en HTML/CSS/JS vanilla,
conservando toda su funcionalidad pero reorganizada en componentes funcionales
de React.

---

## Estructura de Archivos

```
mundo-aroma/
├── public/
│   └── imagenes/          ← Imágenes de perfumes (assets estáticos)
├── src/
│   ├── components/
│   │   ├── OfertasBanner.jsx
│   │   ├── Header.jsx
│   │   ├── CartPanel.jsx
│   │   ├── ModalLogin.jsx
│   │   ├── Carrusel.jsx
│   │   ├── Productos.jsx
│   │   ├── Formularios.jsx
│   │   └── Footer.jsx
│   ├── App.jsx             ← Componente raíz, gestiona estado global
│   ├── main.jsx            ← Punto de entrada React
│   └── index.css           ← Estilos globales
├── index.html
├── vite.config.js
└── package.json
```

---

## Árbol de Componentes

```
App.jsx  (estado global: carrito, usuario, modales, activeTab)
│
├── OfertasBanner.jsx       ← Banner animado de ofertas
├── Header.jsx              ← Navegación, sesión de usuario, ícono carrito
│     Props: cartCount, onOpenCart, onOpenLogin, onGoToForm,
│            usuario, onLogout
├── CartPanel.jsx           ← Panel lateral deslizante del carrito
│     Props: carrito, open, onClose, onEliminar
├── ModalLogin.jsx          ← Modal de inicio de sesión
│     Props: open, onClose, onLogin
├── Carrusel.jsx            ← Carrusel de imágenes con auto-avance
│     (sin props externas, maneja su propio estado)
├── Productos.jsx           ← Grilla de tarjetas de productos
│     Props: onAgregarCarrito
├── Formularios.jsx         ← Sección con 3 formularios en tabs
│     Props: activeTab, setActiveTab, onLogin
│     └── PanelInscripcion  ← Formulario de registro de usuarios
│     └── PanelLogin        ← Formulario de inicio de sesión (tab)
│     └── PanelContacto     ← Formulario de contacto
└── Footer.jsx              ← Pie de página
```

---

## Estado Global (App.jsx)

| Estado        | Tipo      | Descripción                                      |
|---------------|-----------|--------------------------------------------------|
| `carrito`     | Array     | Lista de productos agregados al carrito          |
| `cartOpen`    | Boolean   | Controla visibilidad del panel del carrito       |
| `loginOpen`   | Boolean   | Controla visibilidad del modal de login          |
| `usuario`     | String    | Nombre del usuario autenticado (null si no hay)  |
| `activeTab`   | String    | Tab activo en la sección de formularios          |

---

## Hooks Utilizados

| Hook        | Componente         | Uso                                               |
|-------------|--------------------|---------------------------------------------------|
| `useState`  | App, Carrusel,     | Manejo de estado local y global                   |
|             | Formularios,       |                                                   |
|             | ModalLogin         |                                                   |
| `useEffect` | App, Carrusel      | Restaurar sesión al cargar, auto-avance carrusel  |
| `useRef`    | Carrusel           | Almacenar referencia al intervalo sin re-render   |

---

## Flujo de Datos (Props)

El estado se gestiona de forma **top-down** (de padre a hijo):

```
App.jsx
  │
  ├─ carrito ──────────────────────► CartPanel (lectura + eliminar)
  ├─ carrito.length ───────────────► Header (contador ícono)
  ├─ usuario ──────────────────────► Header (mostrar nombre o botones)
  ├─ cartOpen / loginOpen ─────────► CartPanel / ModalLogin (visibilidad)
  ├─ agregarCarrito() ─────────────► Productos (handler de compra)
  ├─ handleLogin() ────────────────► ModalLogin, Formularios
  ├─ handleLogout() ───────────────► Header
  └─ activeTab / setActiveTab ─────► Formularios (tab activo)
```

---

## Componente Carrusel — Detalle

```jsx
// Estado: índice de la imagen activa
const [index, setIndex] = useState(0);

// Ref: referencia al intervalo para poder limpiarlo
const intervalRef = useRef(null);

// Función para cambiar imagen (dirección: +1 o -1)
const cambiar = (dir) =>
  setIndex((prev) => (prev + dir + slides.length) % slides.length);

// Efecto: inicia auto-avance al montar, lo limpia al desmontar
useEffect(() => {
  iniciar();
  return detener; // cleanup
}, []);
```
**Sin manipulación directa del DOM**: el desplazamiento visual se aplica
mediante `style={{ transform: translateX(-${index * 100}%) }}` en el track.

---

## Formularios Controlados — Detalle

Los tres formularios usan el hook interno `useForm` que centraliza:
- `valores`: objeto con el valor de cada campo
- `errores`: objeto con mensajes de error por campo
- `set(campo)`: función generadora de handlers onChange
- `reset()`: limpia valores y errores tras envío exitoso

Cada input sigue el patrón de **componente controlado**:
```jsx
<input
  id="reg-email"
  type="email"
  value={valores.email}        // React controla el valor
  onChange={set('email')}      // Actualiza estado en cada tecla
/>
<label htmlFor="reg-email">   // htmlFor vincula label con input
  Correo electrónico
</label>
```

---

## Prácticas de Seguridad Aplicadas

1. **Prevención XSS**: React escapa automáticamente todo contenido
   insertado via JSX. No se usa `dangerouslySetInnerHTML`.
2. **Validación de campos vacíos**: `trim()` antes de cada validación.
3. **Validación de formato email**: regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
4. **Sin manipulación directa del DOM**: no se usa `document.getElementById`
   para leer valores, todo pasa por estado de React.
5. **Sanitización**: los datos del usuario nunca se concatenan en HTML.

