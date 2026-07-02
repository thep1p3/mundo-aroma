const ofertas = [
  { img: 'imagenes/liquid brun.jpg',         label: 'LIQUID BRUN - 20% OFF' },
  { img: 'imagenes/mochino toy boy.jpg',      label: 'MOCHINO TOY BOY - HOT SALE' },
  { img: 'imagenes/versage eros energy.jpg',  label: 'VERSACE EROS ENERGY - ENVIO GRATIS' },
  { img: 'imagenes/khamrah qahwa.jpg',        label: 'KHAMRAH QAHWA - 20% OFF' },
  { img: 'imagenes/sauvage dior.jpg',         label: 'SAUVAGE DIOR - HOT SALE' },
  { img: 'imagenes/asad bourbon.jpg',         label: 'ASAD BOURBON - ENVIO GRATIS' },
];

// Duplicar para el efecto de desplazamiento continuo
const items = [...ofertas, ...ofertas];

export default function OfertasBanner() {
  return (
    <div className="ofertas-container">
      <div className="ofertas-wrapper">
        {items.map((o, i) => (
          <div className="oferta-item" key={i}>
            <img src={o.img} alt="" />
            <span>{o.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
