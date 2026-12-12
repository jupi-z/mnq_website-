import { createServer } from "node:http";
import nodemailer from "nodemailer";

const port = Number(process.env.CONTACT_RELAY_PORT || 4177);
const host = process.env.CONTACT_RELAY_HOST || "127.0.0.1";
const smtpHost = process.env.SMTP_HOST || "smtp.hostinger.com";
const smtpPort = Number(process.env.SMTP_PORT || 465);
const smtpUser = process.env.SMTP_USER;
const smtpPassword = process.env.SMTP_PASSWORD_BASE64
  ? Buffer.from(process.env.SMTP_PASSWORD_BASE64, "base64").toString("utf8")
  : process.env.SMTP_PASSWORD;
const recipient = process.env.CONTACT_RECIPIENT || "contact@monarquegrp.com";
const allowedOrigins = new Set((process.env.CONTACT_ALLOWED_ORIGINS || "https://monarquegrp.com")
  .split(",").map((value) => value.trim()).filter(Boolean));

if (!smtpUser || !smtpPassword || !Number.isInteger(smtpPort) || !allowedOrigins.size) {
  throw new Error("SMTP credentials, a valid port and allowed origins are required");
}

const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpPort === 465,
  auth: { user: smtpUser, pass: smtpPassword },
  tls: { minVersion: "TLSv1.2" },
  connectionTimeout: 10_000,
  greetingTimeout: 10_000,
  socketTimeout: 20_000
});

const requestsByIp = new Map();
const rateWindowMs = 10 * 60 * 1000;
const rateLimit = 4;
const maxBodyBytes = 10 * 1024;
const topics = new Set([
  "Une solution", "Un projet", "Un partenariat",
  "A solution", "A project", "A partnership"
]);

function reply(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  response.end(JSON.stringify(payload));
}

function cleanSingleLine(value, maxLength) {
  return String(value ?? "").replace(/[\u0000-\u001f\u007f\r\n]+/g, " ").trim().slice(0, maxLength);
}

function cleanMessage(value, maxLength) {
  return String(value ?? "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, maxLength);
}

function isEmail(value) {
  return value.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value);
}

function rateLimited(ip, now) {
  const recent = (requestsByIp.get(ip) || []).filter((timestamp) => now - timestamp < rateWindowMs);
  if (recent.length >= rateLimit) {
    requestsByIp.set(ip, recent);
    return true;
  }
  recent.push(now);
  requestsByIp.set(ip, recent);
  if (requestsByIp.size > 5000) {
    for (const [key, values] of requestsByIp) {
      if (!values.some((timestamp) => now - timestamp < rateWindowMs)) requestsByIp.delete(key);
    }
  }
  return false;
}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBodyBytes) throw new Error("body_too_large");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

const server = createServer(async (request, response) => {
  if (request.method === "GET" && request.url === "/healthz") {
    return reply(response, 200, { status: "ok" });
  }
  if (request.method !== "POST" || request.url !== "/api/contact") {
    return reply(response, 404, { error: "not_found" });
  }
  if (!allowedOrigins.has(request.headers.origin || "")) {
    return reply(response, 403, { error: "origin_not_allowed" });
  }
  if (!String(request.headers["content-type"] || "").toLowerCase().startsWith("application/json")) {
    return reply(response, 415, { error: "unsupported_media_type" });
  }

  const ip = cleanSingleLine(request.headers["x-real-ip"] || request.socket.remoteAddress || "unknown", 64);
  if (rateLimited(ip, Date.now())) return reply(response, 429, { error: "rate_limited" });

  let input;
  try {
    input = await readJson(request);
  } catch (error) {
    return reply(response, error.message === "body_too_large" ? 413 : 400, { error: "invalid_request" });
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return reply(response, 400, { error: "invalid_request" });
  }

  // Silently accept bot submissions without relaying them.
  if (cleanSingleLine(input.website, 200)) return reply(response, 202, { ok: true });

  const locale = input.locale === "en" ? "en" : input.locale === "fr" ? "fr" : "";
  const name = cleanSingleLine(input.name, 120);
  const email = cleanSingleLine(input.email, 254);
  const organization = cleanSingleLine(input.organization, 160);
  const topic = cleanSingleLine(input.topic, 40);
  const project = cleanMessage(input.project, 4000);

  if (!locale || !name || !isEmail(email) || !topics.has(topic)) {
    return reply(response, 400, { error: "invalid_fields" });
  }

  const subject = locale === "fr"
    ? `Demande du site MonarQue Group — ${topic}`
    : `MonarQue Group website inquiry — ${topic}`;
  const text = [
    `Nom / Name: ${name}`,
    `E-mail: ${email}`,
    organization ? `Organisation / Organization: ${organization}` : "",
    `Sujet / Topic: ${topic}`,
    "",
    project
  ].filter(Boolean).join("\n");

  try {
    await transporter.sendMail({
      from: { name: "MonarQue Group — Site", address: smtpUser },
      to: recipient,
      replyTo: { name, address: email },
      subject,
      text
    });
    return reply(response, 200, { ok: true });
  } catch (error) {
    // Avoid logging message content, addresses or SMTP credentials.
    console.error("contact_email_delivery_failed", error?.code || "smtp_error");
    return reply(response, 502, { error: "delivery_failed" });
  }
});

server.requestTimeout = 15_000;
server.headersTimeout = 17_000;
server.listen(port, host, () => console.log(`contact relay listening on ${host}:${port}`));
