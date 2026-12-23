import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import portada from "@/assets/cervezas/portada-siete-olas.webp";
import portada1800 from "@/assets/cervezas/portada-1800.webp";
import portada1200 from "@/assets/cervezas/portada-1200.webp";
import portada800 from "@/assets/cervezas/portada-800.webp";
import arrecife900 from "@/assets/arrecife-900.webp";
import arrecife600 from "@/assets/arrecife-600.webp";
import ambiente1200 from "@/assets/ambiente-1200.webp";
import ambiente700 from "@/assets/ambiente-700.webp";
import olas from "@/assets/olas-textura.webp";
import logo from "@/assets/logo.webp";
import { beers } from "@/lib/cervezas";
import { BeerParade } from "@/components/BeerParade";
import { ArmaTuCaja } from "@/components/ArmaTuCaja";
import { guardarReserva, suscribirBoletin } from "@/lib/contacto";
import { AdelantoMenu } from "@/components/AdelantoMenu";
import { obtenerAjustesMenu } from "@/lib/menu-ajustes";
import { ENLACE_MENU } from "@/lib/menu";
import { useIdioma, type Idioma } from "@/lib/idioma";
import { SelectorIdioma } from "@/components/SelectorIdioma";
import { HORARIO, ahoraBogota, horasParaReservar } from "@/lib/horario";

export const Route = createFileRoute("/")({
  component: Home,
  // Precios, "Más pedidos" y agotados del menú (panel /admin → Menú)
  loader: () => obtenerAjustesMenu(),
  staleTime: 60_000,
  head: () => ({
    links: [{ rel: "canonical", href: "/" }],
  }),
});

const WHATSAPP_NUMBER = "573024866088";
const TELEFONO_VISIBLE = "+57 302 486 6088";
const CORREO = "cerveceriasieteolas@gmail.com";
const INSTAGRAM = "https://www.instagram.com/sieteolascerveceria/";
const FACEBOOK = "https://www.facebook.com/Losbueosmomentosnuncaterminan/";

const whatsapp = (texto: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`;

// Las cervezas (nombre, estilo, foto…) se editan en src/lib/cervezas.ts
// El horario se edita en src/lib/horario.ts

const SEDES = {
  principal: {
    es: "Sede principal",
    en: "Main location",
    direccion: "Calle 19 #4-12",
    maps: "https://maps.google.com/maps?daddr=Calle+19+%234-12+Santa+Marta+Colombia",
  },
  club: {
    es: "Club Siete Olas",
    en: "Club Siete Olas",
    direccion: "Calle 29b #8-20 Esquina",
    maps: "https://maps.google.com/maps?daddr=Calle+29b+%238-20+Santa+Marta+Colombia",
  },
} as const;
type Sede = keyof typeof SEDES;

// ─── Textos de la portada en español e inglés ───────────────────────────────
const T = {
  es: {
    nav: {
      cervezas: "Cervezas",
      tienda: "Tienda",
      cocina: "Cocina",
      menu: "Menú",
      experiencias: "Experiencias",
      franquicia: "Franquicia",
      visitanos: "Visítanos",
      reservar: "Reservar mesa",
      eventos: "Eventos",
      menuCompleto: "Menú completo",
      abrir: "Abrir menú",
      cerrar: "Cerrar menú",
      principal: "Navegación principal",
      whatsapp: "Escríbenos por WhatsApp",
      hola: "Hola Siete Olas, tengo una pregunta.",
    },
    hero: {
      lugar: "Santa Marta · Caribe Colombiano",
      titulo1: "Los buenos momentos",
      titulo2: "nunca terminan.",
      texto:
        "Siete olas, seis cervezas artesanales propias y el auténtico sabor del Caribe en cada plato. Aquí no vienes solo a comer: vienes a crear historias.",
      descubre: "Descubre nuestras cervezas →",
      alt: "Las siete cervezas artesanales de Siete Olas en fila sobre la barra: Inca Inca, Arrecife, Granate, Cinto, Chengue, Neguanje y Gayraca",
    },
    historia: {
      tag: "Nuestra historia",
      titulo1: "Siete olas.",
      titulo2: "Un mismo mar.",
      p1: "En Cervecería Siete Olas creemos que cada cerveza cuenta una historia. Nacimos en Santa Marta, donde el mar Caribe se encuentra con la Sierra Nevada, inspirados por la riqueza natural y cultural de nuestra tierra para crear cervezas artesanales con identidad propia.",
      p2: "Cocinamos con producto local, servimos con calma y creemos que el mejor maridaje siempre es la buena compañía.",
      datos: [
        ["6", "Estilos propios"],
        ["5.0★", "Tripadvisor"],
        ["100%", "Artesanal"],
      ],
      alt: "Botella de Agua tratada Arrecife, agua purificada y mineralizada con minerales esenciales para la salud, en botella de vidrio de 500ml",
    },
    cervezas: {
      tag: "La carta",
      titulo1: "Seis cervezas.",
      titulo2: "La esencia más pura del sabor caribeño.",
      texto:
        "Pequeños lotes, gran carácter. Cerveza artesanal recién salida de nuestra sala de cocción, sin filtros ni atajos. Caribe en estado puro.",
    },
    experiencias: {
      tag: "Experiencias",
      titulo1: "Vive la cerveza",
      titulo2: "desde adentro.",
      rendimiento: "Rendimiento por barril: 70 vasos de 14 oz.",
      incluye: [
        "Transporte y logística",
        "Vasos de 14 oz",
        "Mobiliario incluido",
      ],
      mensaje: (asunto: string) =>
        `Hola Siete Olas, me interesa: ${asunto}. ¿Me pueden dar más información y confirmar disponibilidad?`,
      items: [
        {
          tag: "Cursos",
          title: "Domina el arte de la cerveza artesanal",
          desc: "Talleres prácticos donde vivirás el proceso de principio a fin: molienda, cocción, fermentación y cata. No necesitas experiencia, solo ganas de aprender.",
          cta: "Quiero inscribirme al curso",
          subject: "Curso de elaboración de cerveza",
        },
        {
          tag: "Tour",
          title: "Visita nuestra planta",
          desc: "Recorre nuestra sala de cocción y bodega de fermentación en Santa Marta en un tour guiado, con cata de las seis cervezas al finalizar.",
          cta: "Reservar visita a la planta",
          subject: "Visita guiada a la planta",
        },
        {
          tag: "Eventos",
          title: "Nuestra cerveza en tu evento",
          desc: "Organiza un evento con nosotros y disfruta de nuestra selección de cervezas artesanales y del servicio de catering.",
          cta: "Solicitar información",
          subject: "Servicio de catering para eventos",
        },
        {
          tag: "Stand 01",
          title: "Stand con una persona",
          desc: "Llevamos nuestra cerveza artesanal de barril y una persona para atender el stand en tu evento.",
          extra: ["1 persona para atender el stand", "2 barriles de cerveza"],
          price: "$2.000.000",
          cta: "Cotizar este stand",
          subject: "Stand 01 con una persona",
        },
        {
          tag: "Stand 02",
          title: "Stand de autoservicio",
          desc: "Tus invitados pueden servirse nuestra cerveza artesanal de barril durante el evento.",
          extra: ["2 barriles de cerveza"],
          price: "$2.200.000",
          cta: "Cotizar este stand",
          subject: "Stand 02 de autoservicio",
        },
        {
          tag: "Stand 03",
          title: "Barra Siete Olas",
          desc: "Una barra de cerveza artesanal de barril con dos personas para atender a tus invitados.",
          extra: ["2 personas para atender la barra", "3 barriles de cerveza"],
          price: "$3.500.000",
          cta: "Cotizar esta barra",
          subject: "Stand 03 Barra Siete Olas",
        },
      ],
    },
    franquicia: {
      tag: "Franquicia · Marca propia · Distribución",
      titulo1: "¿Quieres crear",
      titulo2: "tu propia cerveza?",
      texto:
        "Impulsamos tu proyecto cervecero. Aliados estratégicos para emprendedores, restaurantes y marcas que desean operar una franquicia Siete Olas o crear su propia cerveza artesanal con todo nuestro respaldo técnico. Cuéntanos tu idea y construyamos el siguiente paso juntos.",
      mensaje:
        "Hola Siete Olas, me interesa la franquicia / crear mi propia cerveza. ¿Podemos conversar?",
      whatsapp: "Contactar por WhatsApp",
      correo: "Escribir por correo",
      asuntoCorreo: "Interés en franquicia Siete Olas",
      distTitulo: "¿Tienes un bar, tienda o restaurante?",
      distTexto:
        "Ofrece nuestras cervezas a tus clientes. Escríbenos y te contamos cómo.",
      distBoton: "Quiero distribuir Siete Olas",
      distMensaje:
        "Hola Siete Olas, tengo un negocio y me interesa distribuir sus cervezas. ¿Me dan información?",
    },
    visita: {
      tag: "Visítanos",
      titulo1: "Un rincón del Caribe",
      titulo2: "para quedarse.",
      texto:
        "Luces cálidas, música que abraza y el aroma inconfundible de la cerveza recién servida. Nuestros espacios en Santa Marta están pensados para que la tarde se estire hasta la noche sin darte cuenta.",
      rasgos: [
        "Cerveza en tanque",
        "Terraza abierta",
        "Eventos privados",
        "Música en vivo",
        "Grupos y celebraciones",
        "Ambiente fresco",
      ],
      frase: "“Los buenos momentos nunca terminan.”",
      altAmbiente:
        "Ambiente interior de Siete Olas Cervecería con luces cálidas",
      resenasTitulo: "5.0 sobre 5.0 en Tripadvisor",
      resenas: [
        "Sin duda, de las mejores experiencias en Santa Marta. Seis estilos bien logrados, cada uno con un sabor único. Se nota el cuidado y la calidad en cada detalle.",
        "La comida es otro nivel. Todo está pensado para hacer un maridaje perfecto: hamburguesas, picadas y alitas deliciosas y abundantes.",
        "Ambiente súper agradable, ideal para ir con amigos, relajarse y disfrutar. Un lugar al que volvería sin pensarlo.",
      ],
      autor: "Reseña en Tripadvisor",
      traducida: "",
      comoLlegar: "Cómo llegar →",
      reservarAqui: "Reservar aquí",
      ciudad: "Santa Marta, Magdalena",
      horario: "Horario",
      cerrado: "Cerrado",
      notaHorario:
        "Para grupos de más de 6 personas, reserva con al menos 24 horas de anticipación.",
      telefono: "Teléfono",
      correo: "Correo",
      redes: "Redes",
    },
    reserva: {
      tag: "Reserva",
      titulo: "Reserva tu mesa",
      intro: "Elige la sede, el día y la hora. Te confirmamos por WhatsApp.",
      sede: "Sede",
      nombre: "Nombre completo",
      nombrePh: "Tu nombre",
      telefono: "Celular",
      fecha: "Fecha",
      hora: "Hora",
      cerradoDia: "Ese día estamos cerrados. Elige otra fecha.",
      sinHoras: "Ya no hay horas disponibles hoy. Elige otra fecha.",
      personas: "Personas",
      persona: ["persona", "personas"],
      ocasion: "Ocasión (opcional)",
      ocasionPh: "Cumpleaños, aniversario, cena de trabajo…",
      notas: "Notas (opcional)",
      notasPh: "Alergias, ubicación preferida, silla para bebé…",
      grupo:
        "Para grupos de más de 6 personas te pedimos reservar con 24 horas de anticipación. Igual envíala y te respondemos lo antes posible.",
      enviar: "Solicitar reserva",
      enviando: "Enviando…",
      cerrar: "Cerrar",
      listoTag: "Solicitud recibida",
      listoTitulo: "¡Casi listo!",
      listoTexto:
        "Envíanos el mensaje por WhatsApp para confirmar tu reserva. Te respondemos lo antes posible.",
      confirmarWa: "Confirmar por WhatsApp",
      calendario: "Agregar a mi calendario",
      volver: "Cambiar datos",
      notaConfirmacion: "La reserva queda confirmada cuando te respondamos.",
      errorGenerico: "No pudimos enviar la solicitud. Intenta de nuevo.",
    },
    boletin: {
      titulo: "Lanzamientos y eventos en tu correo",
      correo: "Correo",
      boton: "Suscribirme",
      enviando: "Enviando…",
      listo: "¡Listo! Te escribiremos con lanzamientos y eventos.",
      acepto:
        "Soy mayor de 18 años y autorizo a Siete Olas a usar mi correo para enviarme novedades (Ley 1581 de 2012). Puedo darme de baja cuando quiera.",
    },
    pie: "Beba con moderación.",
  },
  en: {
    nav: {
      cervezas: "Beers",
      tienda: "Shop",
      cocina: "Kitchen",
      menu: "Menu",
      experiencias: "Experiences",
      franquicia: "Franchise",
      visitanos: "Visit us",
      reservar: "Book a table",
      eventos: "Events",
      menuCompleto: "Full menu",
      abrir: "Open menu",
      cerrar: "Close menu",
      principal: "Main navigation",
      whatsapp: "Message us on WhatsApp",
      hola: "Hi Siete Olas, I have a question.",
    },
    hero: {
      lugar: "Santa Marta · Colombian Caribbean",
      titulo1: "Good times",
      titulo2: "never end.",
      texto:
        "Seven waves, six craft beers brewed in-house and the true taste of the Caribbean in every dish. You don't just come here to eat: you come to make memories.",
      descubre: "Discover our beers →",
      alt: "The seven Siete Olas craft beers lined up on the bar: Inca Inca, Arrecife, Granate, Cinto, Chengue, Neguanje and Gayraca",
    },
    historia: {
      tag: "Our story",
      titulo1: "Seven waves.",
      titulo2: "One sea.",
      p1: "At Cervecería Siete Olas we believe every beer tells a story. We were born in Santa Marta, where the Caribbean Sea meets the Sierra Nevada, inspired by the natural and cultural richness of our land to brew craft beers with their own identity.",
      p2: "We cook with local produce, serve without rushing and believe the best pairing is always good company.",
      datos: [
        ["6", "House styles"],
        ["5.0★", "Tripadvisor"],
        ["100%", "Craft"],
      ],
      alt: "A 500 ml glass bottle of Arrecife purified, mineralized water",
    },
    cervezas: {
      tag: "Our beers",
      titulo1: "Six beers.",
      titulo2: "The purest taste of the Caribbean.",
      texto:
        "Small batches, big character. Craft beer straight from our brewhouse, unfiltered and with no shortcuts. The Caribbean in a glass.",
    },
    experiencias: {
      tag: "Experiences",
      titulo1: "Live beer",
      titulo2: "from the inside.",
      rendimiento: "Each keg pours about 70 glasses of 14 oz.",
      incluye: ["Transport and setup", "14 oz glasses", "Furniture included"],
      mensaje: (asunto: string) =>
        `Hi Siete Olas, I'm interested in: ${asunto}. Could you send me more information and confirm availability?`,
      items: [
        {
          tag: "Courses",
          title: "Master the art of craft beer",
          desc: "Hands-on workshops where you'll go through the whole process: milling, brewing, fermentation and tasting. No experience needed, just curiosity.",
          cta: "Sign me up for the course",
          subject: "Brewing course",
        },
        {
          tag: "Tour",
          title: "Visit our brewery",
          desc: "A guided tour of our brewhouse and fermentation cellar in Santa Marta, ending with a tasting of all six beers.",
          cta: "Book a brewery tour",
          subject: "Guided brewery tour",
        },
        {
          tag: "Events",
          title: "Our beer at your event",
          desc: "Host your event with us and enjoy our craft beer selection and catering service.",
          cta: "Ask for information",
          subject: "Event catering",
        },
        {
          tag: "Stand 01",
          title: "Stand with a server",
          desc: "We bring our draft craft beer and one person to run the stand at your event.",
          extra: ["1 person to run the stand", "2 kegs of beer"],
          price: "$2.000.000",
          cta: "Get a quote for this stand",
          subject: "Stand 01 with one server",
        },
        {
          tag: "Stand 02",
          title: "Self-service stand",
          desc: "Your guests pour our draft craft beer themselves during the event.",
          extra: ["2 kegs of beer"],
          price: "$2.200.000",
          cta: "Get a quote for this stand",
          subject: "Stand 02 self-service",
        },
        {
          tag: "Stand 03",
          title: "Siete Olas bar",
          desc: "A draft craft beer bar with two people to serve your guests.",
          extra: ["2 people to run the bar", "3 kegs of beer"],
          price: "$3.500.000",
          cta: "Get a quote for this bar",
          subject: "Stand 03 Siete Olas bar",
        },
      ],
    },
    franquicia: {
      tag: "Franchise · Private label · Distribution",
      titulo1: "Want to brew",
      titulo2: "your own beer?",
      texto:
        "We power your brewing project. Strategic partners for entrepreneurs, restaurants and brands that want to run a Siete Olas franchise or create their own craft beer with our full technical support. Tell us your idea and let's take the next step together.",
      mensaje:
        "Hi Siete Olas, I'm interested in the franchise / creating my own beer. Can we talk?",
      whatsapp: "Message us on WhatsApp",
      correo: "Send an email",
      asuntoCorreo: "Siete Olas franchise inquiry",
      distTitulo: "Do you run a bar, shop or restaurant?",
      distTexto:
        "Offer our beers to your customers. Write to us and we'll tell you how.",
      distBoton: "I want to sell Siete Olas",
      distMensaje:
        "Hi Siete Olas, I run a business and I'm interested in selling your beers. Could you send me information?",
    },
    visita: {
      tag: "Visit us",
      titulo1: "A corner of the Caribbean",
      titulo2: "made for staying.",
      texto:
        "Warm lights, music that wraps around you and the unmistakable smell of freshly poured beer. Our places in Santa Marta are made for afternoons that stretch into the night.",
      rasgos: [
        "Beer from the tank",
        "Open terrace",
        "Private events",
        "Live music",
        "Groups and celebrations",
        "Cool, breezy space",
      ],
      frase: "“Good times never end.”",
      altAmbiente: "Inside Siete Olas brewery with warm lights",
      resenasTitulo: "5.0 out of 5.0 on Tripadvisor",
      resenas: [
        "Without a doubt one of the best experiences in Santa Marta. Six well-crafted styles, each with a unique flavor. You can tell the care and quality in every detail.",
        "The food is on another level. Everything is designed for the perfect pairing: delicious, generous burgers, platters and wings.",
        "Super pleasant atmosphere, perfect for going with friends, relaxing and having a good time. A place I'd go back to without thinking twice.",
      ],
      autor: "Tripadvisor review",
      traducida: " · translated from Spanish",
      comoLlegar: "Get directions →",
      reservarAqui: "Book here",
      ciudad: "Santa Marta, Magdalena",
      horario: "Opening hours",
      cerrado: "Closed",
      notaHorario:
        "For groups of more than 6, please book at least 24 hours ahead.",
      telefono: "Phone",
      correo: "Email",
      redes: "Social",
    },
    reserva: {
      tag: "Booking",
      titulo: "Book your table",
      intro: "Choose the location, day and time. We'll confirm on WhatsApp.",
      sede: "Location",
      nombre: "Full name",
      nombrePh: "Your name",
      telefono: "Mobile number",
      fecha: "Date",
      hora: "Time",
      cerradoDia: "We're closed that day. Please choose another date.",
      sinHoras: "No more times available today. Please choose another date.",
      personas: "Guests",
      persona: ["guest", "guests"],
      ocasion: "Occasion (optional)",
      ocasionPh: "Birthday, anniversary, work dinner…",
      notas: "Notes (optional)",
      notasPh: "Allergies, preferred seating, high chair…",
      grupo:
        "For groups of more than 6 we ask for 24 hours' notice. Send it anyway and we'll reply as soon as we can.",
      enviar: "Request booking",
      enviando: "Sending…",
      cerrar: "Close",
      listoTag: "Request received",
      listoTitulo: "Almost done!",
      listoTexto:
        "Send us the WhatsApp message to confirm your booking. We'll reply as soon as we can.",
      confirmarWa: "Confirm on WhatsApp",
      calendario: "Add to my calendar",
      volver: "Change details",
      notaConfirmacion: "Your booking is confirmed once we reply.",
      errorGenerico: "We couldn't send your request. Please try again.",
    },
    boletin: {
      titulo: "New releases and events in your inbox",
      correo: "Email",
      boton: "Subscribe",
      enviando: "Sending…",
      listo: "Done! We'll write to you about new releases and events.",
      acepto:
        "I'm over 18 and I allow Siete Olas to use my email to send me news (Colombian Law 1581 of 2012). I can unsubscribe at any time.",
    },
    pie: "Please drink responsibly.",
  },
} as const;

type Textos = (typeof T)[Idioma];

function Home() {
  const ajustes = Route.useLoaderData();
  const lang = useIdioma();
  const t = T[lang];
  const [reserva, setReserva] = useState<{ abierta: boolean; sede: Sede }>({
    abierta: false,
    sede: "principal",
  });
  const reservar = (sede: Sede = "principal") =>
    setReserva({ abierta: true, sede });
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav t={t} onReserve={() => reservar()} />
      <Hero t={t} onReserve={() => reservar()} />
      <About t={t} />
      <Beers t={t} />
      <ArmaTuCaja />
      <AdelantoMenu ajustes={ajustes} />
      <Experiences t={t} />
      <Franchise t={t} />
      <Visit t={t} lang={lang} onReserve={reservar} />
      <Footer t={t} />
      {reserva.abierta && (
        <ReservationModal
          t={t}
          lang={lang}
          sedeInicial={reserva.sede}
          onClose={() => setReserva((r) => ({ ...r, abierta: false }))}
        />
      )}
    </div>
  );
}

// Secciones que resalta la barra al bajar (id de la sección → enlace)
const SECCIONES_NAV: [string, string][] = [
  ["cervezas", "#cervezas"],
  ["tienda", "#tienda"],
  ["cocina", "#cocina"],
  ["experiencias", "#experiencias"],
  ["franquicia", "#experiencias"],
  ["visitanos", "#visitanos"],
];

/** Enlace de la sección que se está viendo (para resaltarlo en la barra) */
function useSeccionActual() {
  const [actual, setActual] = useState("");
  useEffect(() => {
    const visibles = new Map<string, number>();
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas)
          visibles.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
        // La primera sección (en orden) que ocupa la franja central
        const id = SECCIONES_NAV.find(([sid]) => (visibles.get(sid) ?? 0) > 0);
        setActual(id ? id[1] : "");
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: [0, 0.01] },
    );
    for (const [id] of SECCIONES_NAV) {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    }
    return () => obs.disconnect();
  }, []);
  return actual;
}

function Nav({ t, onReserve }: { t: Textos; onReserve: () => void }) {
  const actual = useSeccionActual();
  const [abierto, setAbierto] = useState(false);
  const [compacta, setCompacta] = useState(false);
  const cerrarRef = useRef<HTMLButtonElement>(null);
  const botonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const alBajar = () => setCompacta(window.scrollY > 40);
    alBajar();
    window.addEventListener("scroll", alBajar, { passive: true });
    return () => window.removeEventListener("scroll", alBajar);
  }, []);

  // Panel del celular: foco, Escape y sin scroll de fondo
  useEffect(() => {
    if (!abierto) return;
    cerrarRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    const ancho = window.matchMedia("(min-width: 768px)");
    const alCrecer = () => ancho.matches && setAbierto(false);
    window.addEventListener("keydown", tecla);
    ancho.addEventListener("change", alCrecer);
    const boton = botonRef.current;
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", tecla);
      ancho.removeEventListener("change", alCrecer);
      boton?.focus();
    };
  }, [abierto]);

  // Computador: 5 enlaces cortos
  const enlaces: [string, string][] = [
    ["#cervezas", t.nav.cervezas],
    ["#tienda", t.nav.tienda],
    ["#cocina", t.nav.menu],
    ["#experiencias", t.nav.eventos],
    ["#visitanos", t.nav.visitanos],
  ];
  // Celular: todas las secciones
  const enlacesMovil: [string, string, string][] = [
    ["#cervezas", t.nav.cervezas, "#cervezas"],
    ["#tienda", t.nav.tienda, "#tienda"],
    ["#cocina", t.nav.cocina, "#cocina"],
    [ENLACE_MENU, t.nav.menuCompleto, ""],
    ["#experiencias", t.nav.experiencias, "#experiencias"],
    ["#franquicia", t.nav.franquicia, ""],
    ["#visitanos", t.nav.visitanos, "#visitanos"],
  ];

  return (
    <>
      <header
        className={`fixed top-0 z-50 w-full border-b backdrop-blur-lg transition-colors duration-300 ${
          compacta
            ? "border-border/60 bg-background/90"
            : "border-border/40 bg-background/70"
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-[height] duration-300 sm:px-6 ${
            compacta ? "h-14" : "h-16"
          }`}
        >
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2"
            aria-label="Cervecería Siete Olas"
          >
            <img
              src={logo}
              alt=""
              width={40}
              height={40}
              className={`transition-all duration-300 ${compacta ? "h-9 w-9" : "h-10 w-10"}`}
            />
            <span className="font-display text-lg font-semibold tracking-tight md:hidden lg:inline">
              Cervecería <span className="text-primary">Siete </span>Olas
            </span>
          </a>

          <nav
            aria-label={t.nav.principal}
            className="hidden items-center gap-1 text-sm md:flex"
          >
            {enlaces.map(([href, texto]) => {
              const activo = actual === href;
              return (
                <a
                  key={href}
                  href={href}
                  aria-current={activo ? "true" : undefined}
                  className={`relative rounded-full px-3 py-2 transition ${
                    activo
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {texto}
                  <span
                    aria-hidden
                    className={`absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-primary transition-opacity ${
                      activo ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <SelectorIdioma />
            <button
              onClick={onReserve}
              className="hidden items-center rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 md:inline-flex"
            >
              {t.nav.reservar}
            </button>
            <button
              ref={botonRef}
              type="button"
              onClick={() => setAbierto(true)}
              aria-label={t.nav.abrir}
              aria-expanded={abierto}
              aria-controls="menu-movil"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border/60 text-foreground md:hidden"
            >
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>
      {abierto && (
        <div
          id="menu-movil"
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.principal}
          className="fixed inset-0 z-[60] flex h-[100dvh] flex-col bg-background md:hidden"
        >
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-border/40 px-4">
            <a
              href="#top"
              onClick={() => setAbierto(false)}
              className="flex items-center gap-2"
            >
              <img
                src={logo}
                alt=""
                width={36}
                height={36}
                className="h-9 w-9"
              />
              <span className="font-display text-lg font-semibold tracking-tight">
                Cervecería <span className="text-primary">Siete </span>Olas
              </span>
            </a>
            <button
              ref={cerrarRef}
              type="button"
              onClick={() => setAbierto(false)}
              aria-label={t.nav.cerrar}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border/60"
            >
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-4 py-4">
            <ul className="flex flex-col">
              {enlacesMovil.map(([href, texto, clave]) => {
                const activo = !!clave && actual === clave;
                return (
                  <li key={href}>
                    <a
                      href={href}
                      {...(href.startsWith("http")
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      onClick={() => setAbierto(false)}
                      aria-current={activo ? "true" : undefined}
                      className={`flex min-h-14 items-center justify-between border-b border-border/40 px-2 font-display text-2xl font-semibold transition ${
                        activo
                          ? "text-primary"
                          : "text-foreground hover:text-primary"
                      }`}
                    >
                      {texto}
                      <span
                        aria-hidden
                        className="text-base text-muted-foreground"
                      >
                        →
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="flex shrink-0 flex-col gap-3 border-t border-border/40 px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-4">
            <button
              type="button"
              onClick={() => {
                setAbierto(false);
                onReserve();
              }}
              className="min-h-[52px] rounded-full bg-primary font-semibold text-primary-foreground"
            >
              {t.nav.reservar}
            </button>
            <a
              href={whatsapp(t.nav.hola)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-border/60 font-semibold"
            >
              <WhatsAppIcon className="h-4 w-4" />
              {t.nav.whatsapp}
            </a>
          </div>
        </div>
      )}
    </>
  );
}

function Hero({ t, onReserve }: { t: Textos; onReserve: () => void }) {
  return (
    <section
      id="top"
      className="relative min-h-[100svh] flex items-end overflow-hidden"
    >
      <img
        src={portada1800}
        srcSet={`${portada800} 800w, ${portada1200} 1200w, ${portada1800} 1800w, ${portada} 2400w`}
        sizes="(orientation: portrait) 147vh, 100vw"
        alt={t.hero.alt}
        width={2400}
        height={1638}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-[center_35%]"
      />
      <div className="absolute inset-0 bg-hero-overlay" />
      <div className="relative mx-auto max-w-7xl w-full px-6 pb-20 md:pb-32 pt-32">
        <div className="max-w-3xl">
          <div className="flex items-center gap-3 mb-6 text-xs uppercase tracking-[0.3em] text-primary/90">
            <span className="h-px w-10 bg-primary/70" />
            {t.hero.lugar}
          </div>
          <h1 className="font-display text-5xl sm:text-6xl md:text-8xl font-black leading-[0.95] tracking-tight">
            {t.hero.titulo1}
            <span className="block italic font-normal text-gradient-amber">
              {t.hero.titulo2}
            </span>
          </h1>
          <p className="mt-8 text-lg md:text-xl text-foreground/80 max-w-xl leading-relaxed">
            {t.hero.texto}
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="#cervezas"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground hover:shadow-glow transition"
            >
              {t.hero.descubre}
            </a>
            <button
              onClick={onReserve}
              className="inline-flex items-center gap-2 rounded-full border border-foreground/30 px-7 py-3.5 text-sm font-semibold hover:bg-foreground/10 transition"
            >
              {t.nav.reservar}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function About({ t }: { t: Textos }) {
  return (
    <section className="relative py-28 md:py-40 border-t border-border/40">
      <div className="mx-auto max-w-7xl px-6 grid md:grid-cols-12 gap-12 items-center">
        <div className="md:col-span-5">
          <img
            src={arrecife900}
            srcSet={`${arrecife600} 600w, ${arrecife900} 900w`}
            sizes="(min-width: 768px) 40vw, 100vw"
            alt={t.historia.alt}
            loading="lazy"
            width={900}
            height={1200}
            className="rounded-lg shadow-card w-full object-cover aspect-[3/4]"
          />
        </div>
        <div className="md:col-span-7 md:pl-8">
          <p className="text-xs uppercase tracking-[0.3em] text-primary mb-5">
            {t.historia.tag}
          </p>
          <h2 className="font-display text-4xl md:text-6xl font-bold leading-[1.05]">
            {t.historia.titulo1}
            <br />
            <span className="italic font-normal text-muted-foreground">
              {t.historia.titulo2}
            </span>
          </h2>
          <div className="mt-8 space-y-5 text-lg text-muted-foreground leading-relaxed">
            <p>{t.historia.p1}</p>
            <p>{t.historia.p2}</p>
          </div>
          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-border/60 pt-8">
            {t.historia.datos.map(([n, l]) => (
              <div key={l}>
                <div className="font-display text-3xl md:text-4xl font-bold text-primary">
                  {n}
                </div>
                <div className="mt-1 text-sm text-muted-foreground">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Beers({ t }: { t: Textos }) {
  return (
    <section
      id="cervezas"
      className="relative pt-28 md:pt-40 bg-card/40 border-y border-border/40"
    >
      <img
        src={olas}
        alt=""
        aria-hidden
        className="absolute inset-x-0 top-0 h-24 w-full object-cover opacity-20"
      />
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-4 md:mb-0">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-primary mb-4">
              {t.cervezas.tag}
            </p>
            <h2 className="font-display text-4xl md:text-6xl font-bold max-w-2xl leading-[1.05]">
              {t.cervezas.titulo1}
              <br />
              <span className="italic font-normal">{t.cervezas.titulo2}</span>
            </h2>
          </div>
          <p className="text-muted-foreground max-w-sm">{t.cervezas.texto}</p>
        </div>
      </div>
      <BeerParade beers={beers} />
    </section>
  );
}

function Experiences({ t }: { t: Textos }) {
  const e = t.experiencias;
  return (
    <section id="experiencias" className="py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-14 max-w-2xl">
          <p className="mb-4 text-xs uppercase tracking-[0.3em] text-primary">
            {e.tag}
          </p>
          <h2 className="font-display text-4xl font-bold leading-[1.05] md:text-5xl">
            {e.titulo1}
            <br />
            <span className="font-normal italic text-muted-foreground">
              {e.titulo2}
            </span>
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {e.items.map((item) => (
            <article
              key={item.tag}
              className="flex flex-col rounded-2xl border border-primary/30 bg-card p-8 transition-colors hover:border-primary/70"
            >
              <span className="mb-4 self-start rounded-full border border-primary/40 px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-primary">
                {item.tag}
              </span>
              <h3 className="font-display text-2xl font-bold md:text-3xl">
                {item.title}
              </h3>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                {item.desc}
              </p>
              {"extra" in item && (
                <>
                  <ul className="mt-5 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                    {[...item.extra, ...e.incluye].map((detail) => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {e.rendimiento}
                  </p>
                </>
              )}
              <div className="mt-auto pt-6">
                {"price" in item && (
                  <p className="mb-4 font-display text-2xl font-bold text-primary">
                    {item.price}{" "}
                    <span className="text-sm font-normal">COP</span>
                  </p>
                )}
                <a
                  href={whatsapp(e.mensaje(item.subject))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:shadow-glow"
                >
                  {item.cta} <span aria-hidden="true">→</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Franchise({ t }: { t: Textos }) {
  const f = t.franquicia;
  return (
    <section
      id="franquicia"
      className="relative py-24 md:py-32 overflow-hidden border-y border-border/40"
    >
      <img
        src={olas}
        alt=""
        aria-hidden
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover opacity-10"
      />
      <div className="relative mx-auto max-w-5xl px-6 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-primary mb-4">
          {f.tag}
        </p>
        <h2 className="font-display text-4xl md:text-6xl font-bold leading-[1.05]">
          {f.titulo1}
          <br />
          <span className="italic font-normal text-gradient-amber">
            {f.titulo2}
          </span>
        </h2>
        <p className="mt-8 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          {f.texto}
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a
            href={whatsapp(f.mensaje)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground hover:shadow-glow transition"
          >
            <WhatsAppIcon className="h-4 w-4" />
            {f.whatsapp}
          </a>
          <a
            href={`mailto:${CORREO}?subject=${encodeURIComponent(f.asuntoCorreo)}`}
            className="inline-flex items-center gap-2 rounded-full border border-border/60 px-7 py-3.5 text-sm font-semibold hover:bg-foreground/5 transition"
          >
            {f.correo}
          </a>
        </div>

        <div
          id="donde"
          className="mx-auto mt-14 flex max-w-3xl flex-col items-center gap-4 rounded-2xl border border-border/60 bg-background/70 p-6 text-center md:flex-row md:text-left"
        >
          <div className="flex-1">
            <h3 className="font-display text-xl font-semibold">
              {f.distTitulo}
            </h3>
            <p className="mt-1 text-muted-foreground">{f.distTexto}</p>
          </div>
          <a
            href={whatsapp(f.distMensaje)}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 rounded-full border border-primary/60 px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground"
          >
            {f.distBoton}
          </a>
        </div>
      </div>
    </section>
  );
}

/** Ambiente, reseñas, sedes, horario y contacto: todo en una sola sección */
function Visit({
  t,
  lang,
  onReserve,
}: {
  t: Textos;
  lang: Idioma;
  onReserve: (sede: Sede) => void;
}) {
  const v = t.visita;
  const hoy = new Date().getDay();
  return (
    <section
      id="visitanos"
      className="py-24 md:py-32 bg-card/40 border-b border-border/40"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-12 md:grid-cols-12 md:items-center">
          <div className="relative md:col-span-7">
            <img
              src={ambiente1200}
              srcSet={`${ambiente700} 700w, ${ambiente1200} 1200w`}
              sizes="(min-width: 768px) 58vw, 100vw"
              alt={v.altAmbiente}
              loading="lazy"
              width={1200}
              height={825}
              className="w-full rounded-2xl object-cover aspect-[4/3] shadow-card"
            />
            <p className="hidden md:block absolute -bottom-6 -right-6 max-w-[230px] rounded-xl bg-primary p-5 font-display text-xl font-bold leading-tight text-primary-foreground shadow-glow">
              {v.frase}
            </p>
          </div>
          <div className="md:col-span-5">
            <p className="text-xs uppercase tracking-[0.3em] text-primary mb-4">
              {v.tag}
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-bold leading-[1.05]">
              {v.titulo1}
              <span className="block italic font-normal text-muted-foreground">
                {v.titulo2}
              </span>
            </h2>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
              {v.texto}
            </p>
            <ul className="mt-6 grid grid-cols-2 gap-3 text-sm">
              {v.rasgos.map((r) => (
                <li
                  key={r}
                  className="flex items-center gap-3 text-muted-foreground"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-20">
          <h3 className="font-display text-2xl md:text-3xl font-semibold">
            <span className="text-primary" aria-hidden>
              ★★★★★{" "}
            </span>
            {v.resenasTitulo}
          </h3>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {v.resenas.map((r) => (
              <blockquote
                key={r}
                className="flex flex-col rounded-2xl border border-border/60 bg-background/60 p-6"
              >
                <p className="flex-1 text-[15px] leading-relaxed text-foreground/90">
                  “{r}”
                </p>
                <footer className="mt-4 text-xs text-muted-foreground">
                  — {v.autor}
                  {v.traducida}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            {(Object.keys(SEDES) as Sede[]).map((k) => (
              <article
                key={k}
                className="flex flex-1 flex-col justify-between gap-5 rounded-2xl border border-border/60 bg-background/60 p-7 sm:flex-row sm:items-end"
              >
                <div>
                  <h3 className="font-display text-2xl font-semibold">
                    {SEDES[k][lang]}
                  </h3>
                  <p className="mt-2 text-muted-foreground">
                    {SEDES[k].direccion}
                    <br />
                    {v.ciudad}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 sm:shrink-0">
                  <button
                    type="button"
                    onClick={() => onReserve(k)}
                    className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:shadow-glow"
                  >
                    {v.reservarAqui}
                  </button>
                  <a
                    href={SEDES[k].maps}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-border/60 px-5 py-2.5 text-sm font-semibold transition hover:border-primary/60 hover:text-primary"
                  >
                    {v.comoLlegar}
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="rounded-2xl border border-border/60 bg-background/60 p-7">
            <h3 className="font-display text-2xl font-semibold">{v.horario}</h3>
            <ul className="mt-3 divide-y divide-border/50 text-[15px]">
              {[1, 2, 3, 4, 5, 6, 0].map((i) => {
                const d = HORARIO[i];
                return (
                  <li
                    key={i}
                    className={`flex justify-between py-2 ${i === hoy ? "font-semibold" : ""}`}
                  >
                    <span>{d[lang]}</span>
                    <span
                      className={
                        d.abre
                          ? "tabular-nums text-primary"
                          : "text-muted-foreground"
                      }
                    >
                      {d.abre ? `${d.abre} — ${d.cierra}` : v.cerrado}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">
              {v.notaHorario}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-6 border-t border-border/60 pt-8 md:flex-row md:items-center md:justify-between">
          <dl className="flex flex-wrap gap-x-10 gap-y-4">
            <InfoRow label={v.telefono}>
              <a
                href={`tel:+${WHATSAPP_NUMBER}`}
                className="hover:text-primary transition"
              >
                {TELEFONO_VISIBLE}
              </a>
            </InfoRow>
            <InfoRow label={v.correo}>
              <a
                href={`mailto:${CORREO}`}
                className="hover:text-primary transition"
              >
                {CORREO}
              </a>
            </InfoRow>
          </dl>
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
              {v.redes}
            </span>
            <a
              href={INSTAGRAM}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram Siete Olas"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border/60 text-foreground/80 transition hover:border-primary/60 hover:text-primary"
            >
              <InstagramIcon className="h-5 w-5" />
            </a>
            <a
              href={FACEBOOK}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook Siete Olas"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border/60 text-foreground/80 transition hover:border-primary/60 hover:text-primary"
            >
              <FacebookIcon className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-[0.25em] text-muted-foreground mb-1">
        {label}
      </dt>
      <dd className="text-foreground/90 leading-relaxed">{children}</dd>
    </div>
  );
}

// ─── Reservas ────────────────────────────────────────────────────────────────

/** Archivo de calendario (.ics) con la reserva, para guardarla en el celular */
function enlaceCalendario(r: {
  fecha: string;
  hora: string;
  sede: Sede;
  personas: string;
  nombre: string;
}) {
  const inicio = `${r.fecha.replace(/-/g, "")}T${r.hora.replace(":", "")}00`;
  const [h, m] = r.hora.split(":").map(Number);
  const finMin = h * 60 + m + 120;
  const fin = `${r.fecha.replace(/-/g, "")}T${String(Math.floor(finMin / 60) % 24).padStart(2, "0")}${String(finMin % 60).padStart(2, "0")}00`;
  const sede = SEDES[r.sede];
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Siete Olas//Reservas//ES",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@cerveceriasieteolas.com`,
    `DTSTART;TZID=America/Bogota:${inicio}`,
    `DTEND;TZID=America/Bogota:${fin}`,
    `SUMMARY:Siete Olas · ${sede.es} (${r.personas})`,
    `LOCATION:${sede.direccion}\\, Santa Marta`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}

function ReservationModal({
  t,
  lang,
  sedeInicial,
  onClose,
}: {
  t: Textos;
  lang: Idioma;
  sedeInicial: Sede;
  onClose: () => void;
}) {
  const r = t.reserva;
  const hoy = ahoraBogota().fecha;
  // Primer día desde hoy con horas disponibles
  const primerDia = () => {
    for (let i = 0; i < 14; i++) {
      const d = new Date(`${hoy}T12:00:00Z`);
      d.setUTCDate(d.getUTCDate() + i);
      const f = d.toISOString().slice(0, 10);
      if (horasParaReservar(f).length) return f;
    }
    return hoy;
  };
  const [form, setForm] = useState(() => {
    const fecha = primerDia();
    const horas = horasParaReservar(fecha);
    return {
      name: "",
      phone: "",
      date: fecha,
      time: horas.includes("19:00") ? "19:00" : (horas[0] ?? ""),
      people: "2",
      sede: sedeInicial,
      occasion: "",
      notes: "",
      sitio: "",
    };
  });
  const [estado, setEstado] = useState<"" | "enviando" | "lista">("");
  const [error, setError] = useState("");
  const cerrarRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null;
    cerrarRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", tecla);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", tecla);
      previo?.focus();
    };
  }, [onClose]);

  const horas = horasParaReservar(form.date);
  const cerradoEseDia = horas.length === 0;
  const grupoGrande = form.people === "10+" || Number(form.people) > 6;
  const pocaAnticipacion =
    new Date(`${form.date}T${form.time || "23:59"}:00-05:00`).getTime() -
      Date.now() <
    24 * 3600 * 1000;

  const update =
    (k: keyof typeof form) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const cambiarFecha = (e: React.ChangeEvent<HTMLInputElement>) => {
    const date = e.target.value;
    const nuevas = horasParaReservar(date);
    setForm((f) => ({
      ...f,
      date,
      time: nuevas.includes(f.time)
        ? f.time
        : nuevas.includes("19:00")
          ? "19:00"
          : (nuevas[0] ?? ""),
    }));
  };

  // Mensaje para el restaurante: siempre en español
  const sede = SEDES[form.sede];
  const fechaLarga = new Date(`${form.date}T12:00:00Z`).toLocaleDateString(
    "es-CO",
    { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" },
  );
  const mensaje =
    `Hola, quisiera confirmar una reserva en Siete Olas:\n\n` +
    `• Sede: ${sede.es} (${sede.direccion})\n` +
    `• Nombre: ${form.name}\n` +
    `• Celular: ${form.phone}\n` +
    `• Fecha: ${fechaLarga}\n` +
    `• Hora: ${form.time}\n` +
    `• Personas: ${form.people}\n` +
    (form.occasion ? `• Ocasión: ${form.occasion}\n` : "") +
    (form.notes ? `• Notas: ${form.notes}\n` : "") +
    (lang === "en" ? `• (El cliente habla inglés)\n` : "") +
    `\n¡Muchas gracias!`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cerradoEseDia || !form.time) return;
    setError("");
    setEstado("enviando");
    try {
      await guardarReserva({
        data: {
          nombre: form.name,
          celular: form.phone,
          fecha: form.date,
          hora: form.time,
          personas: form.people,
          sede: form.sede,
          ocasion: form.occasion,
          notas: form.notes,
          sitio: form.sitio,
        },
      });
      setEstado("lista");
    } catch (err) {
      setError(
        err instanceof Error && err.message ? err.message : r.errorGenerico,
      );
      setEstado("");
    }
  };

  const fechaVisible = new Date(`${form.date}T12:00:00Z`).toLocaleDateString(
    lang === "es" ? "es-CO" : "en-US",
    { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" },
  );

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reservation-title"
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-border/60 bg-card shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={cerrarRef}
          onClick={onClose}
          aria-label={r.cerrar}
          className="absolute top-4 right-4 h-11 w-11 inline-flex items-center justify-center rounded-full border border-border/60 text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition"
        >
          ✕
        </button>

        {estado === "lista" ? (
          <div className="p-8 md:p-10">
            <p className="text-xs uppercase tracking-[0.3em] text-primary mb-3">
              {r.listoTag}
            </p>
            <h3
              id="reservation-title"
              className="font-display text-3xl md:text-4xl font-bold leading-tight"
            >
              {r.listoTitulo}
            </h3>
            <p className="mt-3 text-muted-foreground">{r.listoTexto}</p>
            <dl className="mt-6 space-y-2 rounded-2xl border border-border/60 bg-background/50 p-5 text-[15px]">
              {(
                [
                  [
                    r.sede,
                    `${SEDES[form.sede][lang]} · ${SEDES[form.sede].direccion}`,
                  ],
                  [r.fecha, fechaVisible],
                  [r.hora, form.time],
                  [r.personas, form.people],
                  [r.nombre, form.name],
                ] as const
              ).map(([k, val]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="text-right font-medium first-letter:uppercase">
                    {val}
                  </dd>
                </div>
              ))}
            </dl>
            <a
              href={whatsapp(mensaje)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground transition hover:shadow-glow"
            >
              <WhatsAppIcon className="h-4 w-4" />
              {r.confirmarWa}
            </a>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <a
                href={enlaceCalendario({
                  fecha: form.date,
                  hora: form.time,
                  sede: form.sede,
                  personas: form.people,
                  nombre: form.name,
                })}
                download="reserva-siete-olas.ics"
                className="rounded-full border border-border/60 px-5 py-2.5 text-sm font-semibold transition hover:border-primary/60 hover:text-primary"
              >
                {r.calendario}
              </a>
              <button
                type="button"
                onClick={() => setEstado("")}
                className="rounded-full px-5 py-2.5 text-sm text-muted-foreground hover:text-foreground"
              >
                {r.volver}
              </button>
            </div>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              {r.notaConfirmacion}
            </p>
          </div>
        ) : (
          <div className="p-8 md:p-10">
            <p className="text-xs uppercase tracking-[0.3em] text-primary mb-3">
              {r.tag}
            </p>
            <h3
              id="reservation-title"
              className="font-display text-3xl md:text-4xl font-bold leading-tight"
            >
              {r.titulo}
            </h3>
            <p className="mt-3 text-sm text-muted-foreground">{r.intro}</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <fieldset>
                <legend className="block text-xs uppercase tracking-[0.2em] text-muted-foreground mb-2">
                  {r.sede} <span className="text-primary">*</span>
                </legend>
                <div className="grid grid-cols-2 gap-3">
                  {(Object.keys(SEDES) as Sede[]).map((k) => (
                    <label
                      key={k}
                      className={`cursor-pointer rounded-xl border p-3 text-sm transition ${
                        form.sede === k
                          ? "border-primary bg-primary/10"
                          : "border-border/60 hover:border-primary/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="sede"
                        value={k}
                        checked={form.sede === k}
                        onChange={() => setForm((f) => ({ ...f, sede: k }))}
                        className="sr-only"
                      />
                      <span className="block font-semibold">
                        {SEDES[k][lang]}
                      </span>
                      <span className="block text-muted-foreground">
                        {SEDES[k].direccion}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="grid grid-cols-2 gap-4">
                <Field label={r.fecha} required>
                  <input
                    required
                    type="date"
                    min={hoy}
                    value={form.date}
                    onChange={cambiarFecha}
                    className={inputClass}
                  />
                </Field>
                <Field label={r.hora} required>
                  <select
                    required
                    value={form.time}
                    onChange={update("time")}
                    disabled={cerradoEseDia}
                    className={inputClass}
                  >
                    {horas.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              {cerradoEseDia && (
                <p role="alert" className="text-sm text-primary">
                  {horasDelDiaVacias(form.date, hoy)
                    ? r.sinHoras
                    : r.cerradoDia}
                </p>
              )}
              <Field label={r.personas} required>
                <select
                  value={form.people}
                  onChange={update("people")}
                  className={inputClass}
                >
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "10+"].map(
                    (n) => (
                      <option key={n} value={n}>
                        {n} {n === "1" ? r.persona[0] : r.persona[1]}
                      </option>
                    ),
                  )}
                </select>
              </Field>
              {grupoGrande && pocaAnticipacion && (
                <p className="rounded-xl border border-primary/40 bg-primary/10 p-3 text-sm">
                  {r.grupo}
                </p>
              )}
              <Field label={r.nombre} required>
                <input
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={update("name")}
                  className={inputClass}
                  placeholder={r.nombrePh}
                />
              </Field>
              <Field label={r.telefono} required>
                <input
                  required
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={update("phone")}
                  className={inputClass}
                  placeholder="+57 300 000 0000"
                />
              </Field>
              {/* Campo trampa para robots: las personas no lo ven */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={form.sitio}
                onChange={update("sitio")}
                className="hidden"
              />
              <Field label={r.ocasion}>
                <input
                  value={form.occasion}
                  onChange={update("occasion")}
                  className={inputClass}
                  placeholder={r.ocasionPh}
                />
              </Field>
              <Field label={r.notas}>
                <textarea
                  value={form.notes}
                  onChange={update("notes")}
                  rows={3}
                  className={inputClass + " resize-none"}
                  placeholder={r.notasPh}
                />
              </Field>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-200"
                >
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={estado === "enviando" || cerradoEseDia}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground hover:shadow-glow transition disabled:opacity-50"
              >
                {estado === "enviando" ? r.enviando : r.enviar}
              </button>
              <p className="text-xs text-muted-foreground text-center">
                {r.notaConfirmacion}
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

/** true si la fecha es hoy y ya pasaron todas las horas (no es un día cerrado) */
function horasDelDiaVacias(fecha: string, hoy: string) {
  const d = HORARIO[new Date(`${fecha}T12:00:00Z`).getUTCDay()];
  return fecha === hoy && !!d?.abre;
}

const inputClass =
  "w-full rounded-lg border border-border/60 bg-background/60 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/40 transition disabled:opacity-50";

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-xs uppercase tracking-[0.2em] text-muted-foreground mb-2">
        {label} {required && <span className="text-primary">*</span>}
      </span>
      {children}
    </label>
  );
}

function Boletin({ t }: { t: Textos }) {
  const b = t.boletin;
  const [correo, setCorreo] = useState("");
  const [acepta, setAcepta] = useState(false);
  const [sitio, setSitio] = useState("");
  const [estado, setEstado] = useState<"" | "enviando" | "listo">("");
  const [error, setError] = useState("");
  if (estado === "listo")
    return (
      <p role="status" className="text-sm text-center md:text-left">
        {b.listo}
      </p>
    );
  return (
    <form
      className="w-full max-w-md"
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        setEstado("enviando");
        try {
          await suscribirBoletin({
            data: { correo, aceptaDatos: acepta, sitio },
          });
          setEstado("listo");
        } catch (err) {
          setError((err as Error).message);
          setEstado("");
        }
      }}
    >
      <p className="font-display text-lg font-semibold">{b.titulo}</p>
      <div className="mt-3 flex gap-2">
        <label className="sr-only" htmlFor="boletin-correo">
          {b.correo}
        </label>
        <input
          id="boletin-correo"
          type="email"
          required
          autoComplete="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          placeholder="tu@correo.com"
          className={inputClass}
        />
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={sitio}
          onChange={(e) => setSitio(e.target.value)}
          className="hidden"
        />
        <button
          disabled={estado === "enviando"}
          className="shrink-0 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
        >
          {estado === "enviando" ? b.enviando : b.boton}
        </button>
      </div>
      <label className="mt-2 flex items-start gap-2 text-xs text-muted-foreground">
        <input
          type="checkbox"
          required
          checked={acepta}
          onChange={(e) => setAcepta(e.target.checked)}
          className="mt-0.5 accent-[var(--primary)]"
        />
        {b.acepto}
      </label>
      {error && (
        <p role="alert" className="mt-2 text-xs text-red-300">
          {error}
        </p>
      )}
    </form>
  );
}

function Footer({ t }: { t: Textos }) {
  return (
    <footer className="border-t border-border/60 py-12">
      <div className="mx-auto max-w-7xl px-6 mb-10 flex justify-center md:justify-start">
        <Boletin t={t} />
      </div>
      <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <img
            src={logo}
            alt=""
            width={40}
            height={40}
            loading="lazy"
            className="h-10 w-10"
          />
          <span className="font-display font-semibold">
            Siete Olas Cervecería Artesanal
          </span>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={INSTAGRAM}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram Siete Olas"
            className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-border/60 text-muted-foreground hover:text-primary hover:border-primary/60 transition"
          >
            <InstagramIcon className="h-4 w-4" />
          </a>
          <a
            href={FACEBOOK}
            target="_blank"
            rel="noreferrer"
            aria-label="Facebook Siete Olas"
            className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-border/60 text-muted-foreground hover:text-primary hover:border-primary/60 transition"
          >
            <FacebookIcon className="h-4 w-4" />
          </a>
        </div>
        <p className="text-sm text-muted-foreground text-center">
          © {new Date().getFullYear()} Siete Olas · Santa Marta — {t.pie}
        </p>
      </div>
    </footer>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.7c0-.9.3-1.6 1.6-1.6h1.6V4.2C16.4 4.1 15.5 4 14.5 4c-2.2 0-3.7 1.3-3.7 3.8v3H8v3.2h2.8V22h2.7z" />
    </svg>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.7.4-.2.3-.9.9-.9 2.2 0 1.3.9 2.5 1.1 2.7.1.2 1.9 3 4.7 4.2.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.5 1.3 5L2 22l5.2-1.3c1.4.8 3 1.3 4.8 1.3 5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3.1.8.8-3-.2-.3C4 15 3.5 13.5 3.5 12c0-4.7 3.8-8.5 8.5-8.5s8.5 3.8 8.5 8.5-3.8 8.5-8.5 8.5z" />
    </svg>
  );
}
