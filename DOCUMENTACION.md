# Cervecería Siete Olas · Documentación del sitio web

Sitio de una sola página de **Siete Olas Cervecería Artesanal** (Santa Marta, Colombia), publicado en **cerveceriasieteolas.com**.

Última actualización de este documento: 10 de diciembre de 2026 (base de datos, panel y salida de Lovable).

---

## 1. Resumen

| | |
|---|---|
| **Qué es** | Página de presentación con carta de cervezas, **tienda en línea (six pack y caja x24 con pago Bold)**, cocina, menú, experiencias, franquicia, puntos de venta, reservas y boletín. Pedidos, reservas y suscriptores se guardan en **Supabase** y se gestionan en el panel privado **/admin**. |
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
│   └── menu-siete-olas.pdf     (PDF de prueba de 1,6 KB; ver sección 12)
├── src/
│   ├── assets/                 Imágenes que importa el código
│   │   └── cervezas/           Botellas recortadas y foto de portada (ver sección 6)
│   ├── server/                 ★ Código SOLO de servidor (llaves secretas). Nunca llega al navegador
│   │   ├── db.ts               Conexión a Supabase
│   │   ├── bold.ts             Verifica la firma de los avisos de Bold y consulta pagos
│   │   ├── pedidos.ts          Aplica un aviso de Bold a un pedido (pagado, rechazado…)
│   │   ├── sesion.ts           Sesión del panel /admin
│   │   └── cripto.ts           SHA-256, HMAC y comparación segura
│   ├── components/
│   │   ├── BeerParade.tsx      Animación de botellas que se deslizan
│   │   ├── ArmaTuCaja.tsx      ★ Tienda: arma tu six pack o caja x24 y paga con Bold
│   │   └── ui/                 Componentes shadcn/ui
│   ├── hooks/use-mobile.tsx
│   ├── lib/
│   │   ├── cervezas.ts         ★ Datos de las cervezas (id, nombre, estilo, foto, color)
│   │   ├── tienda.ts           ★ Precios, cajas, reglas y costos de entrega de la tienda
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
│   │   ├── admin.tsx           ★ Panel privado /admin (pedidos, reservas, boletín)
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
| Barra de navegación | `Nav` | — | Logo, enlaces a cada sección y botón **Reservar mesa** |
| Portada | `Hero` | `#top` | Foto de las siete botellas, título "Los buenos momentos nunca terminan." y botones |
| Nosotros | `About` | — | Historia y presentación |
| Cervezas | `Beers` | `#cervezas` | Título de la carta y la animación **BeerParade** |
| Cocina | `Gastronomy` | `#cocina` | Platos destacados (`FoodCard`) |
| Menú | `Menu` | `#menu` | Enlace al menú digital en Pirpos |
| Experiencias | `Experiences` | `#experiencias` | Cursos, visitas, eventos y stands con precio; cada uno abre WhatsApp con un mensaje listo |
| Franquicia | `Franchise` | `#franquicia` | Invitación a franquiciar, por WhatsApp o correo |
| Dónde comprar | `WhereToFind` | `#donde` | Puntos de venta |
| Ambiente | `Ambience` | `#ambiente` | Fotos y texto del lugar |
| Reseñas | `Testimonials` | — | Tres reseñas |
| Visítanos | `Visit` | `#visitanos` | Dirección, teléfono, correo, redes, horario y botón de reservar |
| Pie de página | `Footer` | — | Logo, redes y enlaces |
| Reservas | `ReservationModal` | — | Formulario que arma el mensaje y abre WhatsApp |

### Dónde se edita cada dato

| Dato | Ubicación |
|---|---|
| Número de WhatsApp | `WHATSAPP_NUMBER` al inicio de `index.tsx` (`573235981754`) |
| Cervezas | `src/lib/cervezas.ts` (ver sección 6) |
| Reseñas | Lista `testimonials` en `index.tsx` |
| Horario | Lista `hours` en `index.tsx` |
| Experiencias y precios | Lista dentro de `Experiences()` (campos `title`, `desc`, `price`, `subject`) |
| Puntos de venta | Lista `points` dentro de `WhereToFind()` |
| Dirección, teléfono, correo, redes | Escritos dentro de `Visit()` y `Footer()` |
| Enlace del menú | `Menu()` → `https://menu.pirpos.com/menu/699f817611792336c05a9a21` |
| Título y descripción para Google | `head()` en `src/routes/__root.tsx` |

### Datos de contacto actuales

- **Dirección:** Calle 19 #4-12, Santa Marta, Magdalena
- **Teléfono / WhatsApp:** +57 323 598 1754
- **Correo:** cerveceriasieteolas@gmail.com
- **Instagram:** instagram.com/sieteolascerveceria
- **Facebook:** facebook.com/Losbueosmomentosnuncaterminan
- **Horario:** domingo cerrado · lunes 17:30–22:30 · martes, miércoles, viernes y sábado 11:30–22:00 · jueves 10:30–22:00

### Reservas

`ReservationModal` pide nombre, teléfono, **sede**, fecha, hora, número de personas, ocasión y notas. Al enviar, **guarda la reserva en la base de datos** (aparece en /admin → Reservas) y abre `wa.me/573235981754` con el mensaje armado. Si la base de datos no está configurada, sigue funcionando solo por WhatsApp.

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
| Cinto | Pale Ale | 4.3% | `botella-cinto.webp` | `#f2c230` |
| Gayraca | Red Ale | 5.0% | `botella-gayraca.webp` | `#d8342c` |
| Neguaje | Con Maracuyá | 4.0% · 25 IBU | `botella-neguaje.webp` | `#b5cf2a` |
| Granate | Café | 6.0% | `botella-granate.webp` | `#4a5fd6` |
| Chengue | Lulo | 5.0% | `botella-chengue.webp` | `#3f9a5c` |
| Inca Inca | Miel | 4.3% | `botella-inca.webp` | `#f07f1d` |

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
- `PRECIOS_PROVISIONALES = true` muestra la etiqueta "Precios de ejemplo". **Los precios actuales ($54.000 six pack, $199.000 caja x24, $8.000 domicilio) son de ejemplo.** Pon los reales y cambia la constante a `false`.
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
En **Dónde encontrarnos** y en **Visítanos** hay un enlace "Cómo llegar" para el **Club Siete Olas (Calle 29b #8-20 Esquina)**, además del de la sede principal. Los enlaces abren Google Maps con la ruta. Se cambian en `WhereToFind()` y `Visit()` de `index.tsx` (campo `maps`).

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

## 12. Problemas conocidos y pendientes

| # | Problema | Dónde | Recomendación |
|---|---|---|---|
| 1 | Ya existe `.gitignore` (antes se llamaba `gitignore` sin punto y Git no lo aplicaba), pero `node_modules/`, `.output/` y `.wrangler/` **siguen dentro del repositorio** de antes. | raíz | Sacarlas una vez: `git rm -r --cached node_modules .output .wrangler` y hacer commit. Los archivos siguen en tu equipo. |
| 2 | ~~La página declaraba idioma inglés.~~ Ahora es `es-CO` y las páginas de error están en español. | `__root.tsx` | Resuelto. |
| 3 | El mapa del sitio no tiene dominio (`BASE_URL = ""`). | `sitemap[.]xml.ts` | `BASE_URL = "https://cerveceriasieteolas.com"`. |
| 4 | Sin imagen para cuando se comparte el enlace en redes (`og:image`) y sin datos estructurados para Google. | `__root.tsx` | Agregar `og:image` y una ficha de negocio (JSON-LD tipo `Brewery` con dirección, horario y menú). |
| 5 | `menu-siete-olas.pdf` es un PDF de prueba de 1,6 KB. | `public/` | Reemplazarlo por el menú real o eliminarlo. |
| 6 | Neguaje tiene la misma descripción que Gayraca ("Maltas tostadas, caramelo suave…"). | `cervezas.ts` | Escribir su descripción real (Kölsch con maracuyá). |
| 7 | Chengue dice "Lulo" en el estilo, pero su descripción habla de "plátano y clavo". | `cervezas.ts` | Unificar. |
| 8 | El jueves abre a las 10:30 y los demás días a las 11:30. | `hours` | Confirmar si es correcto. |
| 9 | ~~"Club Siete Olas" tenía la etiqueta `Placeholder`.~~ Ahora dice "Segunda sede". | `WhereToFind()` | Resuelto. |
| 10 | Las reseñas no enlazan a la fuente (Tripadvisor). | `testimonials` | Agregar el enlace o la fuente. |
| 11 | El texto dice "seis cervezas", pero la portada muestra siete botellas (incluye Arrecife). | `Hero`, `Beers` | Decidir si Arrecife entra en la carta. |
| 12 | Algunas imágenes pesan más de 1 MB. | `src/assets/` | Ver sección 7. |
| 13 | Sin analítica ni aviso de mayoría de edad (+18), ni leyenda legal de alcohol en el pie de página. | — | Ver propuestas en la vista previa (Ley 30 de 1986, Ley 124 de 1994, Ley 1581 de 2012). |
| 14 | Precios de la tienda de ejemplo. | `tienda.ts` | Ver sección 9.2. |
| 15 | El panel no envía avisos (correo o WhatsApp) cuando entra un pedido o una reserva. | — | Se puede agregar con un servicio de correo (p. ej. Resend) desde `src/server/pedidos.ts`. |

---

## 13. Historial de cambios recientes

**Diciembre de 2026**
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
