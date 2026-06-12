export interface PaymentRequest {
  amount: number;
  orderId: string;
  description: string;
  customerPhone?: string;
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  message: string;
}

export interface PaymentProvider {
  initiatePayment(request: PaymentRequest): Promise<PaymentResult>;
  verifyPayment(transactionId: string): Promise<PaymentResult>;
}

class JazzCashStub implements PaymentProvider {
  async initiatePayment(request: PaymentRequest): Promise<PaymentResult> {
    return {
      success: true,
      transactionId: `JC-${Date.now()}`,
      message: `JazzCash stub: Rs.${request.amount} for ${request.orderId}`,
    };
  }

  async verifyPayment(transactionId: string): Promise<PaymentResult> {
    return {
      success: true,
      transactionId,
      message: "JazzCash payment verified (stub)",
    };
  }
}

class EasyPaisaStub implements PaymentProvider {
  async initiatePayment(request: PaymentRequest): Promise<PaymentResult> {
    return {
      success: true,
      transactionId: `EP-${Date.now()}`,
      message: `EasyPaisa stub: Rs.${request.amount} for ${request.orderId}`,
    };
  }

  async verifyPayment(transactionId: string): Promise<PaymentResult> {
    return {
      success: true,
      transactionId,
      message: "EasyPaisa payment verified (stub)",
    };
  }
}

export const jazzCash = new JazzCashStub();
export const easyPaisa = new EasyPaisaStub();
