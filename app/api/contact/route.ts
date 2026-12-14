import { PROFILE } from "@/lib/portfolio-data";

interface ContactPayload {
  name?: string;
  email?: string;
  topic?: string;
  message?: string;
  website?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return Response.json(
      { ok: false, error: "Unsupported content type." },
      { status: 415 }
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(contentLength) && contentLength > 16384) {
    return Response.json(
      { ok: false, error: "Payload too large." },
      { status: 413 }
    );
  }

  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return Response.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  // Honeypot check
  if (body.website && body.website.trim().length > 0) {
    return Response.json({ ok: true, delivered: true });
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const topic = (body.topic ?? "General").trim();
  const message = (body.message ?? "").trim();

  if (!name || !email || !message) {
    return Response.json(
      { ok: false, error: "Please fill out your name, email, and message." },
      { status: 400 }
    );
  }

  if (!EMAIL_REGEX.test(email)) {
    return Response.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (message.length > 3000 || name.length > 120) {
    return Response.json(
      { ok: false, error: "Message exceeds maximum allowed length." },
      { status: 400 }
    );
  }

  const subject = `[Portfolio · ${topic}] Message from ${name}`;
  const textContent = `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`;

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from:
            process.env.CONTACT_FROM_EMAIL ||
            "Portfolio Contact <onboarding@resend.dev>",
          to: [PROFILE.email],
          reply_to: email,
          subject,
          text: textContent,
        }),
        signal: AbortSignal.timeout(4500),
      });

      if (resendRes.ok) {
        return Response.json({ ok: true, delivered: true, provider: "resend" });
      }
    } catch {
      // Fall through to fallback indication
    }
  }

  const web3Key = process.env.WEB3FORMS_ACCESS_KEY;
  if (web3Key) {
    try {
      const w3Res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: web3Key,
          name,
          email,
          subject,
          message: textContent,
        }),
        signal: AbortSignal.timeout(4500),
      });

      if (w3Res.ok) {
        const w3Data = (await w3Res.json()) as { success?: boolean };
        if (w3Data.success) {
          return Response.json({
            ok: true,
            delivered: true,
            provider: "web3forms",
          });
        }
      }
    } catch {
      // Fall through to fallback indication
    }
  }

  return Response.json({
    ok: true,
    delivered: false,
    fallback: "mailto",
  });
}
