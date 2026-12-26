import crypto from "node:crypto";

/**
 * Encrypts a plaintext password with the TCMSP 9.0.1 SPKI RSA public key
 * using RSA-OAEP (SHA-256), matching the web frontend's WebCrypto routine.
 */
export function encryptPasswordWithRsaOaep(
  publicKeyPem: string,
  password: string
): string {
  const normalizedPem = publicKeyPem.includes("BEGIN PUBLIC KEY")
    ? publicKeyPem
    : `-----BEGIN PUBLIC KEY-----\n${publicKeyPem}\n-----END PUBLIC KEY-----`;

  const encrypted = crypto.publicEncrypt(
    {
      key: normalizedPem,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: "sha256",
    },
    Buffer.from(password, "utf8")
  );

  return encrypted.toString("base64");
}

export function generateDeviceId(): string {
  return `crawler-${crypto.randomUUID()}`;
}
