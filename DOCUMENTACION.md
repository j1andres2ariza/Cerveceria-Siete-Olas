# Cervecería Siete Olas · Documentación del sitio web

Sitio de una sola página de **Siete Olas Cervecería Artesanal** (Santa Marta, Colombia), publicado en **cerveceriasieteolas.com**.

Última actualización de este documento: 23 de diciembre de 2026 (portada más corta y bilingüe, imágenes livianas, reservas con horario).

---

## 1. Resumen

| | |
|---|---|
| **Qué es** | Página de presentación **en español e inglés** con carta de cervezas, **tienda en línea (six pack y caja x24)**, cocina y **menú digital** (`/menu`), experiencias, franquicia, sedes, reservas y boletín. Pedidos, reservas y suscriptores se guardan en **Supabase** y se gestionan en el panel privado **/admin**. |
| **Repositorio** | `github.com/j1andres2ariza/Cerveceria-Siete-Olas`, rama `main` |
| **Base de datos** | **Supabase** (Postgres). Estructura en `supabase/schema.sql`. |
| **Hosting** | **Cloudflare Workers**, publicado con Wrangler (`npm run deploy`). Ya **no depende de Lovable**. |
| **Carpeta local** | `C:\Users\recor\OneDrive\Documents\Proyectos\Cerveceria-Siete-Olas` |

---

## 2. Tecnologías

| Pieza | Versión / detalle |
|---|---|
| Framework | **TanStack Start** (React 19 con renderizado en servidor) y **TanStack Router** (rutas por archivos) |
| Compilador | **Vite 8** (`vite.config.ts` con los plugins a la vista) |
| Estilos | **Tailwind CSS 4** (`src/styles.css`) más `tw-animate-css` |
| Componentes base | **shadcn/ui** sobre Radix (`src/components/ui/`) |
| Iconos | `lucide-react` (más algunos SVG propios en `index.tsx`) |
| Lenguaje | TypeScript (modo estricto) |
| Servidor / despliegue | Nitro (`cloudflare-module`) + **Wrangler** (`wrangler.jsonc`) |
| Base de datos | **Supabase** con `@supabase/supabase-js`, solo desde el servidor |
| Pagos | **Bold** (botón de pagos + aviso por webhook) |
| Gestor de paquetes | **npm** (`package-lock.json`) |
| Calidad de código | ESLint + Prettier (`printWidth` 100, comillas dobles) |

> `vite.config.ts` declara los plugins uno por uno: Tailwind, alias `@/`, TanStack Start (con protección para que nada de `src/server/` llegue al navegador), Nitro para Cloudflare (solo al compilar) y React.

---

## 3. Cómo trabajar en el proyecto

```bash
npm install          # instalar dependencias
npm run dev          # servidor de desarrollo (http://localhost:8080)
npm run build        # compilación de producción (genera .output/)
npm run cf:dev       # compila y prueba la versión de producción con Cloudflare en tu equipo
npm run deploy       # compila y publica en Cloudflare
npm run lint         # revisar el código con ESLint
npm run format       # dar formato con Prettier
```

### Publicar cambios

1. Probar en local con `npm run dev`. Para usar la base de datos y Bold en local, crea un archivo `.dev.vars` (no se sube a Git) con las mismas variables de la sección 11.5.
2. Hacer commit y push a `main` para guardar el cambio en GitHub.
3. Publicar con `npm run deploy` (o automáticamente si conectas GitHub en Cloudflare, sección 11.4).

> No reescribas el historial ya subido (nada de `push --force`, `rebase` ni `amend` sobre commits publicados). Mantén `main` siempre en un estado que compile.

---

## 4. Estructura de carpetas

```
Cerveceria-Siete-Olas/
├── public/                     Archivos servidos tal cual
│   ├── favicon.ico
│   ├── robots.txt
│   └── menu-siete-olas.pdf     (PDF de prueba de 1,6 KB; ver sección 13)
├── src/
│   ├── assets/                 Imágenes que importa el código
│   │   ├── cervezas/           Botellas recortadas y foto de portada (ver sección 6)
│   │   └── menu/               ★ Fotos de los platos (1200 px y 480 px, ver sección 12)
│   ├── server/                 ★ Código SOLO de servidor (llaves secretas). Nunca llega al navegador
│   │   ├── db.ts               Conexión a Supabase
│   │   ├── bold.ts             Verifica la firma de los avisos de Bold y consulta pagos
│   │   ├── pedidos.ts          Aplica un aviso de Bold a un pedido (pagado, rechazado…)
│   │   ├── sesion.ts           Sesión del panel /admin
│   │   └── cripto.ts           SHA-256, HMAC y comparación segura
│   ├── components/
│   │   ├── BeerParade.tsx      Animación de botellas que se deslizan
│   │   ├── ArmaTuCaja.tsx      ★ Tienda: arma tu six pack o caja x24 y paga con Bold
│   │   ├── MenuDigital.tsx     Menú digital (/menu): buscador, filtros, ficha del plato
│   │   ├── AdelantoMenu.tsx    Adelanto del menú en la sección Cocina de la portada
│   │   ├── PedidoMenu.tsx      "Tu pedido": barra abajo y hoja para enviar todo por WhatsApp
│   │   ├── MenuAdmin.tsx       Pestaña Menú del panel: precios, agotado, destacados y QR
│   │   └── ui/                 Componentes shadcn/ui
│   ├── hooks/use-mobile.tsx
│   ├── lib/
│   │   ├── cervezas.ts         ★ Datos de las cervezas (id, nombre, estilo, foto, color)
│   │   ├── tienda.ts           ★ Precios, cajas, reglas y costos de entrega de la tienda
│   │   ├── menu.ts             ★ Platos del restaurante: categorías, precios, fotos, textos ES/EN
│   │   ├── menu-ajustes.ts     Lee y guarda los cambios del menú hechos desde /admin
│   │   ├── pago-bold.ts        Firma el pago de Bold, guarda el pedido y consulta su estado
│   │   ├── contacto.ts         Guarda reservas y suscriptores del boletín
│   │   ├── admin.ts            Funciones del panel (entrar, listar, cambiar estados)
│   │   ├── utils.ts            Utilidad cn() para clases
│   │   ├── error-capture.ts    ┐
│   │   └── error-page.ts       ┘ Página de error del servidor
│   ├── routes/
│   │   ├── __root.tsx          Estructura HTML, metadatos, fuentes, páginas 404 y de error
│   │   ├── index.tsx           ★ La página principal completa
│   │   ├── pago.tsx            Página /pago a la que Bold devuelve al cliente después de pagar
│   │   ├── menu.tsx            ★ Página /menu (menú digital; con ?mesa=7 para los QR)
│   │   ├── admin.tsx           ★ Panel privado /admin (pedidos, reservas, boletín, menú)
│   │   ├── api/bold/webhook.ts Recibe los avisos de pago de Bold
│   │   └── sitemap[.]xml.ts    Genera /sitemap.xml
│   ├── routeTree.gen.ts        Generado automáticamente: no editar
│   ├── router.tsx              Crea el router y React Query
│   ├── server.ts / start.ts    Entrada del servidor y middleware de errores
│   └── styles.css              ★ Tema de colores, fuentes y utilidades
├── supabase/schema.sql         ★ Tablas de la base de datos (se pegan en el SQL Editor de Supabase)
├── vite.config.ts
├── wrangler.jsonc              Configuración de Cloudflare Workers
├── package.json
└── AGENTS.md                   Indicaciones para asistentes de código
```

---

## 5. La página principal (`src/routes/index.tsx`)

La página es un solo archivo con una función por sección, en este orden:

| Sección | Función | Ancla | Qué contiene |
|---|---|---|---|
| Barra de navegación | `Nav` | — | Ver "Barra de navegación" abajo |
| Portada | `Hero` | `#top` | Foto de las siete botellas, título "Los buenos momentos nunca terminan." y botones |
| Nosotros | `About` | — | Historia y presentación |
| Cervezas | `Beers` | `#cervezas` | Título de la carta y la animación **BeerParade** |
| Tienda | `ArmaTuCaja` | `#tienda` | Six pack y caja x24 (ver sección 9) |
| Cocina | `AdelantoMenu` | `#cocina` | Los más pedidos del menú con foto y precio (ver 12.5) |
| Experiencias | `Experiences` | `#experiencias` | Cursos, visitas, eventos y stands con precio; cada uno abre WhatsApp con un mensaje listo |
| Franquicia y distribución | `Franchise` | `#franquicia` | Franquicia / marca propia por WhatsApp o correo, y recuadro para bares y tiendas que quieren distribuir |
| Visítanos | `Visit` | `#visitanos` | Ambiente (foto y rasgos), reseñas, las dos sedes con **Reservar aquí** y **Cómo llegar**, horario, teléfono, correo y redes |
| Pie de página | `Footer` | — | Boletín, logo y redes |
| Reservas | `ReservationModal` | — | Formulario de reserva (ver abajo) |

Antes eran 13 secciones; el 23 de diciembre se quitaron las repetidas: "Menú" (ya está Cocina y `/menu`), "Dónde comprar" (las sedes pasaron a Visítanos y los distribuidores a Franquicia), y "Ambiente" y "Reseñas" se unieron con Visítanos.

### Barra de navegación

- **Computador y tablet (desde 768 px):** logo, cinco enlaces (Cervezas · Tienda · Menú · Eventos · Visítanos), botón **ES / EN** y **Reservar mesa**. Entre 768 y 1024 px el logo se ve sin el texto, para que todo quepa. "Menú" lleva a la sección Cocina y "Eventos" a Experiencias (Franquicia está justo debajo).
- **Celular (menos de 768 px):** logo, **ES / EN** y botón ☰. El ☰ abre un panel con todas las secciones, **Menú completo** (`/menu`), **Reservar mesa** y **Escríbenos por WhatsApp**. Se cierra al elegir, con la X o con Escape.
- Al bajar, la barra se hace un poco más baja y el enlace de la sección que se está viendo se resalta (lista `SECCIONES_NAV` en `index.tsx`).
- `scroll-padding-top` en `src/styles.css` evita que la barra tape el título al saltar a una sección.

### Español e inglés

Toda la portada, la tienda, el adelanto del menú, `/menu` y las reservas están en los dos idiomas. El botón **ES / EN** está arriba a la derecha; la elección se guarda en el navegador (`src/lib/idioma.ts`). Si el visitante nunca eligió, se usa el idioma de su teléfono (español si está en español; si no, inglés).

- Textos de la portada: objeto `T` al inicio de `src/routes/index.tsx` (`T.es` y `T.en`, mismas claves).
- Tienda: `TX` en `src/components/ArmaTuCaja.tsx` y los campos `en` de `CAJAS` y `ENTREGAS` en `src/lib/tienda.ts`.
- Cervezas: campo `en` (estilo y notas) de cada cerveza en `src/lib/cervezas.ts`.
- Los mensajes de WhatsApp que recibe el restaurante (pedidos, cajas y reservas) llegan **siempre en español**; si el cliente usa la web en inglés se agrega "(El cliente habla inglés)".

### Dónde se edita cada dato

| Dato | Ubicación |
|---|---|
| Número de WhatsApp y teléfono visible | `WHATSAPP_NUMBER` y `TELEFONO_VISIBLE` al inicio de `index.tsx` |
| Correo y redes | `CORREO`, `INSTAGRAM`, `FACEBOOK` al inicio de `index.tsx` |
| Sedes (nombre, dirección, mapa) | `SEDES` al inicio de `index.tsx` |
| Horario | `src/lib/horario.ts` (lo usan la tabla de horario y las reservas) |
| Todos los textos (español e inglés) | Objeto `T` en `index.tsx` |
| Cervezas | `src/lib/cervezas.ts` (ver sección 6) |
| Reseñas | `T.es.visita.resenas` y `T.en.visita.resenas` |
| Experiencias y precios | `T.es.experiencias.items` y `T.en.experiencias.items` |
| Título y descripción para Google | `head()` en `src/routes/__root.tsx` |

### Datos de contacto actuales

- **Dirección:** Calle 19 #4-12, Santa Marta, Magdalena
- **Teléfono / WhatsApp:** +57 302 486 6088
- **Segunda sede:** Club Siete Olas, Calle 29b #8-20 Esquina
- **Correo:** cerveceriasieteolas@gmail.com
- **Instagram:** instagram.com/sieteolascerveceria
- **Facebook:** facebook.com/Losbueosmomentosnuncaterminan
- **Horario:** lunes 17:30–22:30 · martes, miércoles, viernes, sábado y domingo 11:30–22:00 · jueves 10:30–22:00

### Reservas

`ReservationModal` se abre desde **Reservar mesa** (arriba y en la portada) o desde **Reservar aquí** en cada sede (llega con esa sede elegida). Pide sede, fecha, hora, personas, nombre, celular, ocasión y notas.

- **Horas:** solo deja elegir horas en que el local está abierto, cada 30 minutos, hasta una hora antes de cerrar (`src/lib/horario.ts`). Si ese día está cerrado (hoy no hay ninguno) lo avisa y no deja enviar. Si es hoy, quita las horas que ya pasaron. El servidor revisa lo mismo antes de guardar.
- **Grupos:** con más de 6 personas y menos de 24 horas de anticipación muestra un aviso.
- **Al enviar:** guarda la reserva en la base de datos (aparece en /admin → Reservas con su sede) y muestra una pantalla de confirmación con el resumen, el botón **Confirmar por WhatsApp** (mensaje listo al restaurante) y **Agregar a mi calendario** (archivo .ics para el celular).
- Si la base de datos no está configurada, el resumen y el WhatsApp siguen funcionando.

### Boletín

En el pie de página hay un formulario de correo con casilla obligatoria de mayoría de edad y autorización de datos. Los correos quedan en la tabla `suscriptores` y se descargan en CSV desde /admin → Boletín.

---

## 6. Las cervezas y la animación de botellas

### 6.1 Datos: `src/lib/cervezas.ts`

Es el **único lugar** donde se definen las cervezas. Cada una tiene:

| Campo | Obligatorio | Ejemplo | Uso |
|---|---|---|---|
| `name` | sí | `"Cinto"` | Nombre grande y ficha |
| `style` | sí | `"PALE ALE"` | Estilo |
| `abv` | sí | `"4.3%"` | Grado de alcohol |
| `ibu` | no | `"25"` | Amargor |
| `notes` | sí | `"Suave, floral…"` | Descripción |
| `image` | sí | `cinto` (import) | Foto de la botella |
| `color` | no | `"#f2c230"` | Color de la luz que acompaña a la botella. Si falta, se calcula solo a partir de la foto. |

Cervezas actuales:

| Cerveza | Estilo | Alcohol | Imagen | Color |
|---|---|---|---|---|
| Cinto | IPA | 4.3% | `botella-cinto.webp` | `#f2c230` |
| Gayraca | Irish Red Ale | 5.0% | `botella-gayraca.webp` | `#d8342c` |
| Neguanje | Kölsch con maracuyá | 4.0% · 25 IBU | `botella-neguaje.webp` (el `id` sigue siendo `neguaje`) | `#b5cf2a` |
| Granate | Porter café | 6.0% | `botella-granate.webp` | `#4a5fd6` |
| Chengue | Pale Ale de lulo | 5.0% | `botella-chengue.webp` | `#3f9a5c` |
| Inca Inca | Golden con miel | 4.3% | `botella-inca.webp` | `#f07f1d` |

#### Cambiar la foto de una cerveza

1. Pon la imagen nueva en `src/assets/cervezas/` (JPG, PNG o WEBP).
2. Cambia el nombre del archivo en el `import` correspondiente de `cervezas.ts`.

Recomendaciones para la foto:
- Botella **vertical, centrada y de frente**.
- Mejor con **fondo transparente** (PNG o WEBP recortado). La animación lo detecta sola: muestra la botella flotando con una sombra suave.
- Si la foto trae fondo, la animación le funde los bordes con la página. Se ve mejor si el fondo es oscuro.
- Unos 1100 px de alto y menos de 300 KB.

#### Agregar o quitar una cerveza

Agrega o borra su bloque `{ … }` en la lista `beers`. La animación se adapta a cualquier cantidad: la sección se alarga o se acorta sola.

### 6.2 Animación: `src/components/BeerParade.tsx`

**Cómo se comporta:**
- La sección mide `100vh + (cantidad − 1) × 55vh` y tiene dentro una capa fija (`sticky`) del alto de la pantalla.
- Al bajar, las botellas se deslizan de una en una. La del centro se ve grande y nítida; las de los lados, más pequeñas, giradas en 3D, desenfocadas y más oscuras.
- Detrás aparece el nombre gigante en contorno. Alrededor hay una luz del color de la cerveza en foco, y debajo su ficha: número, estilo, alcohol y descripción.
- Para cambiar de cerveza hay flechas, puntos, clic en una botella lateral y, en el celular, deslizar el dedo hacia los lados.

**Cómo está hecha:**
- Usa solo React y CSS, sin librerías de animación.
- Lee el scroll con `requestAnimationFrame` únicamente mientras la sección está en pantalla (`IntersectionObserver`). Suaviza el movimiento y aplica las transformaciones directamente al estilo, sin volver a renderizar React en cada cuadro.
- Al cargar cada imagen, `useBeerLooks` la lee en un `canvas` para saber si tiene fondo transparente y, si la cerveza no trae `color`, para calcular uno.
- Los tamaños dependen de la pantalla: en escritorio, alto de botella `min(58% del alto, 560px)`; en celular, `min(46% del alto, 400px)`.
- Accesibilidad:
  - Una lista oculta en texto con todas las cervezas, para Google y los lectores de pantalla.
  - Botones con `aria-label`.
  - La ficha anuncia el cambio de cerveza (`aria-live`).
  - Quien tiene activado "reducir movimiento" en su dispositivo ve una cuadrícula fija en su lugar (`BeerGrid`).
- Las animaciones de entrada del nombre y de la ficha (`parade-name`, `parade-card`) están al final de `src/styles.css`.

**Ajustes rápidos en `BeerParade.tsx`:**

| Qué | Dónde |
|---|---|
| Separación entre botellas | `gap` dentro de `measure()` |
| Tamaño de las botellas | `H` y `W` dentro de `measure()` |
| Pausa al inicio y al final del recorrido | Constante `LEAD` (0.08) |
| Suavidad del movimiento | Factor `0.14` dentro de `tick()` |
| Giro, profundidad y desenfoque de las laterales | Función `paint()` |
| Largo de la sección | `height` del contenedor principal (`55vh` por cerveza) |

---

## 7. Imágenes (`src/assets/`)

| Archivo | Uso |
|---|---|
| `cervezas/portada-siete-olas.webp` + `portada-1800/1200/800.webp` | Portada. El navegador descarga la versión del tamaño de la pantalla (celular: 64–480 KB según la pantalla; computador: 248 KB) |
| `cervezas/botella-*.webp` | Botellas recortadas de la animación y de la tienda (~135 KB cada una) |
| `logo.webp` | Logo de la barra y el pie (8 KB; antes `logo.png` de 1,9 MB) |
| `arrecife-900.webp`, `arrecife-600.webp` | Foto de "Nuestra historia" (115 / 52 KB) |
| `ambiente-1200.webp`, `ambiente-700.webp` | Foto de Visítanos (67 / 29 KB) |
| `olas-textura.webp` | Textura de olas de fondo (19 KB) |
| `menu/*.webp` | Fotos de los platos (ver 12.4) |

**Ya no las usa el código** (se pueden borrar): `logo.png`, `Arrecife.jpg`, `ambience.jpg`, `waves-texture.jpg`, `carne.jpg`, `carnevip.jpg`, `arroz.jpg`, `burger.jpg`, `camarones.jpg`, `menu.jpg`, `food-*.jpg`, `Cervezas.jpg`, `Ipa Indian.jpg`, `Irish.jpg`, `Kolsh.jpg`, `Porter.jpg`, `Pale Ale.jpg`, `Golden.jpg`, `bottle-*.jpg`, `beer-golden.jpg`, `hero-beers.jpg` y `cervezas/cinto.webp`, `gayraca.webp`, etc. (las que no empiezan por "botella-").

Las fotos originales de la sesión profesional están en Google Drive, en la carpeta **FOTO CERVEZAS** (33 fotos de 13 a 22 MB). **No deben subirse tal cual a la web**: hay que reducirlas a WEBP de pocos cientos de KB, como las de esta tabla.

---|---|
| `cervezas/portada-siete-olas.webp` | Portada: las siete botellas en fila (2400 × 1638, 490 KB) |
| `cervezas/botella-*.webp` | Botellas recortadas de la animación (~135 KB cada una) |
| `cervezas/cinto.webp`, `gayraca.webp`, … (sin "botella-") | Versiones de botella con jarra. **No se usan**; se pueden borrar. |
| `Arrecife.jpg`, `food-*.jpg`, `burger.jpg`, `carne*.jpg`, `camarones.jpg`, `arroz.jpg`, `ambience.jpg`, `menu.jpg`, `logo.png`, `waves-texture.jpg` | Resto de secciones |
| `Cervezas.jpg`, `Ipa Indian.jpg`, `Irish.jpg`, `Kolsh.jpg`, `Porter.jpg`, `Pale Ale.jpg`, `Golden.jpg`, `bottle-*.jpg`, `beer-golden.jpg`, `hero-beers.jpg` | Fotos anteriores que ya no usa el código |

Las fotos originales de la sesión profesional están en Google Drive, en la carpeta **FOTO CERVEZAS** (33 fotos de 13 a 22 MB). **No deben subirse tal cual a la web**: hay que reducirlas a WEBP de pocos cientos de KB.

Algunas imágenes en uso pesan mucho para la web: `menu.jpg` 2,9 MB, `logo.png` 1,9 MB, `carnevip.jpg`, `camarones.jpg` y `carne.jpg` entre 1,6 y 1,8 MB. Conviene convertirlas a WEBP.

---

## 8. Estilo visual (`src/styles.css`)

Paleta "noche caribeña y cerveza ámbar", en variables CSS (formato `oklch`):

| Variable | Uso |
|---|---|
| `--background` | Azul océano nocturno (fondo) |
| `--foreground` | Blanco espuma (texto) |
| `--primary` / `--amber` | Ámbar dorado (botones, acentos) |
| `--secondary` | Turquesa |
| `--accent` / `--sunset` | Naranja atardecer |
| `--ocean`, `--foam` | Apoyo |

- **Fuentes:** *Fraunces* para títulos y *Inter* para texto, cargadas desde Google Fonts en `__root.tsx`.
- **Utilidades propias:** `text-gradient-amber`, `bg-hero-overlay`, `shadow-glow`.

---

## 9. Tienda en línea y pagos con Bold

### 9.1 Qué hace
En la sección **Tienda** (`#tienda`, componente `ArmaTuCaja.tsx`) el cliente:
1. Elige **Six pack** (6 cervezas, cualquier mezcla) o **Caja x24** (24 cervezas, **mínimo 6 por sabor**, por eso máximo 4 sabores). En la caja x24 los botones suman y restan de a 6.
2. Pasa a sus datos: tipo de entrega (domicilio en Santa Marta, recoger en la sede principal o en el Club), nombre, celular, correo, dirección si es domicilio, y dos casillas obligatorias: mayor de edad (Ley 124 de 1994) y tratamiento de datos (Ley 1581 de 2012).
3. Pulsa **Pagar con Bold**. El servidor revisa otra vez la caja, calcula el total y firma la orden; aparece el botón oficial de Bold y el cliente paga en la página segura de Bold (tarjeta, PSE, Nequi, etc.).
4. Bold lo devuelve a **`/pago`**, que muestra si el pago fue aprobado, rechazado o está pendiente, y ofrece enviar el pedido por WhatsApp.

Si Bold no está configurado, el formulario sigue funcionando y ofrece enviar el pedido por WhatsApp.

### 9.1.1 Encender o apagar el pago con Bold
**Hoy Bold está APAGADO**: la tienda solo recibe pedidos por WhatsApp. El cliente arma su caja, llena sus datos y el botón *Pedir por WhatsApp* abre el chat con el pedido completo (sabores, entrega, total, nombre, celular y correo).

Para encender Bold, cambia **una sola línea** en `src/lib/tienda.ts`:

```ts
export const PAGO_BOLD_ACTIVO = false; // ← cambia a true para activar Bold
```

Con `true` vuelve el botón *Pagar con Bold* (además deben estar guardadas `BOLD_API_KEY` y `BOLD_SECRET_KEY`, sección 9.3). El servidor también respeta este interruptor: con `false` no prepara ningún pago aunque alguien lo intente.

### 9.2 Cambiar precios, cajas y entregas: `src/lib/tienda.ts`
- **Precios por definir:** el six pack, la caja x24 y el domicilio tienen `null`. La web muestra "Por confirmar" / "Según la zona", el cliente pide por WhatsApp y el mensaje dice "Valor: por confirmar". Bold no cobra nada mientras algún precio sea `null`, aunque esté encendido.
- Cuando tengas el precio, cambia `null` por el número (sin puntos, por ejemplo `54000`). El domicilio puede quedar en `null` si depende de la zona; las opciones de recoger cuestan `0`.
- `CAJAS`: tamaño, mínimo por sabor y precio de cada caja.
- `ENTREGAS`: opciones de entrega, dirección y costo.
- El precio se calcula **en el servidor** (`pago-bold.ts`), así nadie puede cambiarlo desde el navegador.
- Los sabores salen de `src/lib/cervezas.ts` (campo `id`). Si agregas una cerveza, aparece sola en la tienda.

### 9.3 Activar Bold
1. Crea la cuenta en **bold.co** y entra al panel → *Integraciones* → *Botón de pagos*. Copia la **llave de identidad** y la **llave secreta**. Empieza con las **llaves de prueba**.
2. Guárdalas como **secretos** en Cloudflare (sección 11.3):
   - `BOLD_API_KEY` = llave de identidad
   - `BOLD_SECRET_KEY` = llave secreta
3. **Nunca** pongas la llave secreta en el código ni en GitHub. Solo la lee `pago-bold.ts`, que corre en el servidor.
4. En local se prueban así: `BOLD_API_KEY=... BOLD_SECRET_KEY=... npm run dev` (o en un archivo `.env` que **no** se suba).
5. Haz una compra de prueba completa, revisa que llegue al panel de Bold y luego cambia a las llaves de producción.

Detalles técnicos: la firma de integridad es SHA-256 de `{orderId}{monto}{COP}{llaveSecreta}`; la orden tiene formato `SO-<tiempo>-<aleatorio>`; Bold devuelve a `https://<dominio>/pago?bold-order-id=…&bold-tx-status=…`. El botón de Bold **no funciona dentro de un iframe**: pruébalo en el sitio publicado o en `npm run dev`.

### 9.4 Importante antes de vender
- Configura el **aviso de pagos (webhook)** de Bold (sección 10.3). Con él, cada pedido pasa solo a "Pagado" en /admin. **Despacha solo pedidos en estado "Pagado"**: el estado que trae la dirección de `/pago` no cuenta.
- Cada pedido se guarda como "Pendiente" antes de abrir Bold. Si Bold no avisa, `/pago` y el panel le preguntan a Bold directamente por esa referencia.
- Revisa con un asesor los requisitos para vender alcohol en línea y a domicilio en Santa Marta (verificación de edad al entregar, horarios, facturación electrónica).

### 9.5 Cómo llegar a la segunda sede
En **Visítanos** cada sede (principal y **Club Siete Olas, Calle 29b #8-20 Esquina**) tiene su botón "Cómo llegar", que abre Google Maps con la ruta. Se cambian en `SEDES` al inicio de `index.tsx` (campo `maps`).

---

## 10. Base de datos y panel de administración

### 10.1 Qué se guarda
| Tabla | Qué guarda | Lo llena |
|---|---|---|
| `pedidos` | Cada compra: caja, sabores, entrega, datos del cliente, total y estado (`pendiente` → `pagado` → `despachado`, o `rechazado` / `anulado` / `cancelado`). | La tienda al pulsar *Pagar con Bold*; el webhook de Bold; el panel |
| `eventos_bold` | Cada aviso que manda Bold, tal cual llega, con lo que se hizo con él. Sirve de auditoría y evita procesar un aviso dos veces. | El webhook |
| `reservas` | Reservas de mesa con sede, fecha, hora y estado (`nueva`, `confirmada`, `atendida`, `cancelada`). | El formulario de reservas; el panel |
| `suscriptores` | Correos del boletín con su autorización de datos. | El pie de página; el panel (dar de baja) |

Todas las tablas tienen la seguridad por filas (RLS) activada y **sin acceso público**: solo el servidor de la web, con la llave `service_role`, puede leerlas o escribirlas. El navegador nunca habla directo con Supabase.

### 10.2 Crear la base de datos (una sola vez)
1. Crea una cuenta en **supabase.com** → *New project*. Región sugerida: **East US (North Virginia)** o **São Paulo**. Guarda la contraseña de la base de datos en un lugar seguro.
2. En el proyecto: *SQL Editor* → *New query* → pega todo `supabase/schema.sql` → *Run*. Se puede volver a correr sin dañar nada.
3. En *Project Settings* → *API* copia:
   - **Project URL** → variable `SUPABASE_URL`
   - **service_role** (en *API keys*, la secreta) → variable `SUPABASE_SERVICE_ROLE_KEY`
   ⚠️ La `service_role` salta toda la seguridad: **solo** va como secreto en Cloudflare, nunca en el código, en GitHub ni en variables que empiecen por `VITE_`.
4. Ver los datos: en Supabase, *Table Editor* muestra cada tabla como una hoja. Para el día a día usa el panel /admin.

### 10.3 Aviso de pagos de Bold (webhook)
1. En el panel de Bold → *Integraciones* → *Webhooks*, agrega la dirección `https://cerveceriasieteolas.com/api/bold/webhook`.
2. Cada aviso se verifica con la llave secreta (`x-bold-signature`: HMAC-SHA256 del cuerpo en Base64). Un aviso con firma falsa se rechaza.
3. Antes de marcar un pedido como **pagado**, el servidor revisa que la **referencia, el monto y la moneda** coincidan con el pedido guardado. Si no, queda anotado en `eventos_bold` y el pedido no cambia.
4. Un rechazo que llega tarde no borra un pago ya aprobado; los avisos repetidos se ignoran.
5. **Modo pruebas:** Bold firma los avisos de prueba con una llave vacía. Para aceptarlos, agrega la variable `BOLD_WEBHOOK_PRUEBAS=1` mientras pruebas y **bórrala al pasar a producción**.

### 10.4 Panel /admin
- Dirección: `https://cerveceriasieteolas.com/admin` (no aparece en Google).
- Se entra con la contraseña de la variable `ADMIN_PASSWORD` (mínimo 12 caracteres). La sesión dura 12 horas. Cambiar la contraseña cierra todas las sesiones.
- **Pedidos:** por atender, pagados, despachados, etc.; total vendido en 90 días; botones de WhatsApp y correo del cliente; *Marcar despachado*; *Cancelar* (solo pendientes).
- **Reservas:** próximas reservas por día; *Confirmar*, *Atendida*, *Cancelar*; WhatsApp del cliente.
- **Boletín:** lista de suscriptores, *Dar de baja* y *Descargar CSV* (para Mailchimp, Brevo, etc.).
- Se actualiza solo cada minuto.

---

## 11. Publicación en Cloudflare (sin Lovable)

### 11.1 Qué se quitó de Lovable
- El paquete `@lovable.dev/vite-tanstack-config` (ahora `vite.config.ts` tiene su propia configuración).
- `src/lib/lovable-error-reporting.ts` y su uso en `__root.tsx`.
- `bunfig.toml` (era de Lovable y el proyecto usa npm) y el aviso de Lovable en `AGENTS.md`.
- La carpeta `.lovable/` (datos de la plantilla de Lovable) y el archivo `gitignore` sin punto, reemplazado por `.gitignore`.
- La web ya no necesita Lovable para compilar ni para publicarse.

### 11.2 Desconectar el proyecto en Lovable
Esto se hace en tu cuenta, una sola vez y **después** de que la web esté publicada en Cloudflare con tu dominio:
1. En Lovable, abre el proyecto → *Project settings* → *Git* → *GitHub* → menú del repositorio → **Disconnect**. El código queda intacto en GitHub y Lovable deja de sincronizar.
2. Si el dominio `cerveceriasieteolas.com` estaba conectado en Lovable (*Project settings* → *Domains*), quítalo de ahí **antes** de conectarlo en Cloudflare.
3. En GitHub → *Settings* → *Applications* → *Installed GitHub Apps* → **Lovable** → *Configure*: quita el acceso al repositorio `Cerveceria-Siete-Olas` (o desinstala la app si no tienes más proyectos en Lovable).
4. Opcional: archiva o borra el proyecto en Lovable.

### 11.3 Primera publicación
1. Crea una cuenta en **cloudflare.com** (plan gratis sirve) y, si el dominio no está ahí, agrégalo (*Add a domain*) y cambia los servidores DNS en tu registrador a los que indique Cloudflare.
2. En la carpeta del proyecto:
   ```bash
   npm install
   npx wrangler login          # abre el navegador para autorizar
   npm run deploy              # compila y publica el Worker "cerveceria-siete-olas"
   ```
3. Guarda los secretos (uno por uno; pide el valor y no queda en ningún archivo):
   ```bash
   npx wrangler secret put SUPABASE_URL
   npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
   npx wrangler secret put BOLD_API_KEY
   npx wrangler secret put BOLD_SECRET_KEY
   npx wrangler secret put ADMIN_PASSWORD
   ```
   También se pueden poner en el panel: *Workers & Pages* → `cerveceria-siete-olas` → *Settings* → *Variables and Secrets* (tipo **Secret**).
4. Conecta el dominio: *Workers & Pages* → `cerveceria-siete-olas` → *Settings* → *Domains & Routes* → *Add* → *Custom domain* → `cerveceriasieteolas.com` (y `www.cerveceriasieteolas.com` si lo usas).
5. Prueba: la página carga, /admin pide contraseña, una compra de prueba con llaves de prueba de Bold aparece en el panel.

### 11.4 Publicar automático al subir a GitHub (opcional)
En Cloudflare: *Workers & Pages* → `cerveceria-siete-olas` → *Settings* → *Build* → conectar el repositorio de GitHub, rama `main`, comando de build `npm run build`, comando de deploy `npx wrangler deploy`. Desde ahí, cada push a `main` se publica solo.

### 11.5 Variables de entorno (resumen)
| Variable | Para qué | Dónde se consigue |
|---|---|---|
| `SUPABASE_URL` | Dirección de la base de datos | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Llave secreta del servidor | Supabase → Project Settings → API keys |
| `BOLD_API_KEY` | Llave de identidad de Bold | Bold → Integraciones → Botón de pagos |
| `BOLD_SECRET_KEY` | Llave secreta de Bold (firma pagos y avisos) | Igual |
| `ADMIN_PASSWORD` | Contraseña del panel /admin (12+ caracteres) | La inventas tú |
| `BOLD_WEBHOOK_PRUEBAS` | `1` solo mientras pruebas avisos de Bold | — |

Si falta la base de datos, la web sigue funcionando (reservas por WhatsApp, pago sin registro). Si faltan las llaves de Bold, la tienda ofrece pedir por WhatsApp. Si falta `ADMIN_PASSWORD`, el panel queda cerrado.

---

## 12. Menú digital (`/menu`)

> **Estado actual: la página `/menu` está APAGADA** (`MENU_PAGINA_ACTIVA = false` en `src/lib/menu.ts`).
> - Quien entra a `/menu` (o a un QR viejo) va a la carta de Pirpos, y los botones "Ver la carta completa" llevan allá en otra pestaña.
> - La sección **Cocina** de la portada sí funciona: los 6 más pedidos con foto y precio, la ficha del plato, la pinta sugerida y "Tu pedido" por WhatsApp.
> - En /admin → Menú se siguen cambiando precios, «Más pedidos» y agotados (se ven en Cocina). Los QR de mesas están ocultos.
> - El mapa del sitio no incluye `/menu`.
>
> Para encenderla: cambia a `MENU_PAGINA_ACTIVA = true`, haz commit y push. Todo lo de abajo describe la página encendida.

### 12.1 Qué ve el cliente
`https://cerveceriasieteolas.com/menu` (enlazado desde "Ver menú completo" y desde la sección Cocina):
- **Buscador** (sin importar tildes) y **filtros**: Para compartir, Picante, Vegetariano, Sin mariscos, Sin cerdo.
- **Los más pedidos** (carrusel) y **combos con cerveza** (solo los que tienen precio).
- **Categorías** fijas arriba con el número de platos; tarjetas con foto, etiquetas (Picante, Vegetariano, Mariscos, Para 2+), cerveza sugerida y precio.
- **Ficha del plato** al tocarlo: foto grande, descripción completa, cerveza sugerida, adiciones (patacón, guacamole, papa) que suman al total y botón **Pedir por WhatsApp** (al 302 486 6088) con el pedido escrito.
- **ES / EN**: arranca en inglés si el teléfono está en otro idioma y recuerda la elección.
- **Agotado hoy**: el plato sale en gris y sin botón de pedir.
- **Sin señal**: después de abrirlo una vez, el menú queda guardado en el teléfono (`public/sw.js`).
- **QR de mesa**: `/menu?mesa=7` muestra "Mesa 7" y lo agrega al mensaje de WhatsApp.

### 12.2 Cambiar precios, destacados y agotados (sin tocar código)
`/admin` → pestaña **Menú**:
- **Precio**: escríbelo y sal del campo (o Enter); se guarda solo.
- **Más pedidos**: enciende los platos que salen en el carrusel.
- **Disponible hoy**: apágalo para marcarlo "Agotado hoy". Vuelve solo al día siguiente (hora de Colombia).
- **QR para las mesas**: escribe el número de mesa y descarga el SVG para imprimir. Sin número, sale un QR general.

Estos cambios se guardan en la tabla `menu_ajustes` de Supabase (corre otra vez `supabase/schema.sql`, que ya la incluye) y mandan sobre lo que dice `src/lib/menu.ts`. Sin base de datos, el menú funciona con los datos del archivo.

### 12.3 Agregar o cambiar platos y textos: `src/lib/menu.ts`
- Cada plato es una línea `p("id", "categoría", foto, precio, [etiquetas], "Cerveza", [nombre ES, descripción ES], [nombre EN, descripción EN], destacado)`.
- **El `id` no se cambia** una vez publicado: es con lo que /admin guarda sus ajustes.
- Etiquetas: `picante`, `veg`, `mariscos`, `grupo` (Para 2+) y `cerdo` (no se muestra, solo sirve para el filtro "Sin cerdo").
- **Combos**: en `COMBOS`, pon el precio (`precio: 52000`) para que aparezcan; con `null` no se muestran.
- **Adiciones**: en `ADICIONES`.
- Textos y precios tomados de la carta de Pirpos (diciembre 2026). Revisa que estén al día.

### 12.4 Fotos de los platos
- Están en `src/assets/menu/`, cada una en dos tamaños: `nombre.webp` (1200 px de ancho) y `nombre-480.webp` (480 px). La web elige el tamaño según la pantalla.
- Salen de la carpeta de Drive "resolución alta" (fotos DAG-…), recortadas en 4:3 y con el mismo ajuste de color.
- Para una foto nueva: exporta las dos versiones en WebP, ponlas en `src/assets/menu/`, impórtalas al inicio de `menu.ts`, agrégalas a `FOTOS` y escribe su clave en el plato.
- **Por revisar:** la foto de *Costilla BBQ* (DAG-94) y la de *Tenders de pescado* (DAG-67) se eligieron por parecido; cámbialas si no son esos platos. 13 platos no tienen foto y muestran su inicial.

---

### 12.5 Adelanto en la página principal

La sección **Cocina** de la portada (`src/components/AdelantoMenu.tsx`) muestra hasta 6 platos marcados como **Más pedidos** (con foto y sin agotar), con foto, precio, una línea de descripción y la cerveza sugerida. Los botones de categoría llevan a esa parte de `/menu` (`/menu#menu-mar`, etc.). Al tocar un plato se abre la misma ficha del menú, con adiciones y pedido por WhatsApp, sin salir de la portada.

No tiene datos propios: usa `src/lib/menu.ts` y los ajustes del panel (la ruta `/` carga `obtenerAjustesMenu()`). Para cambiar qué platos salen, activa o apaga **Más pedidos** en /admin → Menú.

### 12.6 Pedido de varios platos ("Tu pedido")

En la ficha de cada plato, el botón principal es **Agregar al pedido**. Al agregar algo aparece una barra fija abajo ("Tu pedido · 3 platos · 1 pinta · $112.000"). Al tocarla se abre el detalle, donde el cliente puede:

- cambiar cantidades (− / +), o vaciar el pedido (pide tocar dos veces);
- escribir mesa o nombre (si no entró por el QR de una mesa) y una nota para la cocina;
- enviar todo en **un solo mensaje de WhatsApp**, en español, con cantidades, adiciones, subtotales, total y la mesa.

La ficha también tiene **"+ Agregar una Cinto"** (la cerveza sugerida del plato): suma una pinta al pedido. Su precio está en `PINTA` (`src/lib/menu.ts`, $20.000) y se cambia sin tocar código en /admin → Menú → **Pinta de la casa**. Debajo sigue el enlace **"O pide solo este plato por WhatsApp"**.

El pedido se guarda en el navegador del cliente (`localStorage`, `src/lib/pedido.ts`): sigue ahí si pasa de la portada a /menu o recarga. Solo guarda qué platos y cuántos; los precios se leen siempre del menú actual. Si un plato se marca agotado, sale en el pedido como "Agotado hoy" y no se envía.

## 13. Problemas conocidos y pendientes

| # | Problema | Dónde | Recomendación |
|---|---|---|---|
| 1 | Ya existe `.gitignore` (antes se llamaba `gitignore` sin punto y Git no lo aplicaba), pero `node_modules/`, `.output/` y `.wrangler/` **siguen dentro del repositorio** de antes. | raíz | Sacarlas una vez: `git rm -r --cached node_modules .output .wrangler` y hacer commit. Los archivos siguen en tu equipo. |
| 2 | ~~La página declaraba idioma inglés.~~ Ahora es `es-CO` y las páginas de error están en español. | `__root.tsx` | Resuelto. |
| 3 | ~~El mapa del sitio no tenía dominio.~~ Ahora usa `https://cerveceriasieteolas.com` e incluye `/menu`. | `sitemap[.]xml.ts` | Resuelto. |
| 4 | Sin imagen para cuando se comparte el enlace en redes (`og:image`) y sin datos estructurados para Google. | `__root.tsx` | Agregar `og:image` y una ficha de negocio (JSON-LD tipo `Brewery` con dirección, horario y menú). |
| 5 | `menu-siete-olas.pdf` es un PDF de prueba de 1,6 KB y ya no se usa (el menú está en `/menu`). | `public/` | Eliminarlo. |
| 6 | ~~Neguaje repetía la descripción de Gayraca y el nombre estaba escrito de dos formas.~~ Ahora es **Neguanje** en toda la web, con el estilo de la etiqueta (Kölsch con maracuyá) y una descripción propuesta. | `cervezas.ts` | Confirmar la descripción. |
| 7 | ~~Estilos y descripciones que no cuadraban (Chengue, Inca Inca).~~ Los estilos ahora son los de las etiquetas: Cinto IPA, Gayraca Irish Red Ale, Neguanje Kölsch con maracuyá, Granate Porter café, Chengue Pale Ale de lulo, Inca Inca Golden con miel. Las descripciones de Neguaje, Chengue e Inca Inca son propuestas. | `cervezas.ts` | Confirmar las descripciones. |
| 8 | El jueves abre a las 10:30 y los demás días a las 11:30. | `src/lib/horario.ts` | Confirmar si es correcto (también decide qué horas se pueden reservar). |
| 9 | ~~"Club Siete Olas" tenía la etiqueta `Placeholder`.~~ Ahora dice "Segunda sede". | — | Resuelto. |
| 10 | Las reseñas no enlazan a la fuente (Tripadvisor). | `T.es.visita.resenas` | Agregar el enlace o la fuente. |
| 11 | El texto dice "seis cervezas", pero la portada muestra siete botellas (incluye Arrecife). | `Hero`, `Beers` | Decidir si Arrecife entra en la carta. |
| 12 | ~~Algunas imágenes pesaban más de 1 MB.~~ Ahora todas las que se usan son WEBP livianas. Quedan archivos viejos sin uso. | `src/assets/` | Resuelto. Se pueden borrar los de la lista de la sección 7. |
| 13 | Sin analítica ni aviso de mayoría de edad (+18), ni leyenda legal de alcohol en el pie de página. | — | Ver propuestas en la vista previa (Ley 30 de 1986, Ley 124 de 1994, Ley 1581 de 2012). |
| 14 | Precios de la tienda por definir (six pack, caja x24 y domicilio). | `tienda.ts` | Ver sección 9.2. |
| 15 | El panel no envía avisos (correo o WhatsApp) cuando entra un pedido o una reserva. | — | Se puede agregar con un servicio de correo (p. ej. Resend) desde `src/server/pedidos.ts`. |

---

## 14. Historial de cambios recientes

**Diciembre de 2026**
- **Menú digital `/menu`**: 30 platos con fotos, buscador, filtros, maridaje, ficha con adiciones y pedido por WhatsApp, ES/EN, sin conexión, QR por mesa; pestaña **Menú** en /admin para precios, destacados y agotados (22 dic).
- **Adelanto del menú en la portada**: la sección Cocina muestra los más pedidos con foto y precio, categorías que llevan a /menu y la ficha del plato con pedido por WhatsApp (22 dic).
- **Pedido de varios platos y pinta sugerida**: botón "Agregar al pedido", barra "Tu pedido" con un solo mensaje de WhatsApp, "+ Agregar una Cinto" en cada ficha y precio de la pinta editable en /admin. Protección CSRF en las funciones del servidor (`src/start.ts`) (23 dic).
- **Portada más corta, bilingüe y liviana**: de 13 a 9 secciones (sin repetir menú, sedes ni reseñas), botón ES / EN en toda la web, imágenes en WEBP del tamaño justo (el logo pasó de 1,9 MB a 8 KB), y reservas con sede, horas según el horario, confirmación con resumen, WhatsApp y calendario. Teléfono visible corregido a +57 302 486 6088 (23 dic).
- **Barra de navegación** en todas las pantallas (☰ en celular), con la sección actual resaltada; estilos de cerveza tomados de las etiquetas y descripciones corregidas (23 dic).
- **Página `/menu` apagada** con el interruptor `MENU_PAGINA_ACTIVA` para publicar el resto; `/menu` lleva a la carta de Pirpos (23 dic).
- **Pago con Bold apagado temporalmente** (`PAGO_BOLD_ACTIVO = false` en `tienda.ts`); la tienda pide por WhatsApp (16 dic).
- **Salida de Lovable**: configuración propia de Vite, publicación en Cloudflare con Wrangler, sin paquetes ni código de Lovable (10 dic).
- **Base de datos Supabase**: pedidos, avisos de Bold, reservas y boletín; **panel privado /admin**; **webhook de Bold** con verificación de firma (10 dic).
- Reservas con elección de sede; formulario de boletín en el pie de página; páginas de error en español (10 dic).
- **Tienda en línea**: arma tu six pack o caja x24 (mínimo 6 por sabor), entrega o recogida, pago con **Bold** y página de regreso `/pago` (10 dic).
- Enlace **Cómo llegar** al Club Siete Olas (segunda sede) y enlace Tienda en el menú (10 dic).
- Nueva **animación de botellas que se deslizan** (`BeerParade`) en la sección Cervezas, en lugar de la cuadrícula.
- Los datos de las cervezas pasaron a `src/lib/cervezas.ts`.
- Portada con la foto profesional de las siete botellas (`portada-siete-olas.webp`).
- Botellas recortadas sobre fondo transparente para la animación (`botella-*.webp`).
- Animaciones de entrada `parade-name` y `parade-card` en `styles.css`.
