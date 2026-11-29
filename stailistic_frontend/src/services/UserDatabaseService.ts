import "server-only";
import oracledb from "oracledb";
import { getConnection } from "@/lib/oracleConnectionCreator";

export type DbUser = {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
};

export async function findUserByEmail(email: string): Promise<DbUser | null> {
  let connection;
  try {
    connection = await getConnection();
    const result = await connection.execute<any>(
      `SELECT ID, NAME, EMAIL, PASSWORD_HASH FROM AppUsers WHERE EMAIL = :email`,
      { email },
      { outFormat: oracledb.OUT_FORMAT_OBJECT },
    );
    const row = result.rows?.[0];
    if (!row) return null;
    return {
      id: row.ID,
      name: row.NAME,
      email: row.EMAIL,
      passwordHash: row.PASSWORD_HASH,
    };
  } finally {
    if (connection) await connection.close();
  }
}

/** Inserts a user and returns the new ID. Throws "EMAIL_TAKEN" on duplicate. */
export async function createUser(
  name: string,
  email: string,
  passwordHash: string,
): Promise<number> {
  let connection;
  try {
    connection = await getConnection();
    const result = await connection.execute<any>(
      `INSERT INTO AppUsers (NAME, EMAIL, PASSWORD_HASH)
       VALUES (:name, :email, :passwordHash)
       RETURNING ID INTO :id`,
      {
        name,
        email,
        passwordHash,
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
      { autoCommit: true },
    );
    return (result.outBinds as any).id[0];
  } catch (err: any) {
    if (err?.errorNum === 1) throw new Error("EMAIL_TAKEN");
    throw err;
  } finally {
    if (connection) await connection.close();
  }
}
