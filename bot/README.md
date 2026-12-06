# Bot de DMs de BravaParty

ManyChat recibe el DM → lo manda a este servidor → Claude contesta → ManyChat publica la respuesta.

**Qué hace**
- **Público que busca planes:** pregunta día, franja y zona, lee `agenda.json` (lo mismo que ve la web), recomienda como mucho 3 planes y siempre manda a bravaparty.com/calendari. Nunca se inventa nada.
- **Negocios:** explica la opción gratuita (Agenda + Explora) y la de pago, manda a /surt-a-bravaparty/, pide WhatsApp o correo y **te envía un correo**. A partir de ahí el bot deja de contestar a esa persona y sigues tú.
- **Contesta en el idioma del mensaje** (catalán por defecto).
- Para cambiar el tono, las reglas o los enlaces: `prompt.js`.

---

## 1. Lo que necesitas (lo haces tú)

1. **Clave de la API de Claude:** en console.anthropic.com → API Keys. Se paga por uso.
2. **Contraseña de aplicación de Gmail** (para que el bot te mande correos): Cuenta de Google → Seguridad → Verificación en dos pasos (activada) → Contraseñas de aplicaciones. Es un código de 16 letras. No uses tu contraseña normal.
3. **ManyChat Pro** con tu Instagram conectado. No hace falta el complemento de IA de ManyChat.

## 2. Servidor en Render

- New → Web Service → repo `luyhbah-ndd/bravaparty-agenda`, rama `bot-dms`, **Root Directory `bot`**.
- Node: build `npm install`, start `npm start`, health check `/health`. El `render.yaml` de esta carpeta tiene la misma configuración.
- **Usa el plan de pago más barato, no el gratuito:** el gratuito se duerme y tarda en despertar más de lo que ManyChat espera (unos 10 s), así que los primeros mensajes fallarían.
- Variables de entorno (las pones tú en Render → Environment):

| Variable | Valor |
|---|---|
| `ANTHROPIC_API_KEY` | tu clave de la API |
| `BOT_SECRET` | una contraseña larga inventada (Render puede generarla) |
| `SMTP_USER` | tu Gmail |
| `SMTP_PASS` | la contraseña de aplicación de 16 letras |
| `LEAD_EMAIL_TO` | el correo donde quieres los avisos |
| `CLAUDE_MODEL` | `claude-haiku-5-5` (rápido y barato; si quieres respuestas más finas, `claude-sonnet-5-5`) |

Comprueba que funciona abriendo `https://TU-SERVICIO.onrender.com/health` → tiene que poner `{"ok":true}`.

## 3. ManyChat

1. **Campos personalizados** (Settings → Fields): crea `bot_reply` (texto) y `bot_handoff` (verdadero/falso).
2. **Automatización → Default Reply de Instagram** (salta con cualquier DM que no active otra automatización; las de palabra clave, como "quina", siguen funcionando igual).
3. Primer paso: **Condición** `bot_handoff` es verdadero → no hagas nada (esa conversación ya es tuya).
4. Si no: **Acción → External Request**
   - Método `POST`, URL `https://TU-SERVICIO.onrender.com/manychat`
   - Headers: `Content-Type: application/json` y `X-Bot-Secret: (el mismo BOT_SECRET)`
   - Body (inserta las variables con el selector de ManyChat):
     ```json
     {"subscriber_id": "{{Contact Id}}", "text": "{{Last Text Input}}", "name": "{{First Name}}", "username": "{{Instagram Username}}"}
     ```
   - **Response mapping:** `$.reply` → `bot_reply` y `$.handoff` → `bot_handoff`
   - Usa "Test the request" con un mensaje tuyo antes de guardar.
5. Después: **Condición** `bot_reply` no está vacío → **Enviar mensaje** con el texto `{{bot_reply}}`.
6. Publica la automatización y escríbete desde otra cuenta para probarlo.

**Para reactivar el bot con alguien** con quien ya has hablado tú: pon su `bot_handoff` en falso desde su ficha en ManyChat. Si el servidor se reinicia, también olvida los avisos, pero el campo de ManyChat sigue mandando.

## 4. Límites

- Solo contesta a quien te escribe primero (por norma de Instagram, nada de DMs en frío).
- La memoria de cada conversación es de 48 h y se pierde si el servidor se reinicia. Para DMs es suficiente.
- Si Claude tarda o falla, contesta con un mensaje de respaldo con el enlace a la agenda, para que nadie se quede sin respuesta.

## Prueba local
```
npm install
npm test -- /ruta/a/agenda.json
```
