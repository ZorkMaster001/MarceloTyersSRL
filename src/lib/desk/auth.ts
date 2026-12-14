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
import { db, hash, equal, origin, limited } from "./db";

const random = () => randomBytes(32).toString("base64url");
const cookieName = (name: string) =>
  origin()?.startsWith("https:") ? "__Host-mt-" + name : "mt-" + name;
async function token(kind: string, value: string, seconds: number) {
  const secret = random();
  await db()
    .collection("tokens")
    .doc(hash(secret))
    .create({ kind, value, expires: Date.now() + seconds * 1000 });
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
  const ref = db().collection("tokens").doc(hash(secret));
  const data = consume
    ? await db().runTransaction(async (tx) => {
        const record = (await tx.get(ref)).data();
        if (record?.kind === kind) tx.delete(ref);
        return record;
      })
    : (await ref.get()).data();
  if (consume) jar.delete(key);
  return data?.kind === kind && data.expires > Date.now()
    ? data.value
    : undefined;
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
  const ref = db().doc("private/owner");
  const snapshot = await ref.get();
  const owner = snapshot.data();
  if (action === "begin") {
    const expired = await db()
      .collection("tokens")
      .where("expires", "<=", Date.now())
      .limit(30)
      .get();
    if (!expired.empty) {
      const batch = db().batch();
      expired.docs.forEach((doc) => batch.delete(doc.ref));
      await batch.commit();
    }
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
    await ref.create({
      keyid: c.id,
      publickey: Buffer.from(c.publicKey).toString("base64url"),
      counter: c.counter,
    });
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
    await ref.update(
      { counter: check.authenticationInfo.newCounter },
      { lastUpdateTime: snapshot.updateTime! },
    );
  } else return;
  await db().collection("audit").add({ at: Date.now(), action: kind });
  await token("session", "owner", 3600);
  return { ok: true };
}
