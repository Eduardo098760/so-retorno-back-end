import { MercadoPagoConfig, Preference } from 'mercadopago';

export class MercadoPagoStrategy {
  private client: MercadoPagoConfig;
  private preference: Preference;

  constructor(accessToken: string) {
    this.client = new MercadoPagoConfig({ accessToken });
    this.preference = new Preference(this.client);
  }

  /**
   * Cria preferência / pagamento (sandbox)
   * Retorna info para o front (init_point ou QR)
   */
  async createPreference({ amount, currency, external_reference, description }) {
    const preferenceData = {
      items: [
        {
          id: 'ride-payment',
          title: description || 'Pagamento Guincho',
          quantity: 1,
          unit_price: amount,
          currency_id: currency || 'BRL',
        },
      ],
      external_reference,
      payment_methods: {
        excluded_payment_types: [],
      },
    };
    const resp = await this.preference.create({ body: preferenceData });
    return resp;
  }
}
