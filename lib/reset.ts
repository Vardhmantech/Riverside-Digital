const tokens = new Map<string, { email: string; exp: number }>();

export function issueResetToken(email: string): string {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const crypto = require("node:crypto") as typeof import("node:crypto");
  const token = crypto.randomBytes(24).toString("hex");
  tokens.set(token, { email, exp: Date.now() + 60 * 60 * 1000 });
  return token;
}

export function consumeResetToken(token: string): string | null {
  const rec = tokens.get(token);
  if (!rec || Date.now() > rec.exp) {
    tokens.delete(token);
    return null;
  }
  tokens.delete(token);
  return rec.email;
}
