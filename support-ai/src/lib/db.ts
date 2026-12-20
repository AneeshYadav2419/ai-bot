import { Resolver } from "dns/promises";
import { connect, type Connection } from "mongoose";

function getMongoUrl(): string {
  const mongoUrl = process.env.MONGODB_URL?.trim();
  if (!mongoUrl) {
    throw new Error("MONGODB_URL environment variable is not configured.");
  }
  return mongoUrl;
}

function isSrvDnsError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const err = error as { syscall?: string; code?: string; message?: string };
  return (
    err.syscall === "querySrv" ||
    (typeof err.message === "string" && err.message.includes("querySrv"))
  );
}

async function resolveSrvUriWithPublicDns(srvUri: string): Promise<string> {
  const parsed = new URL(srvUri);
  if (parsed.protocol !== "mongodb+srv:") {
    return srvUri;
  }

  const resolver = new Resolver();
  resolver.setServers(["1.1.1.1", "8.8.8.8"]);

  let srvRecords;
  try {
    srvRecords = await resolver.resolveSrv(`_mongodb._tcp.${parsed.hostname}`);
  } catch (err) {
    const code = (err as { code?: string } | null)?.code;
    if (code === "ENOTFOUND") {
      throw new Error(
        `MongoDB cluster "${parsed.hostname}" was not found in public DNS (ENOTFOUND). ` +
          "The Atlas cluster may be paused, deleted, or misspelled — copy the latest connection string from MongoDB Atlas into MONGODB_URL in .env.local.",
        { cause: err }
      );
    }
    throw err;
  }

  if (!srvRecords.length) {
    throw new Error(`No SRV records found for ${parsed.hostname}.`);
  }

  const params = new URLSearchParams(parsed.search);

  try {
    const txtRecords = await resolver.resolveTxt(parsed.hostname);
    for (const chunks of txtRecords) {
      const txtParams = new URLSearchParams(chunks.join(""));
      for (const [key, value] of txtParams.entries()) {
        if (!params.has(key)) {
          params.set(key, value);
        }
      }
    }
  } catch {
    // TXT record lookup is optional; apply Atlas defaults below if needed.
  }

  if (!params.has("tls") && !params.has("ssl")) {
    params.set("tls", "true");
  }
  if (!params.has("authSource") && parsed.hostname.endsWith(".mongodb.net")) {
    params.set("authSource", "admin");
  }

  const hosts = srvRecords
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((record) => `${record.name}:${record.port}`)
    .join(",");

  const auth =
    parsed.username && parsed.password
      ? `${parsed.username}:${parsed.password}@`
      : parsed.username
        ? `${parsed.username}@`
        : "";
  const pathname = parsed.pathname || "/";
  const queryString = params.toString();

  return `mongodb://${auth}${hosts}${pathname}${queryString ? `?${queryString}` : ""}`;
}

async function connectWithFallback(mongoUrl: string): Promise<Connection> {
  try {
    const mongooseInstance = await connect(mongoUrl);
    return mongooseInstance.connection;
  } catch (error) {
    if (mongoUrl.startsWith("mongodb+srv://") && isSrvDnsError(error)) {
      console.warn(
        "MongoDB SRV lookup failed via system DNS; retrying with public DNS fallback."
      );
      const directUri = await resolveSrvUriWithPublicDns(mongoUrl);
      const mongooseInstance = await connect(directUri);
      return mongooseInstance.connection;
    }
    throw error;
  }
}

const globalCache = globalThis.mongoose ?? { conn: null, promise: null };
globalThis.mongoose = globalCache;

const connectDb = async (): Promise<Connection> => {
  if (globalCache.conn) {
    return globalCache.conn;
  }

  if (!globalCache.promise) {
    const mongoUrl = getMongoUrl();
    globalCache.promise = connectWithFallback(mongoUrl);
  }

  try {
    globalCache.conn = await globalCache.promise;
  } catch (error) {
    // Reset failed promise so subsequent requests can retry connecting.
    globalCache.promise = null;
    throw error;
  }

  return globalCache.conn;
};

export default connectDb;
