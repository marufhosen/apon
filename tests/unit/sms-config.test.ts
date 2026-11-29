import { describe, expect, it } from "vitest";

import { productionSmsConfigurationError } from "@/lib/sms/config";

describe("production SMS configuration", () => {
  it("allows a production runtime without an SMS integration", () => {
    expect(
      productionSmsConfigurationError({
        nodeEnv: "production",
        provider: "console",
      }),
    ).toBeNull();
  });

  it("allows the production build phase without delivery credentials", () => {
    expect(
      productionSmsConfigurationError({
        nodeEnv: "production",
        nextPhase: "phase-production-build",
        provider: "console",
      }),
    ).toBeNull();
  });

  it("accepts a fully configured Twilio production runtime", () => {
    expect(
      productionSmsConfigurationError({
        nodeEnv: "production",
        provider: "twilio",
        accountSid: "AC123",
        authToken: "secret",
        from: "+8801000000000",
      }),
    ).toBeNull();
  });

  it("rejects partial Twilio credentials in production", () => {
    expect(
      productionSmsConfigurationError({
        nodeEnv: "production",
        provider: "twilio",
        accountSid: "AC123",
      }),
    ).toContain("SMS_PROVIDER=twilio requires");
  });
});
