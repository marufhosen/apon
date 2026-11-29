interface SmsConfiguration {
  nodeEnv: "development" | "test" | "production";
  nextPhase?: string;
  provider: "console" | "twilio";
  accountSid?: string;
  authToken?: string;
  from?: string;
}

/**
 * The console provider is allowed at runtime so deployments without an SMS
 * integration can still serve the rest of the app. It never exposes OTPs in
 * production (see `consoleProvider`). When Twilio is explicitly selected,
 * however, partial credentials are a configuration error.
 */
export function productionSmsConfigurationError(input: SmsConfiguration): string | null {
  if (input.nodeEnv !== "production" || input.nextPhase === "phase-production-build") {
    return null;
  }

  if (input.provider === "console") {
    return null;
  }

  if (input.accountSid && input.authToken && input.from) return null;

  return (
    "Invalid SMS configuration: SMS_PROVIDER=twilio requires " +
    "TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_FROM."
  );
}
