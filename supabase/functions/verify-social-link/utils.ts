
export function generateVerificationCode(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export function validateFacebookUrl(url: string): boolean {
  // Updated regex to accept web.facebook.com, m.facebook.com, and other subdomains
  const facebookUrlPattern = /^https?:\/\/(www\.|web\.|m\.)?facebook\.com\/.+/i;
  return facebookUrlPattern.test(url);
}

export function extractName(content: string): string | null {
  const namePatterns = [
    /name[:\s]+([A-Za-z\s]+)/i,
    /called[:\s]+([A-Za-z\s]+)/i,
  ];
  
  for (const pattern of namePatterns) {
    const match = content.match(pattern);
    if (match && match[1]) {
      return match[1].trim().substring(0, 100);
    }
  }
  
  return null;
}

export function extractLocation(content: string): string | null {
  const locationPatterns = [
    /lives in ([A-Za-z\s,]+)/i,
    /from ([A-Za-z\s,]+)/i,
    /location[:\s]+([A-Za-z\s,]+)/i,
  ];
  
  for (const pattern of locationPatterns) {
    const match = content.match(pattern);
    if (match && match[1]) {
      return match[1].trim().substring(0, 100);
    }
  }
  
  return null;
}

export function sanitizeInput(input: string): string {
  // Remove potentially dangerous characters and limit length
  return input.replace(/[<>\"']/g, '').trim().substring(0, 500);
}

export function isValidVerificationCode(code: string): boolean {
  // Check if code matches expected format (alphanumeric, reasonable length)
  const codePattern = /^[a-zA-Z0-9]{10,30}$/;
  return codePattern.test(code);
}

export function rateLimitMessage(hoursRemaining: number): string {
  if (hoursRemaining < 1) {
    const minutesRemaining = Math.ceil(hoursRemaining * 60);
    return `Too many verification attempts. Please try again in ${minutesRemaining} minutes.`;
  }
  return `Too many verification attempts. Please try again in ${Math.ceil(hoursRemaining)} hour(s).`;
}
