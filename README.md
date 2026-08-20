# SAR Patterns API

API REST para administrar patrones de búsqueda y rescate SAR.

El proyecto utiliza:

- Node.js 20
- NestJS 11
- TypeScript
- MongoDB y Mongoose
- Yarn
- Docker
- MongoDB Atlas
- Render

## Estado actual

La API permite:

- Consultar todos los patrones.
- Consultar un patrón por UUID.
- Crear patrones.
- Actualizar parcialmente un patrón.
- Reemplazar completamente un patrón.
- Eliminar patrones.
- Verificar el estado de la aplicación y de MongoDB.

Actualmente no se ha implementado autenticación, autorización ni auditoría de
usuarios SAROPS.

> Este estado del proyecto está destinado a desarrollo y pruebas. Los endpoints
> de escritura no deben exponerse con información operativa o sensible.

## Tipos de patrones soportados

- `EXPANDING_SQUARE`
- `SECTOR_SEARCH`
- `PARALLEL_TRACK`
- `CREEPING_LINE`

## Requisitos

Para ejecutar el proyecto localmente:

- Node.js 20
- Yarn 1.x
- Docker y Docker Compose
- Git

Verifica las versiones instaladas:

```bash
node --version
yarn --version
docker --version
docker compose version
```

## Instalación

Clona el repositorio:

```bash
git clone <repository-url>
cd sar-patterns-api
```

Instala las dependencias:

```bash
yarn install --frozen-lockfile
```

Crea el archivo de variables de entorno:

```bash
cp .env.example .env
```

El archivo `.env` no debe agregarse al repositorio.

## Variables de entorno

### MongoDB local

La configuración predeterminada utiliza el contenedor definido en
`compose.yaml`:

```env
MONGO_ROOT_USERNAME=sar_root
MONGO_ROOT_PASSWORD=change_me
MONGO_HOST=localhost
MONGO_PORT=27017
MONGO_DATABASE=sar-patterns-db
MONGO_AUTH_SOURCE=admin
PORT=3000
```

Cambia la contraseña si el entorno será compartido.

### MongoDB Atlas

Para conectarse a Atlas utiliza `MONGODB_URI`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/sar-patterns-db?retryWrites=true&w=majority&appName=sar-patterns-api
PORT=3000
```

Cuando `MONGODB_URI` está definida, tiene prioridad sobre las variables de
MongoDB local.

Los caracteres especiales del usuario o contraseña deben estar codificados
para una URI.

Nunca almacenes una cadena real de conexión en archivos versionados.

## MongoDB local con Docker Compose

Levanta MongoDB:

```bash
docker compose up -d
```

Comprueba el estado del contenedor:

```bash
docker compose ps
```

Consulta los logs si MongoDB no inicia correctamente:

```bash
docker compose logs mongodb
```

Los datos y la configuración se almacenan en:

```text
docker/mongodb/data/
docker/mongodb/config/
```

Estas carpetas no se incluyen en Git.

Para detener el contenedor:

```bash
docker compose down
```

Los datos persistirán después de detenerlo porque se utilizan carpetas locales.

## Carga de datos iniciales

Con MongoDB disponible, ejecuta:

```bash
yarn seed:sar
```

El proceso carga cuatro patrones representativos, uno por cada tipo soportado.

El seed es idempotente: puede ejecutarse nuevamente sin duplicar los registros
existentes.

## Ejecución local

### Desarrollo

```bash
yarn start:dev
```

La API estará disponible en:

```text
http://localhost:3000
```

### Producción local

Compila el proyecto:

```bash
yarn build
```

Ejecuta el código compilado:

```bash
yarn start:prod
```

## Endpoints

| Método   | Endpoint      | Descripción                               |
| -------- | ------------- | ----------------------------------------- |
| `GET`    | `/health`     | Comprueba la aplicación y MongoDB         |
| `GET`    | `/sar/v1/all` | Devuelve el resumen de todos los patrones |
| `GET`    | `/sar/v1/:id` | Devuelve un patrón completo               |
| `POST`   | `/sar/v1`     | Crea un nuevo patrón                      |
| `PATCH`  | `/sar/v1/:id` | Actualiza parcialmente un patrón          |
| `PUT`    | `/sar/v1/:id` | Reemplaza completamente un patrón         |
| `DELETE` | `/sar/v1/:id` | Elimina un patrón                         |

Los identificadores deben ser UUID v4.

## Verificación de salud

```bash
curl http://localhost:3000/health
```

Respuesta esperada:

```json
{
  "status": "ok",
  "database": "connected"
}
```

Si MongoDB no está disponible, el endpoint responde con HTTP `503`.

## Consultar patrones

### Listar todos los patrones

```bash
curl http://localhost:3000/sar/v1/all
```

La respuesta contiene información resumida:

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "name": "Búsqueda cuadrada expansiva Alfa",
    "patternType": "EXPANDING_SQUARE",
    "creationDate": "2026-07-10T18:00:00.000Z",
    "updatedDate": "2026-07-10T18:00:00.000Z",
    "description": "Patrón de búsqueda que inicia en el datum."
  }
]
```

### Consultar un patrón

```bash
curl http://localhost:3000/sar/v1/550e8400-e29b-41d4-a716-446655440001
```

El detalle incluye adicionalmente:

- `parameters`
- `trackPoints`

## Crear un patrón

Ejemplo para `SECTOR_SEARCH`:

```bash
curl --request POST http://localhost:3000/sar/v1 \
  --header "Content-Type: application/json" \
  --data '{
    "name": "Búsqueda por sectores de prueba",
    "patternType": "SECTOR_SEARCH",
    "description": "Patrón radial para pruebas.",
    "parameters": {
      "initialPoint": {
        "sequence": 0,
        "latitude": 19.5,
        "longitude": -119.5,
        "altitude": 0
      },
      "initialCourse": 0,
      "turnDirection": "LEFT",
      "radiusNm": 20,
      "numberOfSectors": 3
    },
    "trackPoints": [
      {
        "sequence": 0,
        "latitude": 19.5,
        "longitude": -119.5,
        "altitude": 0
      },
      {
        "sequence": 1,
        "latitude": 19.6,
        "longitude": -119.5,
        "altitude": 0
      }
    ]
  }'
```

Los campos `id`, `creationDate` y `updatedDate` son generados por la API.

## Actualizar parcialmente un patrón

```bash
curl --request PATCH \
  http://localhost:3000/sar/v1/<pattern-id> \
  --header "Content-Type: application/json" \
  --data '{
    "name": "Nombre actualizado",
    "description": "Descripción actualizada."
  }'
```

La API actualiza automáticamente `updatedDate`.

## Reemplazar un patrón

`PUT` requiere la representación completa del recurso:

```bash
curl --request PUT \
  http://localhost:3000/sar/v1/<pattern-id> \
  --header "Content-Type: application/json" \
  --data @replacement-pattern.json
```

El `id` y `creationDate` originales se conservan. `updatedDate` se actualiza
automáticamente.

## Eliminar un patrón

```bash
curl --request DELETE \
  http://localhost:3000/sar/v1/<pattern-id>
```

La respuesta correcta utiliza HTTP `204 No Content`.

## Validación

La API valida, entre otros aspectos:

- Identificadores UUID v4.
- Latitud entre `-90` y `90`.
- Longitud entre `-180` y `180`.
- Cursos entre `0` y `359.9` grados.
- Distancias positivas.
- Cantidades enteras válidas.
- Secuencias de puntos basadas en cero y consecutivas.
- Parámetros correspondientes al tipo de patrón.
- Propiedades permitidas por cada DTO.

Un recurso inexistente responde con HTTP `404`.

## Pruebas

Ejecuta las pruebas unitarias y HTTP:

```bash
yarn test --runInBand
```

Ejecuta las pruebas con cobertura:

```bash
yarn test:cov
```

Ejecuta las pruebas de integración con MongoDB:

```bash
docker compose up -d
yarn test:mongo
```

Ejecuta el análisis estático:

```bash
yarn lint
```

Comprueba la compilación:

```bash
yarn build
```

## Imagen Docker

Construye la imagen:

```bash
docker build --tag sar-patterns-api:latest .
```

Para ejecutar la imagen contra MongoDB Atlas, configura `MONGODB_URI` en un
archivo `.env` ignorado por Git:

```bash
docker run --rm \
  --name sar-patterns-api \
  --publish 3000:3000 \
  --env-file .env \
  sar-patterns-api:latest
```

Comprueba el contenedor:

```bash
curl http://localhost:3000/health
```

La imagen:

- Utiliza Node.js 20.
- Se construye mediante múltiples etapas.
- Ejecuta la aplicación como usuario no root.
- Expone el puerto 3000.
- Configura `NODE_ENV=production`.
- Incluye solamente dependencias de producción en la etapa final.

## Despliegue en Render

El archivo `render.yaml` define un servicio web basado en Docker.

### Configuración

1. Publica el repositorio en GitHub.
2. En Render, crea un nuevo **Blueprint**.
3. Selecciona este repositorio.
4. Configura `MONGODB_URI` como secreto.
5. No configures manualmente `PORT`; Render lo proporciona.
6. Consulta los rangos del servicio en **Connect > Outbound**.
7. Agrega esos rangos a la lista de acceso de red de Atlas.
8. Inicia o reintenta el despliegue.

La cadena debe seleccionar explícitamente la base:

```text
mongodb+srv://<user>:<password>@<cluster>/sar-patterns-db?retryWrites=true&w=majority&appName=sar-patterns-api
```

El Blueprint ejecuta:

```bash
yarn seed:sar:prod
```

como hook inicial para cargar los ejemplos representativos.

Consulta [deployment-render.md](deployment-render.md) para instrucciones más
detalladas.

### Verificación del despliegue

```bash
curl https://<render-service>.onrender.com/health
curl https://<render-service>.onrender.com/sar/v1/all
```

## Seguridad

La versión actual no implementa autenticación ni autorización.

En un despliegue público:

- Los endpoints de escritura pueden ser llamados por cualquier cliente.
- Debe utilizarse una base de datos exclusiva para desarrollo.
- No deben almacenarse datos sensibles u operativos.
- Las credenciales deben configurarse mediante secretos.
- Las credenciales expuestas deben rotarse inmediatamente.
- El acceso de red de Atlas debe limitarse a los rangos necesarios.

La autenticación, autorización por roles y auditoría SAROPS se incorporarán en
una iteración posterior.

## Estructura principal

```text
src/
├── config/
├── health/
└── sar/
    ├── controllers/
    ├── data/
    ├── dto/
    ├── enums/
    ├── interfaces/
    ├── mappers/
    ├── repositories/
    ├── schemas/
    ├── seeds/
    └── services/
```

## Convenciones

- Identificadores del código en inglés.
- Propiedades JSON en `camelCase`.
- Archivos en `kebab-case`.
- Fechas en formato ISO 8601 UTC.
- Coordenadas en grados decimales.
- Altitudes en metros sobre el nivel medio del mar.
- Distancias en millas náuticas.
- Índices de `trackPoints` basados en cero.
