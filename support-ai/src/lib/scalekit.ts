import { Scalekit } from "@scalekit-sdk/node";

function createScalekitClient(): Scalekit {
  const envUrl = process.env.SCALEKIT_ENVIRONMENT_URL?.trim() ?? "";
  const clientId = process.env.SCALEKIT_CLIENT_ID?.trim() ?? "";
  const clientSecret = process.env.SCALEKIT_CLIENT_SECRET?.trim() ?? "";

  if (!envUrl || !clientId || !clientSecret) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "Scalekit environment variables are missing. Set SCALEKIT_ENVIRONMENT_URL, SCALEKIT_CLIENT_ID, and SCALEKIT_CLIENT_SECRET."
      );
    }
  }

  return new Scalekit(envUrl, clientId, clientSecret);
}

export const scalekit = createScalekitClient();
