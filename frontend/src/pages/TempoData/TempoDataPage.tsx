import * as React from "react";

/** ===========================
 *  Tipos
 *  =========================== */
type Category = "incendios" | "smog" | "tormenta";

type TempoMetric = { name: string; value: string; note?: string; tone?: "danger" | "info" | "ok" };
type TempoStat = { label: string; value: string };
type TempoEvent = {
  id: string;
  category: Category;
  title: string;
  date: string;
  location: string;
  alert?: string;
  coverAlt?: string;
  beforeImgUrl?: string;
  beforeAlt?: string;
  duringImgUrl?: string;
  duringAlt?: string;
  afterImgUrl?: string;
  afterAlt?: string;
  summary: string;
  metrics: TempoMetric[];
  stats: TempoStat[];
};

/** ===========================
 *  Imagen por categoría (cover)
 *  =========================== */
const CATEGORY_IMAGE: Record<Category, { url: string; alt: string; credit: string }> = {
  incendios: {
    url: "https://modis.gsfc.nasa.gov/gallery/images/image08272023_250m.jpg",
    alt: "Humo de incendios en el norte de California visto por MODIS (Terra).",
    credit: "NASA/MODIS",
  },
  smog: {
    url: "https://upload.wikimedia.org/wikipedia/commons/c/c4/Img0253Los_Angeles_Smog.JPG",
    alt: "Skyline de Los Ángeles con smog visible desde la I-10.",
    credit: "Hydrogen Iodide (CC BY-SA 3.0) / Wikimedia Commons",
  },
  tormenta: {
    url: "https://eoimages.gsfc.nasa.gov/images/imagerecords/154000/154363/cafallowdust_tmo_20211011_lrg.jpg",
    alt: "Plumas de polvo en el Valle Central de California (vista satelital).",
    credit: "NASA Earth Observatory",
  },
} as const;

/** ===========================
 *  Datos base (1 evento por categoría)
 *  (Evita Pinterest por hotlink). Puedes usar locales en /public/tempo/
 *  =========================== */
const tempoEvents: TempoEvent[] = [
  {
    id: "ca-fire-2023",
    category: "incendios",
    title: "Incendios Forestales en California",
    date: "15 de Agosto, 2023",
    location: "Norte de California",
    alert: "AQI subió de 45 a 285 en 24 horas",
    beforeImgUrl: "/tempo/california-before.jpg", // coloca archivo local o reemplaza por Unsplash/NASA
    beforeAlt: "Norte de California con cielo despejado antes del incendio.",
    duringImgUrl: "https://modis.gsfc.nasa.gov/gallery/images/image08272023_250m.jpg",
    duringAlt: "Nube de humo cubriendo el norte de California (imagen satelital).",
    afterImgUrl: "/tempo/california-after.jpg", // coloca archivo local
    afterAlt: "Zona afectada tras el incendio con áreas quemadas y regeneración inicial.",
    summary:
      "Los incendios forestales liberaron partículas finas (PM2.5) que degradaron rápidamente la calidad del aire. El penacho de humo se extendió por cientos de kilómetros, elevando el riesgo para poblaciones sensibles.",
    metrics: [
      { name: "PM2.5", value: "Incremento del 500%", tone: "danger" },
      { name: "NO₂", value: "Incremento del 200%", tone: "danger" },
      { name: "CO", value: "Incremento del 800%", tone: "danger" },
    ],
    stats: [
      { label: "Área afectada", value: "500,000 km²" },
      { label: "Personas afectadas", value: "15 millones" },
    ],
  },
  {
    id: "la-smog-2023",
    category: "smog",
    title: "Episodio de Smog en Los Ángeles",
    date: "8 de Septiembre, 2023",
    location: "Los Ángeles, California",
    alert: "Niveles de ozono excedieron estándares",
    // Usa locales o Unsplash/Wikimedia:
    beforeImgUrl:
      "https://images.unsplash.com/photo-1505164294036-2f8ac84b10be?q=80&w=1600&auto=format&fit=crop", // LA skyline cielo claro
    beforeAlt: "Skyline de Los Ángeles con cielo despejado antes del episodio de smog.",
    duringImgUrl: "https://upload.wikimedia.org/wikipedia/commons/c/c4/Img0253Los_Angeles_Smog.JPG",
    duringAlt: "Skyline de Los Ángeles con visibilidad reducida por smog.",
    afterImgUrl:
      "https://images.unsplash.com/photo-1521336575822-6da63fb45455?q=80&w=1600&auto=format&fit=crop", // LA limpio post
    afterAlt: "Cielo más claro sobre Los Ángeles después del episodio.",
    summary:
      "Condiciones meteorológicas y emisiones locales elevaron el ozono troposférico, reduciendo la visibilidad y afectando la salud respiratoria. Se recomendó limitar actividades al aire libre.",
    metrics: [
      { name: "O₃ (ozono)", value: "Excede el estándar", tone: "danger" },
      { name: "NO₂", value: "Alto en horas pico", tone: "info" },
      { name: "Visibilidad", value: "Reducción notable", tone: "info" },
    ],
    stats: [
      { label: "Horas en nivel no saludable", value: "6–8 h" },
      { label: "Población expuesta", value: "12–13 millones" },
    ],
  },
  {
    id: "central-valley-dust",
    category: "tormenta",
    title: "Tormenta de Polvo en el Valle Central",
    date: "Octubre, 2021 (referencial)",
    location: "Valle Central, California",
    alert: "Reducción de visibilidad y aumento de PM10",
    beforeImgUrl:
      "https://images.unsplash.com/photo-1519608425089-7f3bfa6f6bb8?q=80&w=1600&auto=format&fit=crop", // valle despejado (representativo)
    beforeAlt: "Valle Central con cielo claro antes de la tormenta de polvo.",
    duringImgUrl:
      "https://eoimages.gsfc.nasa.gov/images/imagerecords/154000/154363/cafallowdust_tmo_20211011_lrg.jpg",
    duringAlt: "Plumas de polvo desplazándose sobre el Valle Central.",
    afterImgUrl:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1600&auto=format&fit=crop",
    afterAlt: "Cielo más despejado tras asentarse el polvo.",
    summary:
      "Vientos fuertes elevaron polvo de suelos secos y zonas agrícolas, elevando PM10 y afectando el tránsito. El polvo disminuyó tras el cambio de condiciones.",
    metrics: [
      { name: "PM10", value: "Pico elevado", tone: "danger" },
      { name: "Visibilidad", value: "Disminución severa", tone: "danger" },
      { name: "Duración", value: "Horas", tone: "info" },
    ],
    stats: [
      { label: "Municipios afectados", value: "10+" },
      { label: "Tramos con alerta vial", value: "Múltiples" },
    ],
  },
];

/** ===========================
 *  Utilidades
 *  =========================== */
const classNames = (...xs: Array<string | false | undefined>) => xs.filter(Boolean).join(" ");

/** Fallback de imagen con placeholder si falla la carga (y re-monta con key) */
const SafeImg: React.FC<{
  src?: string;
  alt: string;
  className?: string;
  aspect?: string; // e.g. "aspect-video" o "aspect-[16/9]"
}> = ({ src, alt, className, aspect = "aspect-[16/9]" }) => {
  const [err, setErr] = React.useState(false);
  if (!src || err) {
    return (
      <div
        className={classNames(
          aspect,
          "w-full grid place-items-center rounded-xl bg-white/5 border border-white/10 text-slate-400 text-xs",
          className
        )}
        aria-label={alt}
        role="img"
      >
        Imagen no disponible
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      onError={() => setErr(true)}
      className={classNames(aspect, "w-full h-full object-cover rounded-xl border border-white/10", className)}
      loading="lazy"
      referrerPolicy="no-referrer"
      crossOrigin="anonymous"
    />
  );
};

/** Pill para métricas */
const MetricPill: React.FC<{ m: TempoMetric }> = ({ m }) => {
  const tone =
    m.tone === "danger"
      ? "bg-rose-500/10 text-rose-300 border-rose-400/20"
      : m.tone === "ok"
      ? "bg-emerald-500/10 text-emerald-300 border-emerald-400/20"
      : "bg-white/5 text-slate-200 border-white/10";
  return (
    <div className={classNames("rounded-xl px-4 py-3 border text-sm", tone)}>
      <span className="font-semibold">{m.name}: </span>
      <span>{m.value}</span>
      {m.note ? <span className="text-slate-400"> — {m.note}</span> : null}
    </div>
  );
};

/** Tarjeta genérica */
const Card: React.FC<React.PropsWithChildren<{ title?: string; className?: string; subtitle?: string }>> = ({
  title,
  subtitle,
  className,
  children,
}) => (
  <section
    className={classNames(
      "rounded-2xl border border-white/10 bg-slate-900/60 shadow-xl backdrop-blur p-6 md:p-7",
      className
    )}
  >
    {title ? <h3 className="text-xl md:text-2xl font-semibold text-white">{title}</h3> : null}
    {subtitle ? <p className="mt-1 text-sm text-slate-400">{subtitle}</p> : null}
    <div className={title || subtitle ? "mt-4" : ""}>{children}</div>
  </section>
);

/** ===========================
 *  Página principal
 *  =========================== */
export default function TempoDataPage() {
  const [selectedCategory, setSelectedCategory] = React.useState<Category>("incendios");
  const [selectedEventIndex, setSelectedEventIndex] = React.useState(0);

  // Resetear el índice del evento al cambiar de categoría
  React.useEffect(() => {
    setSelectedEventIndex(0);
  }, [selectedCategory]);

  const eventsByCategory = React.useMemo(
    () =>
      tempoEvents.reduce<Record<Category, TempoEvent[]>>(
        (acc, ev) => {
          acc[ev.category].push(ev);
          return acc;
        },
        { incendios: [], smog: [], tormenta: [] }
      ),
    []
  );

  const currentEventList = eventsByCategory[selectedCategory];
  const currentEvent: TempoEvent | undefined = currentEventList?.[selectedEventIndex];

  const cover = CATEGORY_IMAGE[selectedCategory];

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      {/* Header */}
      <header className="mx-auto max-w-7xl px-4 md:px-6 py-10 md:py-14 text-center space-y-3">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Explorando la Ciencia</h1>
        <p className="text-slate-300 max-w-2xl mx-auto">
          Conecta los datos de contaminación con eventos del mundo real usando una vista clara, amigable y
          responsiva.
        </p>
      </header>

      {/* Grid principal */}
      <div className="mx-auto max-w-7xl px-4 md:px-6 pb-12 grid gap-6 lg:grid-cols-3">
        {/* Columna izquierda */}
        <div className="space-y-6">
          <Card title="🛰️ Satélite TEMPO" subtitle="Órbita geoestacionaria a 35,786 km">
            <SafeImg
              key="orbita"
              src="/tempo/orbita-placeholder.jpg" // opcional: local
              alt="Visualización de la órbita del satélite TEMPO."
              aspect="aspect-[16/9]"
            />
            <div className="mt-4">
              <button
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-white/10 hover:bg-white/15 transition text-sm"
                type="button"
                onClick={() => alert("Demo: mostrar órbita (placeholder)")}
              >
                ▶ Ver órbita
              </button>
            </div>
          </Card>

          <Card title="📡 La Misión TEMPO">
            <ul className="space-y-3 text-slate-300">
              <li className="flex items-start gap-3">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/5">🌎</span>
                <div>
                  <p className="font-medium text-slate-200">Cobertura completa</p>
                  <p className="text-sm">Monitorea toda Norteamérica cada hora.</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/5">🔍</span>
                <div>
                  <p className="font-medium text-slate-200">Resolución ultra alta</p>
                  <p className="text-sm">Detecta contaminación a nivel de barrio.</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/5">⚡</span>
                <div>
                  <p className="font-medium text-slate-200">Datos cercanos al tiempo real</p>
                  <p className="text-sm">Información disponible en pocas horas.</p>
                </div>
              </li>
            </ul>
          </Card>
        </div>

        {/* Panel derecho (col-span-2) */}
        <div className="lg:col-span-2 space-y-6">
          <Card title="Eventos Reales Capturados por TEMPO">
            {/* Chips de categoría */}
            <div className="flex flex-wrap gap-2">
              {([
                { key: "incendios", label: "Incendios Forestales" },
                { key: "smog", label: "Episodio de smog" },
                { key: "tormenta", label: "Tormenta de polvo" },
              ] as const).map((c) => {
                const active = selectedCategory === (c.key as Category);
                return (
                  <button
                    key={c.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedCategory(c.key as Category);
                      setSelectedEventIndex(0);
                    }}
                    className={classNames(
                      "inline-flex items-center rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
                      active
                        ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30"
                        : "text-slate-200 hover:bg-white/5 border-white/10"
                    )}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>

            {/* Cover por categoría (re-monta con key) */}
            <div className="mt-4">
              <SafeImg
                key={`cover-${selectedCategory}`}
                src={cover.url}
                alt={cover.alt}
                className="rounded-xl"
              />
              <p className="mt-2 text-xs text-slate-400">{cover.credit}</p>
            </div>

            {/* Contenido del evento */}
            {!!currentEvent && (
              <div className="mt-6 space-y-5">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                  <div>
                    <h4 className="text-lg md:text-xl font-semibold text-white">{currentEvent.title}</h4>
                    <p className="text-sm text-slate-400">
                      {currentEvent.date} · {currentEvent.location}
                    </p>
                  </div>
                  {currentEvent.alert && (
                    <div className="inline-flex items-center rounded-full bg-rose-500/15 text-rose-300 border border-rose-400/20 px-3 py-1 text-sm">
                      {currentEvent.alert}
                    </div>
                  )}
                </div>

                {/* Galería Antes / Durante / Después (re-monta con key) */}
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <p className="text-xs text-slate-400 mb-2">
                      Antes del evento — <span className="text-slate-300">Aire limpio</span>
                    </p>
                    <SafeImg
                      key={`before-${currentEvent.id}`}
                      src={currentEvent.beforeImgUrl}
                      alt={currentEvent.beforeAlt || "Antes del evento"}
                    />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-2">
                      Durante el evento — <span className="text-slate-300">Contaminado</span>
                    </p>
                    <SafeImg
                      key={`during-${currentEvent.id}`}
                      src={currentEvent.duringImgUrl}
                      alt={currentEvent.duringAlt || "Durante del evento"}
                    />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-2">Después</p>
                    <SafeImg
                      key={`after-${currentEvent.id}`}
                      src={currentEvent.afterImgUrl}
                      alt={currentEvent.afterAlt || "Después del evento"}
                    />
                  </div>
                </div>

                {/* Resumen */}
                <p className="text-slate-300">{currentEvent.summary}</p>

                {/* Métricas */}
                <div className="grid gap-3 md:grid-cols-3">
                  {currentEvent.metrics.map((m, idx) => (
                    <MetricPill key={`${currentEvent.id}-m-${idx}`} m={m} />
                  ))}
                </div>

                {/* Stats grandes */}
                <div className="grid gap-4 md:grid-cols-2">
                  {currentEvent.stats.map((s, idx) => (
                    <div
                      key={`${currentEvent.id}-s-${idx}`}
                      className="rounded-2xl px-6 py-5 bg-white/[0.04] border border-white/10"
                    >
                      <p className="text-sm text-slate-400">{s.label}</p>
                      <p className="text-3xl md:text-4xl font-bold text-white">{s.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Sección inferior */}
          <Card title="¿Cómo funciona todo esto?">
            <div className="grid gap-4 md:grid-cols-4">
              <Step icon="👁️" title="TEMPO observa" text="Sensores en órbita geoestacionaria detectan contaminantes." />
              <Step icon="🧠" title="Procesa los datos" text="Algoritmos convierten señales en concentraciones y mapas." />
              <Step icon="🗺️" title="Crea mapas" text="Se generan mapas por contaminante y por hora." />
              <Step icon="📲" title="Llega a ti" text="Información para decisiones y recomendaciones diarias." />
            </div>
            <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-sm text-slate-300">
                <span className="font-semibold text-white">El resultado: </span>
                una visión clara y accionable de la calidad del aire conectada con eventos reales.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </main>
  );
}

/** Paso de la sección “¿Cómo funciona?” */
const Step: React.FC<{ icon: string; title: string; text: string }> = ({ icon, title, text }) => (
  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
    <div className="flex items-center gap-2">
      <span className="text-base">{icon}</span>
      <p className="text-sm font-semibold text-white">{title}</p>
    </div>
    <p className="mt-2 text-sm text-slate-300">{text}</p>
  </div>
);
