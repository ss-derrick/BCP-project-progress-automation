import type { HostProfile } from './types';

export const GlobalPayment: HostProfile = {
  code: 'GP', name: 'Global Payment',
  midPattern: /^\d{15}$/, midSuffix: '-GP',
  cardSchemes: ['VISA', 'MasterCard'],
  onlyTheseSchemes: true,
  paymentTypes: ['retail', 'ipp'],
  // Retail OR IPP: ticking one disables the other (rule given 18 Nov 2026)
  exclusivePaymentTypes: true,
  confirmed: true
};
