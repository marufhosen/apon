import { describe, expect, it } from "vitest";

import { productionEmailConfigurationError } from "@/lib/email/config";

describe("production email configuration", () => {
  it("requires an email provider at production runtime", () => {
    expect(
      productionEmailConfigurationError({
        nodeEnv: "production",
      }),
    ).toContain("RESEND_API_KEY");
  });

  it("requires a registered Brevo sender at production runtime", () => {
    expect(
      productionEmailConfigurationError({
        nodeEnv: "production",
        brevoApiKey: "test-api-key",
      }),
    ).toContain("BREVO_SENDER_EMAIL");
  });

  it("allows the production build without delivery credentials", () => {
    expect(
      productionEmailConfigurationError({
        nodeEnv: "production",
        nextPhase: "phase-production-build",
      }),
    ).toBeNull();
  });

  it("accepts configured Brevo delivery", () => {
    expect(
      productionEmailConfigurationError({
        nodeEnv: "production",
        brevoApiKey: "configured-api-key",
        brevoSenderEmail: "hello@apon.example",
      }),
    ).toBeNull();
  });

  it("accepts configured Resend delivery", () => {
    expect(
      productionEmailConfigurationError({
        nodeEnv: "production",
        resendApiKey: "re_configured",
      }),
    ).toBeNull();
  });
});
