import crypto from "crypto";

const TOKEN_SECRET = process.env.ADMIN_AUTH_SECRET || "jelwo-admin-secret";
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12;

const toBase64Url = (value) =>
  Buffer.from(value)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");

const fromBase64Url = (value) => {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - (normalized.length % 4)) % 4);
  return Buffer.from(normalized + padding, "base64").toString("utf8");
};

const sign = (payload) =>
  crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(payload)
    .digest("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");

export const createAdminToken = (email) => {
  const payload = JSON.stringify({
    email,
    exp: Date.now() + TOKEN_TTL_MS,
  });

  const encodedPayload = toBase64Url(payload);
  const signature = sign(encodedPayload);
  return `${encodedPayload}.${signature}`;
};

export const requireAdminAuth = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Admin authorization required" });
  }

  const [encodedPayload, signature] = token.split(".");
  if (!encodedPayload || !signature) {
    return res.status(401).json({ message: "Invalid admin token" });
  }

  const expectedSignature = sign(encodedPayload);
  const provided = Buffer.from(signature);
  const expected = Buffer.from(expectedSignature);

  if (
    provided.length !== expected.length ||
    !crypto.timingSafeEqual(provided, expected)
  ) {
    return res.status(401).json({ message: "Invalid admin token" });
  }

  try {
    const payload = JSON.parse(fromBase64Url(encodedPayload));

    if (!payload?.email || !payload?.exp || payload.exp < Date.now()) {
      return res.status(401).json({ message: "Admin token expired" });
    }

    req.admin = { email: payload.email };
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid admin token" });
  }
};
