
export const validateFacebookProfileUrl = (url: string): boolean => {
  return url.match(/^https?:\/\/(www\.|web\.|m\.)?facebook\.com\/.+/i) !== null;
};

export const validateFacebookPostUrl = (url: string): boolean => {
  return url.match(/^https?:\/\/(www\.|web\.|m\.)?facebook\.com\/.+/i) !== null;
};

export const validateLinkForCodeGeneration = (link: any): { isValid: boolean; error?: string } => {
  if (!link.url || !link.platform) {
    return {
      isValid: false,
      error: "Please fill in both platform and URL before generating a code"
    };
  }

  if (link.platform === 'Facebook' && !validateFacebookProfileUrl(link.url)) {
    return {
      isValid: false,
      error: "Please enter a valid Facebook profile URL (e.g., https://facebook.com/yourprofile)"
    };
  }

  return { isValid: true };
};

export const validateLinkForVerification = (link: any): { isValid: boolean; error?: string } => {
  if (!link.verification_code || !link.post_url) {
    return {
      isValid: false,
      error: "Please ensure you have generated a code and provided the post URL"
    };
  }

  if (!validateFacebookPostUrl(link.post_url)) {
    return {
      isValid: false,
      error: "Please enter a valid Facebook post URL where you added the verification code"
    };
  }

  return { isValid: true };
};
