import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { sql, hash, equal, origin, limited } from "./db";

const random = () => randomBytes(32).toString("base64url");
const cookieName = (name: string) =>
  origin()?.startsWith("https:") ? "__Host-mt-" + name : "mt-" + name;
async function token(kind: string, value: string, seconds: number) {
  const secret = random();
  await sql(
    "INSERT INTO tokens VALUES(?,?,?,?)",
    hash(secret),
    kind,
    value,
    Date.now() + seconds * 1000,
  );
  (await cookies()).set(cookieName(kind), secret, {
    httpOnly: true,
    secure: origin()?.startsWith("https:"),
    sameSite: "strict",
    path: "/",
    maxAge: seconds,
  });
}
async function read(kind: string, consume = false) {
  const jar = await cookies(),
    key = cookieName(kind),
    secret = jar.get(key)?.value;
  if (!secret) return;
  const condition = " WHERE hash=? AND kind=? AND expires>?";
  const result = await sql(
    consume
      ? "DELETE FROM tokens" + condition + " RETURNING value"
      : "SELECT value FROM tokens" + condition,
    hash(secret),
    kind,
    Date.now(),
  );
  if (consume) jar.delete(key);
  return result.rows[0]?.value;
}
export async function authorized(logout = false) {
  return (await read("session", logout)) === "owner";
}
type Input = {
  action: string;
  code?: string;
  response?: RegistrationResponseJSON | AuthenticationResponseJSON;
};
export async function identify({ action, code, response }: Input) {
  const expectedOrigin = origin()!,
    rpID = new URL(expectedOrigin).hostname;
  if (await limited("auth", 40, 60000)) return;
  const owner = (await sql("SELECT * FROM owner")).rows[0];
  if (action === "begin") {
    await sql("DELETE FROM tokens WHERE expires<=?", Date.now());
    await sql("DELETE FROM limits WHERE expires<=?", Date.now());
    if (!owner) {
      const digest = process.env.ADMIN_SETUP_HASH;
      if (!digest || !code || !equal(hash(code), digest)) return;
      const options = await generateRegistrationOptions({
        rpName: "Marcelo Tyres",
        rpID,
        userName: "Administrator",
        authenticatorSelection: {
          residentKey: "required",
          userVerification: "required",
        },
      });
      await token("challenge", "register:" + options.challenge, 180);
      return { register: true, options };
    }
    const options = await generateAuthenticationOptions({
      rpID,
      userVerification: "required",
    });
    await token("challenge", "login:" + options.challenge, 180);
    return { register: false, options };
  }
  const challenge = await read("challenge", true);
  if (typeof challenge !== "string" || !response) return;
  const [kind, expectedChallenge] = challenge.split(":");
  const options = {
    expectedOrigin,
    expectedRPID: rpID,
    expectedChallenge,
    requireUserVerification: true,
  };
  if (kind === "register" && !owner) {
    const check = await verifyRegistrationResponse({
      ...options,
      response: response as RegistrationResponseJSON,
    });
    if (!check.verified) return;
    const c = check.registrationInfo.credential;
    await sql(
      "INSERT INTO owner VALUES(1,?,?,?)",
      c.id,
      Buffer.from(c.publicKey).toString("base64url"),
      c.counter,
    );
  } else if (kind === "login" && owner && response.id === owner.keyid) {
    const check = await verifyAuthenticationResponse({
      ...options,
      response: response as AuthenticationResponseJSON,
      credential: {
        id: String(owner.keyid),
        publicKey: new Uint8Array(
          Buffer.from(String(owner.publickey), "base64url"),
        ),
        counter: Number(owner.counter),
      },
    });
    if (!check.verified) return;
    if (
      !(
        await sql(
          "UPDATE owner SET counter=? WHERE keyid=? AND counter=?",
          check.authenticationInfo.newCounter,
          response.id,
          owner.counter,
        )
      ).rowsAffected
    )
      return;
  } else return;
  await sql("INSERT INTO audit VALUES(?,?,NULL)", Date.now(), kind);
  await token("session", "owner", 3600);
  return { ok: true };
}
