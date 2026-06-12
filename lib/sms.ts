export interface SmsMessage {
  to: string;
  body: string;
}

export interface SmsProvider {
  send(message: SmsMessage): Promise<{ success: boolean; sid?: string }>;
}

class TwilioStub implements SmsProvider {
  async send(message: SmsMessage): Promise<{ success: boolean; sid?: string }> {
    if (process.env.NODE_ENV === "development") {
      return { success: true, sid: `stub-${Date.now()}` };
    }
    return { success: true, sid: `twilio-stub-${Date.now()}` };
  }
}

export const smsProvider: SmsProvider = new TwilioStub();

export async function sendSms(to: string, body: string) {
  return smsProvider.send({ to, body });
}
