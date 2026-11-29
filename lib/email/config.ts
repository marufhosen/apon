interface EmailConfiguration {
  nodeEnv: "development" | "test" | "production";
  nextPhase?: string;
  resendApiKey?: string;
  brevoApiKey?: string;
  brevoSenderEmail?: string;
}

/** Production must have one complete transactional email provider. */
export function productionEmailConfigurationError(
  input: EmailConfiguration,
): string | null {
  if (input.nodeEnv !== "production" || input.nextPhase === "phase-production-build") {
    return null;
  }
  if (input.resendApiKey) return null;
  if (input.brevoApiKey && input.brevoSenderEmail) return null;
  if (input.brevoApiKey && !input.brevoSenderEmail)
    return "BREVO_API_KEY requires BREVO_SENDER_EMAIL registered in Brevo.";
  if (input.brevoSenderEmail && !input.brevoApiKey)
    return "BREVO_SENDER_EMAIL requires BREVO_API_KEY.";
  return "Production email requires RESEND_API_KEY or complete Brevo credentials.";
}
