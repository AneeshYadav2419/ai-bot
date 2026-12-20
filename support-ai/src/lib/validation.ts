export const SETTINGS_LIMITS = {
  businessNameMax: 120,
  supportEmailMax: 254,
  knowledgeMax: 10000,
  chatMessageMax: 1000,
} as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface SettingsInput {
  businessName: string;
  supportEmail: string;
  knowledge: string;
}

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string> };

export function validateSettingsInput(payload: unknown): ValidationResult<SettingsInput> {
  if (!payload || typeof payload !== "object") {
    return { success: false, error: "Invalid request payload." };
  }

  const raw = payload as Record<string, unknown>;
  const businessName = typeof raw.businessName === "string" ? raw.businessName.trim() : "";
  const supportEmail = typeof raw.supportEmail === "string" ? raw.supportEmail.trim() : "";
  const knowledge = typeof raw.knowledge === "string" ? raw.knowledge.trim() : "";

  const fieldErrors: Record<string, string> = {};

  if (typeof raw.businessName !== "undefined" && typeof raw.businessName !== "string") {
    fieldErrors.businessName = "Business name must be text.";
  } else if (businessName.length > SETTINGS_LIMITS.businessNameMax) {
    fieldErrors.businessName = `Business name must be ${SETTINGS_LIMITS.businessNameMax} characters or fewer.`;
  }

  if (typeof raw.supportEmail !== "undefined" && typeof raw.supportEmail !== "string") {
    fieldErrors.supportEmail = "Support email must be text.";
  } else if (supportEmail.length > SETTINGS_LIMITS.supportEmailMax) {
    fieldErrors.supportEmail = `Support email must be ${SETTINGS_LIMITS.supportEmailMax} characters or fewer.`;
  } else if (supportEmail.length > 0 && !EMAIL_REGEX.test(supportEmail)) {
    fieldErrors.supportEmail = "Please enter a valid email address.";
  }

  if (typeof raw.knowledge !== "undefined" && typeof raw.knowledge !== "string") {
    fieldErrors.knowledge = "Knowledge base must be text.";
  } else if (knowledge.length > SETTINGS_LIMITS.knowledgeMax) {
    fieldErrors.knowledge = `Knowledge base must be ${SETTINGS_LIMITS.knowledgeMax.toLocaleString()} characters or fewer.`;
  }

  const firstError = Object.values(fieldErrors)[0];
  if (firstError) {
    return { success: false, error: firstError, fieldErrors };
  }

  return {
    success: true,
    data: {
      businessName,
      supportEmail,
      knowledge,
    },
  };
}

export interface ChatInput {
  ownerId: string;
  message: string;
}

export function validateChatInput(payload: unknown): ValidationResult<ChatInput> {
  if (!payload || typeof payload !== "object") {
    return { success: false, error: "Invalid request payload." };
  }

  const raw = payload as Record<string, unknown>;
  const ownerId = typeof raw.ownerId === "string" ? raw.ownerId.trim() : "";
  const message = typeof raw.message === "string" ? raw.message.trim() : "";

  if (!ownerId || !message) {
    return { success: false, error: "Both message and ownerId are required." };
  }

  if (ownerId.length > 128) {
    return { success: false, error: "Invalid ownerId." };
  }

  if (message.length > SETTINGS_LIMITS.chatMessageMax) {
    return {
      success: false,
      error: `Message must be ${SETTINGS_LIMITS.chatMessageMax} characters or fewer.`,
    };
  }

  return { success: true, data: { ownerId, message } };
}
