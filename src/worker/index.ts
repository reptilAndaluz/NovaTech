import { Hono, type Context } from 'hono';

interface ContactPayload {
  name: string;
  email: string;
  phone: string;
  message: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const app = new Hono<{ Bindings: Env }>();

app.get('/api/health', (c) => {
  return c.json({
    status: 'ok',
    service: 'novatech',
    timestamp: new Date().toISOString(),
  });
});

async function parseContactPayload(c: Context<{ Bindings: Env }>): Promise<ContactPayload | null> {
  const contentType = c.req.header('content-type') ?? '';

  if (contentType.includes('application/json')) {
    const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return null;
    return {
      name: String(body.name ?? '').trim(),
      email: String(body.email ?? '').trim(),
      phone: String(body.phone ?? '').trim(),
      message: String(body.message ?? '').trim(),
    };
  }

  const body = await c.req.parseBody().catch(() => null);
  if (!body) return null;
  return {
    name: String(body.name ?? '').trim(),
    email: String(body.email ?? '').trim(),
    phone: String(body.phone ?? '').trim(),
    message: String(body.message ?? '').trim(),
  };
}

async function handleContact(c: Context<{ Bindings: Env }>) {
  const payload = await parseContactPayload(c);
  if (!payload) {
    return c.json({ message: 'Cuerpo de la solicitud inválido.' }, 400);
  }

  const errors: Record<string, string[]> = {};

  if (!payload.name) {
    errors.name = ['Por favor, introduce tu nombre.'];
  } else if (payload.name.length > 120) {
    errors.name = ['El nombre no puede superar los 120 caracteres.'];
  }

  if (!payload.email) {
    errors.email = ['Por favor, introduce tu correo electrónico.'];
  } else if (payload.email.length > 190 || !EMAIL_REGEX.test(payload.email)) {
    errors.email = ['Introduce un correo electrónico válido.'];
  }

  if (!payload.phone) {
    errors.phone = ['Por favor, introduce tu teléfono de contacto.'];
  } else if (payload.phone.length > 40) {
    errors.phone = ['El teléfono no puede superar los 40 caracteres.'];
  }

  if (!payload.message) {
    errors.message = ['Por favor, escribe un breve mensaje.'];
  } else if (payload.message.length < 10) {
    errors.message = ['El mensaje debe tener al menos 10 caracteres.'];
  } else if (payload.message.length > 2000) {
    errors.message = ['El mensaje no puede superar los 2000 caracteres.'];
  }

  if (Object.keys(errors).length > 0) {
    return c.json({ message: 'Revisa los campos del formulario.', errors }, 422);
  }

  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safePhone = escapeHtml(payload.phone);
  const safeMessage = escapeHtml(payload.message).replaceAll('\n', '<br />');

  try {
    const result = await c.env.EMAIL.send({
      from: { email: c.env.EMAIL_FROM, name: 'NovaTech Web' },
      to: c.env.CONTACT_EMAIL,
      replyTo: { email: payload.email, name: payload.name },
      subject: `Nueva solicitud de visita de ${payload.name}`,
      text: [
        'Nueva solicitud de contacto desde novatech.burgoslabs.es',
        '',
        `Nombre: ${payload.name}`,
        `Correo: ${payload.email}`,
        `Teléfono: ${payload.phone}`,
        '',
        'Mensaje:',
        payload.message,
      ].join('\n'),
      html: `
        <div style="font-family: Arial, sans-serif; color: #1c261d; max-width: 600px;">
          <h2 style="color: #19321c; border-bottom: 2px solid #79b729; padding-bottom: 8px;">
            Nueva solicitud de visita · NovaTech
          </h2>
          <p><strong>Nombre:</strong> ${safeName}</p>
          <p><strong>Correo:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
          <p><strong>Teléfono:</strong> ${safePhone}</p>
          <p><strong>Mensaje:</strong></p>
          <div style="background: #f3eedb; padding: 12px 16px; border-radius: 6px; border-left: 4px solid #79b729;">
            ${safeMessage}
          </div>
        </div>
      `,
    });

    console.info('Correo de contacto enviado', {
      messageId: result.messageId,
      to: c.env.CONTACT_EMAIL,
      fromVisitor: payload.email,
    });

    return c.json(
      {
        id: result.messageId,
        message:
          '¡Solicitud registrada! Un asistente de NovaTech se pondrá en contacto contigo para concertar la visita presencial.',
      },
      201,
    );
  } catch (error) {
    console.error('Error enviando correo de contacto', error);
    return c.json(
      {
        message: 'No se pudo enviar la solicitud en este momento. Inténtalo de nuevo más tarde.',
      },
      502,
    );
  }
}

app.post('/api/contact', handleContact);
app.post('/contacto', handleContact);

app.all('/api/*', (c) => {
  return c.json({ error: 'Not Found' }, 404);
});

export default app;
