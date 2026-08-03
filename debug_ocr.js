import { parseUPIReceipt } from './src/utils/ocrParser.js';
import fs from 'fs';

const phonePeText = `
  PhonePe
  Transaction Status: Successful
  Paid to:
  Aravind Sharma
  aravind.sharma@ybl
  ₹ 1,250.50
  Date: Jul 06, 2026, 12:45 PM
  Transaction ID: T2607061245009999999999
`;

const gpayText = `
  Google Pay
  To: Swiggy Instamart Delivery
  instamart@okhdfcbank
  UPI Transaction ID: 312345678901
  INR 450.00
  July 05, 2026
`;

let output = "";
output += "--- PhonePe Scan ---\n";
output += JSON.stringify(parseUPIReceipt(phonePeText), null, 2) + "\n\n";

output += "--- Google Pay Scan ---\n";
output += JSON.stringify(parseUPIReceipt(gpayText), null, 2) + "\n";

fs.writeFileSync('./debug_out.txt', output, 'utf-8');
console.log("Written output to debug_out.txt");
