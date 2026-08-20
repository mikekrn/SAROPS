# Despliegue en Render con MongoDB Atlas

## Requisitos

- El proyecto debe estar disponible en un repositorio Git compatible con Render.
- El usuario de MongoDB Atlas debe tener solamente permiso `readWrite` sobre
  `sar-patterns-db`.
- La contraseña expuesta anteriormente debe rotarse antes de compartir el
  servicio.

## Cadena de conexión

Render obtiene la conexión desde el secreto `MONGODB_URI`. Su formato es:

```text
mongodb+srv://<user>:<password-codificada>@<cluster>/sar-patterns-db?retryWrites=true&w=majority&appName=sar-patterns-api
```

No agregues una cadena real a `.env.example`, `render.yaml`, el Dockerfile ni
ningún archivo versionado. Los caracteres especiales de la contraseña deben
estar codificados para una URI.

## Configuración de Atlas

1. Crea o actualiza el usuario técnico con acceso `readWrite` únicamente a
   `sar-patterns-db`.
2. En Render, abre el servicio y consulta sus rangos en **Connect > Outbound**.
3. Agrega esos rangos a **Network Access** en Atlas.
4. No mantengas `0.0.0.0/0` como regla permanente.

## Creación del servicio en Render

1. En Render, crea un **Blueprint** y selecciona este repositorio.
2. Render leerá `render.yaml` y construirá la imagen definida por el
   `Dockerfile`.
3. Cuando Render solicite `MONGODB_URI`, ingresa la cadena completa mediante la
   interfaz de secretos.
4. Si el primer despliegue falla antes de que puedas registrar los rangos de
   salida, agrégalos en Atlas y vuelve a desplegar.
5. El `initialDeployHook` ejecutará el seed idempotente una vez después del
   primer despliegue correcto.

El puerto lo proporciona Render. La aplicación escucha en `0.0.0.0` y expone
`GET /health` para comprobar tanto el proceso como la conexión con MongoDB.

## Verificación

Después del despliegue, sustituye `<render-url>` por la URL asignada:

```bash
curl https://<render-url>/health
curl https://<render-url>/sar/v1/all
```

La respuesta de salud esperada es:

```json
{"status":"ok","database":"connected"}
```

## Advertencia temporal de seguridad

La versión actual todavía no implementa autenticación ni autorización. Los
endpoints POST, PUT, PATCH y DELETE estarán disponibles públicamente. Usa una
base de datos de desarrollo con información descartable, limita quién conoce la
URL y rota las credenciales si sospechas que fueron expuestas. No uses este
despliegue para datos operativos o sensibles de SAROPS.
