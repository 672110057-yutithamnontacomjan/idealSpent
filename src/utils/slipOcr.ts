import Tesseract from 'tesseract.js';

export interface OCRResult {
  amount?: number;
  date?: string;
  note?: string;
  success: boolean;
  rawText: string;
}

export const extractSlipData = async (imageFile: File): Promise<OCRResult> => {
  try {
    // 1. Run Tesseract to extract text from image
    // Using Thai and English languages (eng+tha)
    const result = await Tesseract.recognize(imageFile, 'eng+tha', {
      logger: m => console.log('OCR Progress:', m),
    });

    const text = result.data.text;
    console.log('Raw OCR Text:', text);

    let amount: number | undefined = undefined;
    
    // 2. Simple Heuristics to find the amount
    // Thai bank slips usually have numbers formatted with commas and two decimal places: e.g. "1,500.00" or "45.00"
    // Let's find all numbers with decimals.
    const amountRegex = /(\d{1,3}(?:,\d{3})*(?:\.\d{2}))/g;
    const matches = text.match(amountRegex);

    if (matches && matches.length > 0) {
      // Often, the transfer amount is the largest prominent number or appears multiple times.
      // Let's just pick the last one, which is often the total amount, or try to filter out date-like numbers if they got caught.
      // But usually, amount has a decimal.
      const amounts = matches.map(m => parseFloat(m.replace(/,/g, '')));
      // Sort descending to find the largest plausible amount (ignores fees which are usually 0.00)
      const validAmounts = amounts.filter(a => a > 0);
      if (validAmounts.length > 0) {
        amount = Math.max(...validAmounts);
      }
    }

    return {
      success: true,
      amount,
      rawText: text,
      note: 'สแกนจากสลิปโอนเงิน (OCR)',
    };
  } catch (error) {
    console.error('OCR Error:', error);
    return {
      success: false,
      rawText: '',
    };
  }
};
