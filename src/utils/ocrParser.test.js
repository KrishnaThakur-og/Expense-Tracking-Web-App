import { describe, it, expect } from 'vitest';
import { parseUPIReceipt } from './ocrParser';

describe('UPI Receipt Parser Heuristics', () => {
    it('should parse PhonePe receipt details correctly', () => {
        const text = `
      PhonePe
      Transaction Status: Successful
      Paid to:
      Aravind Sharma
      aravind.sharma@ybl
      ₹ 1,250.50
      Date: Jul 06, 2026, 12:45 PM
      Transaction ID: T2607061245009999999999
    `;

        const res = parseUPIReceipt(text);
        expect(res.paymentApp).toBe('PhonePe');
        expect(res.amount).toBe(1250.50);
        expect(res.receiver).toBe('Aravind Sharma');
        expect(res.upiId).toBe('aravind.sharma@ybl');
        expect(res.transactionId).toBe('T2607061245009999999999');
        expect(res.category).toBe('Other'); // default fallback
    });

    it('should parse Google Pay receipt details correctly', () => {
        const text = `
      Google Pay
      To: Instamart Store Clerk
      instamart@okhdfcbank
      UPI Transaction ID: 312345678901
      INR 450.00
      July 05, 2026
    `;

        const res = parseUPIReceipt(text);
        expect(res.paymentApp).toBe('Google Pay');
        expect(res.amount).toBe(450.00);
        expect(res.receiver).toBe('Instamart Store Clerk');
        expect(res.upiId).toBe('instamart@okhdfcbank');
        expect(res.transactionId).toBe('312345678901');
        expect(res.category).toBe('Grocery'); // suggests Grocery due to 'instamart' under keywords
    });

    it('should parse Paytm receipt details correctly', () => {
        const text = `
      Paytm
      Paid successfully to
      Starbucks Coffee Shop
      starbucks@paytm
      ₹80.00
      07 Jul, 11:30 AM
      UPI Ref No: 418529384029
    `;

        const res = parseUPIReceipt(text);
        expect(res.paymentApp).toBe('Paytm');
        expect(res.amount).toBe(80.00);
        expect(res.receiver).toBe('Starbucks Coffee Shop');
        expect(res.upiId).toBe('starbucks@paytm');
        expect(res.transactionId).toBe('418529384029');
        expect(res.category).toBe('Food'); // suggests Food due to 'starbucks' keywords
    });

    it('should fallback elegantly on clean empty/noisy text', () => {
        const text = `random garbage layout with no upi details`;
        const res = parseUPIReceipt(text);
        expect(res.amount).toBe(0);
        expect(res.upiId).toBe('');
        expect(res.paymentApp).toBe('Other');
    });

    it('should parse receipts with spaces/hyphens in UTR, and any starting digit', () => {
        const text = `
      Paytm
      Paid successfully to
      Swiggy Instamart Grocery Delivery
      instamart@paytm
      ₹ 350.00
      08 Jul 2026
      UTR NO - 9123 4567 8901
    `;

        const res = parseUPIReceipt(text);
        expect(res.paymentApp).toBe('Paytm');
        expect(res.amount).toBe(350.00);
        expect(res.receiver).toBe('Swiggy Instamart Grocery Delivery');
        expect(res.upiId).toBe('instamart@paytm');
        expect(res.transactionId).toBe('912345678901');
        expect(res.category).toBe('Grocery'); // suggests Grocery due to 'instamart' precedence
    });
});
