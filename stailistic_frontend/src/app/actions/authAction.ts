"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { createUser, findUserByEmail } from "@/services/UserDatabaseService";

type AuthResult = { error: string } | undefined;

export async function signUp(formData: FormData): Promise<AuthResult> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!name || !email) return { error: "Name and email are required." };
  if (password.length < 8)
    return { error: "Password must be at least 8 characters." };

  const passwordHash = await bcrypt.hash(password, 10);

  let userId: number;
  try {
    userId = await createUser(name, email, passwordHash);
  } catch (err: any) {
    if (err.message === "EMAIL_TAKEN")
      return { error: "An account with that email already exists." };
    throw err;
  }

  const session = await getSession();
  session.userId = userId;
  session.name = name;
  await session.save();

  redirect("/dashboard");
}

export async function logIn(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  const user = await findUserByEmail(email);
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) return { error: "Invalid email or password." }; // same message either way

  const session = await getSession();
  session.userId = user.id;
  session.name = user.name;
  await session.save();

  redirect("/dashboard");
}

export async function logOut() {
  const session = await getSession();
  session.destroy();
  redirect("/");
}
