# Hurry to the Top

## Descripción

El juego consiste en una competición entre 2 y 10 jugadores que compiten por
llegar al final de un circuito de obstáculos. Deberán partir del mismo lugar
y evitar colisionar con obstáculos en el camino. El juego pretende ser
jugable desde navegadores web, ya sea de escritorio o móviles. Esta basado en
partidas multijugador respaldadas por un servidor que gestione el estado de las
partidas del juego centralizadamente.

A continuación, algunas mecánicas principales que caracterizan el juego
propiamente eximiendo funcionalidades externas a las mecánicas de partidas:

- Los jugadores partirán de una línea de salida delimitada en el mapa del
circuito, y en cuanto el juego determine el inicio, los jugadores podrán
mover su avatar mediante clic izquierdo (en escritorio) o tap en la pantalla
(en móvil). El juego sincronizará el movimiento de los jugadores en tiempo real
para permitir colisiones entre ellos y los obstáculos del mapa.
- Los jugadores al colisionar con un obstáculo, ya sea, un muro, una caja
movediza, y otros jugadores, "rebotarán" hacia el camino mas corto en sentido
contrario al que venían dentro de su trayectoria. Por ejemplo, si avatar A corre
desde la izquierda por abajo hacia un punto, y colisiona con un muro, entonces
se moverá ligeramente hacia la izquierda o abajo dependiendo de cuál distancia
sea más corta.
- Los jugadores pueden colisionar con obstáculos que los puedan "matar", es
decir, su avatar desaparecerá de la posicion en que se encontraba y reaparecera
1 segundo después en el centro del enfoque de la cámara actual de la partida.
- El mapa se establecerá al inicio de las partidas y habrá una cámara de enfoque
de la partida que siga a un ritmo constante, aunque este se puede ver afectado
si algún jugador lleva la delantera, por lo que entonces la cámara se moverá
junto a ese jugador. Esto provocará que jugadores mas atrasados, sean presa del
borde del mapa.
- Si un jugador es rebasado por el borde inferior del mapa morirá y tendrá una
penalización temporal. Es decir, aunque llegue a reaparecer en el centro del
enfoque de la cámara del juego y llegue a la delantera, al final su puntuación
de tiempo tendra una penalización dependiendo del puntaje que haya obtenido.
- En determinadas zonas del circuito aparecerán plataformas de impulso. Cuando
un jugador pase sobre una de estas plataformas, su avatar recibirá
automáticamente un aumento temporal de velocidad durante 2 segundos. Mientras
el efecto esté activo, el jugador conservará las mismas reglas de colisión y
podrá seguir rebotando o muriendo si entra en contacto con un obstáculo
peligroso. El servidor será el encargado de determinar cuándo inicia y termina
el efecto para que todos los jugadores observen el mismo estado.
- Durante la partida aparecerán zonas de terreno lento ubicadas en puntos
específicos del circuito. Cuando un jugador entre en una de estas zonas, su
velocidad de desplazamiento se reducirá mientras permanezca dentro de ella y
volverá a su velocidad normal inmediatamente después de salir. Estas zonas
afectarán a todos los jugadores por igual y su ubicación será establecida al
cargar el mapa de la partida, obligando a los jugadores a decidir entre
atravesarlas directamente o buscar una ruta alternativa.

Los requisitos anteriores corresponden al listado de funcionalidades que
describen concretamente la dinámica de juego **en partida**. Adicional a esta
lista se tienen previstas unas pantallas que conformaran parte del sitio
completo.
Entre esas pantallas se contempla una "landing page", pantalla de "About" acerca
de los autores, una pantalla de "lobby", una pantalla de inicio de sesion. Se
contempla también agregar un sistema de tabla de puntuaciones globales,
funcionalidad de configuración de audio y lenguaje en la pantalla de lobby.

## Integrantes con roles

### **C4H386** Jason Montenegro Navarro

- Servidor
- Diseño

### - **C4F588** Juan Gonzalez Marquez

- Cliente
- Coordinación

### - **C12989** Raul Gadea Alfaro

- Frontend
- QA

## Justificación de requisitos

Hurry to the Top cumple con los requisitos mínimos de complejidad establecidos
en la rúbrica, ya que su desarrollo implica mecánicas de movimiento, colisiones,
rebote, muerte/reaparición y cámara dinámica, las cuales requieren
sincronización de estado compartido entre los jugadores y el servidor.

Durante las partidas se espera que la acción más repetida sea el clic o tap para
moverse. Con un mínimo de 2 jugadores por sala, el servidor debe mantener el
estado sincronizado y notificar a cada cliente sus actualizaciones en tiempo
real, actuando como única fuente de verdad: es el servidor quien determina la
posición de jugadores y obstáculos, y valida que cada solicitud de movimiento
cumpla las reglas del juego, evitando así que un cliente pueda hacer trampa
enviando posiciones inválidas.

La carga sobre el servidor crece con el número de jugadores conectados
simultáneamente. Para afrontar esta complejidad consideramos usar Colyseus, un
framework open-source para Node.js que provee manejo de salas (rooms) y
sincronización automática de estado en tiempo real entre clientes, reduciendo
así la necesidad de implementar esta capa desde cero.

## Enlace de espacio de colaboración en ClickUp

<https://sharing.clickup.com/90141522269/l/h/6-901419146253-1/4f18c24bd266d0a>

## Enlace al sitio por github pages

<https://jason-montenegro.github.io/proyecto-C12989-C4F588-C4H386/>

## Usage

### Versiones del proyecto

| Versión      | Cliente                                 | Servidor | Docker         |
| ------------ | --------------------------------------- | -------- | -------------- |
| Desarrollo   | `next dev`, se actualiza al guardar     | Express  | 2 contenedores |
| Producción   | Archivos estáticos enviados por Express | Express  | 1 contenedor   |
| GitHub Pages | Archivos estáticos enviados por GitHub  | No tiene | No se utiliza  |

Los archivos estáticos se generan con `next build` en `frontend/out`.

### Requisitos de instalación

- Docker

### Instalación

Clonar el repositorio

```bash
git clone https://github.com/Jason-Montenegro/proyecto-C12989-C4F588-C4H386.git
```

Ingresar al directorio del proyecto

```bash
cd proyecto-C12989-C4F588-C4H386
```

Crear los archivos de variables de entorno a partir de los ejemplos

```bash
cp ".env example" .env
cp backend/.env.example backend/.env
cp backend/.env.production.example backend/.env.production
```

`backend/.env` solo es necesario para desarrollo y `backend/.env.production`
solo para producción.

### Variables de entorno

`.env` (raíz)

| Variable        | Descripción                                                  |
| --------------- | ------------------------------------------------------------ |
| `NODE_ENV`      | `development`                                                |
| `FRONTEND_PORT` | Puerto del cliente en desarrollo                             |
| `BACKEND_PORT`  | Puerto del servidor en desarrollo                            |
| `API_URL`       | Dirección del servidor en desarrollo, usa `BACKEND_PORT`     |
| `DEV_HOST`      | Opcional, IP del equipo para entrar desde otros dispositivos |
| `PROD_PORT`     | Puerto de la versión de producción                           |

`backend/.env` (desarrollo) y `backend/.env.production` (producción)

| Variable          | Descripción                                                           |
| ----------------- | --------------------------------------------------------------------- |
| `NODE_ENV`        | `development` o `production`, según el archivo                        |
| `PORT`            | Solo en desarrollo sin Docker. Docker usa los puertos de la raíz      |
| `SESSION_SECRET`  | Secreto de las sesiones, se genera con `openssl rand -hex 32`         |
| `CORS_ORIGINS`    | Direcciones de los clientes permitidos, separadas por coma            |
| `COOKIE_SECURE`   | `false` con http, `true` con https                                    |
| `COOKIE_SAMESITE` | `lax`, o `none` si el cliente y el servidor están en sitios distintos |

Con los puertos de los ejemplos, `CORS_ORIGINS` es `http://localhost:3000` en
desarrollo y `http://localhost:8080` en producción. Si se cambia un puerto, se
debe actualizar también en `API_URL` y `CORS_ORIGINS`.

### Versión de desarrollo

Iniciar los contenedores (cliente y servidor)

```bash
docker compose up --build -d
```

Con los puertos de los ejemplos:

- Cliente: `http://localhost:3000`
- Servidor: `http://localhost:4000/api/v1`

Los usuarios registrados se guardan en `backend/db/users.json`.

Para ver la salida de un contenedor en ejecución, `httt-frontend` (cliente) o
`httt-backend` (servidor):

```bash
docker logs -f <nombre_del_contenedor>
```

Para detener los contenedores:

```bash
docker compose down
```

Para borrar también sus volúmenes (dependencias y caché, no los usuarios):

```bash
docker compose down -v
```

Si se agregan dependencias, se deben instalar en el volumen del contenedor. Para
el cliente, reemplazar `backend` por `frontend`:

```bash
docker compose exec backend npm install
docker compose restart backend
```

#### Acceso desde otros dispositivos

Los dispositivos deben estar en la misma red. Con `192.168.1.50` como IP de
ejemplo del equipo:

1. En `.env`, asignar `API_URL=http://192.168.1.50:4000/api/v1` y
   `DEV_HOST=192.168.1.50`.
2. En `backend/.env`, agregar `http://192.168.1.50:3000` a `CORS_ORIGINS`.
3. Ejecutar `docker compose up -d --force-recreate`.
4. Abrir `http://192.168.1.50:3000` en todos los dispositivos, incluido el
   equipo. Con `localhost` no se conserva la sesión.

### Versión de producción

Express envía los archivos estáticos del cliente y responde la API desde una
misma dirección.

```bash
docker compose -f docker-compose.prod.yaml up --build -d
```

Con el puerto del ejemplo, abrir `http://localhost:8080`. Desde otro dispositivo
en la misma red, abrir `http://<IP del equipo>:8080`.

Se debe ejecutar el mismo comando para aplicar cambios en el código o en las
variables de entorno.

Los usuarios se guardan en un volumen de Docker, separados de los de desarrollo.
Las sesiones se guardan en memoria, por lo que se cierran al reiniciar el
contenedor.

Para ver la salida:

```bash
docker compose -f docker-compose.prod.yaml logs -f
```

Para detener el contenedor:

```bash
docker compose -f docker-compose.prod.yaml down
```

Agregar `-v` a este último comando **borra los usuarios registrados**.

### Versión de GitHub Pages

Se publica automáticamente al hacer push a `develop` o `main`, con el workflow
`.github/workflows/deploy.yml`. Como GitHub Pages no puede ejecutar el servidor,
se juega como invitado contra bots, sin cuentas.

El workflow asigna `DEPLOY_TARGET=pages`, que agrega el nombre del repositorio a
las rutas y activa el modo invitado. Para generar esta versión localmente se
requiere Node.js:

```bash
cd frontend
npm ci
DEPLOY_TARGET=pages npm run build
```

## Metodologia de desarrollo

Ingresar a la rama `develop`, luego crear una rama nueva con el prefijo
`feature/` y el nombre de la funcionalidad a desarrollar.
Una vez terminada la funcionalidad, crear un pull request hacia la rama
`develop` para revisión y merge.
