/**
 * UPI Receipt Text Parser Heuristics
 * Extracts transaction details (Amount, Date, Receiver, UPI ID, Transaction ID, App) from raw OCR text.
 */

// List of common UPI handles in India
const UPI_HANDLES = [
    'ybl', 'axl', 'ibl', 'okaxis', 'okhdfcbank', 'okicici', 'oksbi', 'paytm',
    'upi', 'sbi', 'waapl', 'postbank', 'barodampay', 'federal', 'aubank',
    'pnb', 'hsbc', 'axisbank', 'hdfcbank', 'icici', 'yesbank', 'kotak',
    'dlb', 'okdhfl', 'okindus', 'okltd', 'razo', 'gpay', 'phonepe'
];

export function parseUPIReceipt(rawText) {
    if (!rawText) return createEmptyResult();

    const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
    const fullText = rawText;

    let amount = null;
    let date = null;
    let receiverName = '';
    let upiId = '';
    let transactionId = '';
    let paymentApp = 'Other';

    // 1. Detect Payment App
    const textLower = fullText.toLowerCase();
    if (textLower.includes('phonepe') || textLower.includes('phone pe')) {
        paymentApp = 'PhonePe';
    } else if (textLower.includes('google pay') || textLower.includes('gpay') || textLower.includes('googlepay')) {
        paymentApp = 'Google Pay';
    } else if (textLower.includes('paytm')) {
        paymentApp = 'Paytm';
    }

    // 2. Extract Amount
    // Look for currency symbols (₹, Rs., RS, INR, etc.) followed by numbers, e.g., ₹ 500, Rs. 1,250.00
    const amountRegexes = [
        /(?:₹|Rs\.?|INR|\bRS\b)\s*([\d,]+(?:\.\d{2})?)/i,
        /amount\s*(?:paid|sent)?\s*(?:of)?\s*(?:₹|Rs\.?|INR)?\s*([\d,]+(?:\.\d{2})?)/i,
        /(?:paid|transferred|sent)\s*(?:₹|Rs\.?|INR)?\s*([\d,]+(?:\.\d{2})?)/i,
        /\b(?:INR|Rs|INR)\.?\s*([\d,]+(?:\.\d{2})?)/i,
        /^\s*([\d,]+\.\d{2})\s*$/m // Solo decimal numbers on their own line
    ];

    for (const regex of amountRegexes) {
        const match = fullText.match(regex);
        if (match && match[1]) {
            const parsed = parseFloat(match[1].replace(/,/g, ''));
            if (!isNaN(parsed) && parsed > 0) {
                amount = parsed;
                break;
            }
        }
    }

    // If amount still not found, search lines for likely digits
    if (!amount) {
        // Look for lines containing numbers like "50.00" or just numbers after transfer verbs
        for (const line of lines) {
            if (line.includes('₹') || line.toLowerCase().includes('rs')) {
                const cleanLine = line.replace(/[^\d.]/g, '');
                const parsed = parseFloat(cleanLine);
                if (!isNaN(parsed) && parsed > 0) {
                    amount = parsed;
                    break;
                }
            }
        }
    }

    // 3. Extract UPI ID
    const upiPattern = new RegExp(`[a-zA-Z0-9.\\-_]{2,64}@(${UPI_HANDLES.join('|')})\\b`, 'i');
    const upiMatch = fullText.match(upiPattern);
    if (upiMatch) {
        upiId = upiMatch[0].trim();
    }

    // 4. Extract UPI Transaction ID / UTR
    // Match standard 12-digit UPI transaction numbers (often broken up by spaces/hyphens during OCR)
    // Or PhonePe style transaction ID (starts with T followed by 18-22 digits with optional spaces/hyphens)
    const txnIdPatterns = [
        // Labeled with spaces/dashes inside standard capture groups: [T\d][A-Za-z\d\t -]{11,28}
        /(?:upi\s+transaction\s+id|txn\s+id|transaction\s+id|utr(?:\s+no)?|ref(?:\s+no)?|upi\s+ref|reference\s+no|reference\s+number|bank\s+ref(?:\s+no)?)\s*[:#-]?\s*([T\d][A-Za-z\d\t -]{11,28})/i,
        // Standalone PhonePe Txn ID (starts with T and 18-22 digits)
        /\b(T\s*\d(?:\s*\d){17,21})\b/i,
        // Standalone 12-digit UTR with optional spaces/dashes
        /\b(\d(?:\s*[-]?\s*\d){11})\b/
    ];

    for (const regex of txnIdPatterns) {
        const match = fullText.match(regex);
        if (match && match[1]) {
            const cleaned = match[1].replace(/[\s-]/g, '');
            // Validate: either starts with T/digit and is 12-25 chars
            if (/^[T\d][A-Za-z\d]{11,24}$/i.test(cleaned)) {
                transactionId = cleaned;
                break;
            }
        }
    }

    // 5. Extract Receiver Name
    // Heuristics based on common UPI layout patterns
    const nameHeuristics = [
        // PhonePe "To" or "Paid to"
        /(?:paid\s+to|to)\s*\n*([^@\n]+)/i,
        // Google pay "To name"
        /to\s+([^@\n]{2,30})\n/i,
        // Paytm Paid successfully to
        /(?:paid\s+successfully\s+to|transfer\s+to)\s*\n*([^@\n\d]+)/i,
        // General "To: [Name]"
        /(?:to|receiver|beneficiary)\s*:\s*([^@\n\d]+)/i
    ];

    for (const regex of nameHeuristics) {
        const match = fullText.match(regex);
        if (match && match[1]) {
            const candidate = match[1].trim();
            // Validate candidate name (should not contain keywords like "successful", "rs", etc.)
            const blacklist = ['successful', 'transaction', 'rs', 'rupees', 'paid', 'debited', 'from', 'view', 'details', 'utr', 'upi', 'date', 'time', 'completed', 'total', 'amount', 'wallet', 'bank'];
            const hasBlacklist = blacklist.some(word => candidate.toLowerCase().includes(word));
            // Cleanup name (remove characters like colon, dashes, extra spaces)
            const cleanCandidate = candidate.replace(/[:\-#\r]/g, '').trim();
            if (cleanCandidate && cleanCandidate.length > 2 && cleanCandidate.length < 40 && !hasBlacklist) {
                receiverName = cleanCandidate;
                break;
            }
        }
    }

    // Fallback for Receiver: If we have a UPI ID but no receiver name, use the prefix of the UPI ID
    if (!receiverName && upiId) {
        const upiPrefix = upiId.split('@')[0];
        // Convert john.doe or john_doe to John Doe
        receiverName = upiPrefix
            .split(/[._-]/)
            .map(part => part.charAt(0).toUpperCase() + part.slice(1))
            .join(' ');
    }

    // 6. Extract Date & Time
    // Common date regex patterns
    const dateRegexes = [
        // 06 Jul 2026, Jul 06, 2026, 06-07-2026, 06/07/2026
        /\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{4})\b/i,
        /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2}),?\s+(\d{4})\b/i,
        /\b(\d{2})[-/](\d{2})[-/](\d{4}|\d{2})\b/,
        /\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b/i // Date without year: 06 Jul
    ];

    for (const regex of dateRegexes) {
        const match = fullText.match(regex);
        if (match) {
            date = match[0].trim();
            break;
        }
    }

    // Standardize Date to YYYY-MM-DD using timezone-safe local date conversion
    let formattedDate = getLocalTodayString();
    if (date) {
        try {
            const parsedDate = new Date(date);
            if (!isNaN(parsedDate.getTime())) {
                formattedDate = getLocalDateString(parsedDate);
            } else {
                // Handle format like "06 Jul" (no year) -> Use current year
                const cleanDate = date.replace(/[^a-zA-Z0-9\s]/g, ' ');
                const testDate = new Date(`${cleanDate} ${new Date().getFullYear()}`);
                if (!isNaN(testDate.getTime())) {
                    formattedDate = getLocalDateString(testDate);
                }
            }
        } catch (e) {
            // Keep today's date if parsing fails
        }
    }

    // 7. Auto-suggest Category
    const category = suggestCategory(receiverName, upiId);

    return {
        amount: amount || 0,
        date: formattedDate,
        category,
        receiver: receiverName || 'Unknown Receiver',
        upiId: upiId || '',
        transactionId: transactionId || '',
        paymentApp,
        notes: `Scanned transaction via ${paymentApp}`
    };
}

// Helpers for timezone-safe date conversion
function getLocalDateString(dateObj) {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function getLocalTodayString() {
    return getLocalDateString(new Date());
}

function suggestCategory(receiver, upi) {
    const nameToAnalyze = `${receiver} ${upi}`.toLowerCase();

    // Grocery goes first so that Swiggy Instamart doesn't trigger food rule due to "swiggy" keyword
    const rules = [
        { cat: 'Grocery', keywords: ['instamart', 'blinkit', 'zepto', 'bigbasket', 'grocery', 'mart', 'supermarket', 'provision', 'kirana', 'dairy', 'milk', 'sabzi', 'fruit', 'vegetables', 'store', 'general store', 'pan'] },
        { cat: 'Food', keywords: ['swiggy', 'zomato', 'restaurant', 'cafe', 'starbucks', 'eats', 'kitchen', 'pizza', 'burger', 'kfc', 'mcdonald', 'dominos', 'subway', 'hotel', 'dhaba', 'bakery', 'sweet', 'chaat', 'tea', 'coffee', 'chai', 'tapri', 'juice', 'canteen', 'caterer', 'bistro'] },
        { cat: 'Electronics', keywords: ['croma', 'reliance digital', 'apple', 'electronic', 'mobile', 'syska', 'dell', 'hp', 'lenovo', 'computer', 'gadget', 'tech', 'computech', 'service'] },
        { cat: 'Travel', keywords: ['ola', 'uber', 'rapido', 'metro', 'irctc', 'rail', 'travel', 'flight', 'bus', 'cab', 'taxi', 'auto', 'driver', 'petrol', 'fuel', 'indian oil', 'hpcl', 'bpcl', 'shell', 'toll', 'toll plaza', 'fastag'] },
        { cat: 'Shopping', keywords: ['amazon', 'flipkart', 'myntra', 'meesho', 'ajio', 'zara', 'h&m', 'retail', 'fashion', 'clothing', 'apparel', 'mall', 'footwear', 'bag', 'trends', 'max', 'lifestyles'] },
        { cat: 'Bills', keywords: ['airtel', 'jio', 'vi', 'bsnl', 'bescom', 'power', 'water', 'electricity', 'bill', 'recharge', 'dth', 'insurance', 'premium', 'broadband', 'wifi'] },
        { cat: 'Rent', keywords: ['rent', 'pg', 'flat', 'landlord', 'house', 'co-living', 'maintenance', 'society'] },
        { cat: 'Medical', keywords: ['hospital', 'pharma', 'pharmacy', 'apollow', '1mg', 'practo', 'medical', 'clinic', 'doctor', 'chemist', 'lab', 'diagnostics', 'health', 'meds'] },
        { cat: 'Education', keywords: ['udemy', 'coursera', 'byjus', 'unacademy', 'school', 'college', 'tutor', 'book', 'stationery', 'academy', 'class', 'tuition', 'fee', 'learning'] },
        { cat: 'Entertainment', keywords: ['pvr', 'inox', 'cinepolis', 'cinema', 'theatre', 'show', 'game', 'club', 'pub', 'lounge', 'bar', 'brewery', 'resort', 'event', 'bookmyshow', 'ticket', 'netflix', 'spotify', 'youtube', 'prime video', 'hotstar'] }
    ];

    for (const rule of rules) {
        if (rule.keywords.some(kw => {
            // If keyword is short, enforce word boundaries to avoid substring false positives
            if (kw.length <= 4) {
                const regex = new RegExp(`\\b${kw}\\b`, 'i');
                return regex.test(nameToAnalyze);
            }
            return nameToAnalyze.includes(kw);
        })) {
            return rule.cat;
        }
    }

    return 'Other';
}

function createEmptyResult() {
    return {
        amount: 0,
        date: getLocalTodayString(),
        category: 'Other',
        receiver: '',
        upiId: '',
        transactionId: '',
        paymentApp: 'Other',
        notes: ''
    };
}
