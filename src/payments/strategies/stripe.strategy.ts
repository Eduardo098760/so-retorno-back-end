import Stripe from 'stripe';

export class StripeStrategy {
  private stripe: Stripe;

  constructor(secretKey: string) {
    this.stripe = new Stripe(secretKey, { apiVersion: '2025-08-27.basil' });
  }

  async createPaymentIntent(amount: number, currency: string, metadata = {}) {
    // amount em centavos para Stripe
    const intent = await this.stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata,
      payment_method_types: ['card'],
    });
    return intent;
  }

  constructEvent(body: Buffer, sigHeader: string, webhookSecret: string) {
    return this.stripe.webhooks.constructEvent(body, sigHeader, webhookSecret);
  }
}
