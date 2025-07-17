import { supabase } from "@/integrations/supabase/client";

interface UserData {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  externalId?: string;
  clientIpAddress?: string;
  clientUserAgent?: string;
  fbc?: string; // Facebook click ID
  fbp?: string; // Facebook browser ID
}

interface CustomData {
  currency?: string;
  value?: string | number;
  contentName?: string;
  contentCategory?: string;
  contentIds?: string[];
  contents?: Array<{
    id: string;
    quantity: number;
    item_price: number;
  }>;
  contentType?: string;
  searchString?: string;
  numItems?: number;
}

interface FacebookPixelEvent {
  eventName: string;
  userData?: UserData;
  customData?: CustomData;
  testEventCode?: string;
}

// Hash function for sensitive data (email, phone)
async function hashData(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data.toLowerCase().trim());
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Prepare user data with proper hashing
async function prepareUserData(userData?: UserData) {
  if (!userData) return {};

  const processedUserData: any = {};

  // Hash email if provided
  if (userData.email) {
    processedUserData.em = [await hashData(userData.email)];
  }

  // Hash phone if provided
  if (userData.phone) {
    processedUserData.ph = [await hashData(userData.phone)];
  }

  // Hash first name if provided
  if (userData.firstName) {
    processedUserData.fn = [await hashData(userData.firstName)];
  }

  // Hash last name if provided
  if (userData.lastName) {
    processedUserData.ln = [await hashData(userData.lastName)];
  }

  // Hash city if provided
  if (userData.city) {
    processedUserData.ct = [await hashData(userData.city)];
  }

  // Hash state if provided
  if (userData.state) {
    processedUserData.st = [await hashData(userData.state)];
  }

  // Hash zip code if provided
  if (userData.zipCode) {
    processedUserData.zp = [await hashData(userData.zipCode)];
  }

  // Hash country if provided
  if (userData.country) {
    processedUserData.country = [await hashData(userData.country)];
  }

  // Hash external ID if provided
  if (userData.externalId) {
    processedUserData.external_id = [await hashData(userData.externalId)];
  }

  // Don't hash these fields (as per Facebook documentation)
  if (userData.clientIpAddress) {
    processedUserData.client_ip_address = userData.clientIpAddress;
  }

  if (userData.clientUserAgent) {
    processedUserData.client_user_agent = userData.clientUserAgent;
  }

  if (userData.fbc) {
    processedUserData.fbc = userData.fbc;
  }

  if (userData.fbp) {
    processedUserData.fbp = userData.fbp;
  }

  return processedUserData;
}

// Get browser information
function getBrowserInfo() {
  return {
    clientUserAgent: navigator.userAgent,
    // Note: client IP will be handled server-side
  };
}

// Generate a Facebook browser ID if one doesn't exist
function generateFbp() {
  const timestamp = Math.floor(Date.now() / 1000);
  const randomNum = Math.floor(Math.random() * 1000000000);
  return `fb.1.${timestamp}.${randomNum}`;
}

// Get Facebook cookies if they exist
function getFacebookCookies() {
  const cookies = document.cookie.split(';');
  const fbCookies: { fbc?: string; fbp?: string } = {};

  cookies.forEach(cookie => {
    const [name, value] = cookie.trim().split('=');
    if (name === '_fbc') {
      fbCookies.fbc = value;
    } else if (name === '_fbp') {
      fbCookies.fbp = value;
    }
  });

  return fbCookies;
}

// Main tracking function
export async function trackFacebookPixelEvent({
  eventName,
  userData = {},
  customData = {},
  testEventCode = 'TEST11432' // Default test event code for testing
}: FacebookPixelEvent): Promise<boolean> {
  try {
    // Get current page URL
    const eventSourceUrl = window.location.href;

    // Enhance user data with browser info and Facebook cookies
    const browserInfo = getBrowserInfo();
    const fbCookies = getFacebookCookies();
    
    // Generate fbp if it doesn't exist
    let fbp = fbCookies.fbp;
    if (!fbp) {
      fbp = generateFbp();
      // Set the cookie for future use
      document.cookie = `_fbp=${fbp}; path=/; max-age=7776000`; // 90 days
    }
    
    const enhancedUserData = {
      ...userData,
      ...browserInfo,
      ...fbCookies,
      fbp
    };

    // Prepare the data
    const processedUserData = await prepareUserData(enhancedUserData);

    // Call the edge function
    const { data, error } = await supabase.functions.invoke('facebook-pixel', {
      body: {
        event_name: eventName,
        event_source_url: eventSourceUrl,
        user_data: processedUserData,
        custom_data: customData,
        test_event_code: testEventCode
      }
    });

    if (error) {
      console.error('Facebook Pixel tracking error:', error);
      return false;
    }

    console.log('Facebook Pixel event sent successfully:', data);
    return true;
  } catch (error) {
    console.error('Failed to send Facebook Pixel event:', error);
    return false;
  }
}

// Convenience functions for common events
export const FacebookPixelEvents = {
  // Page view
  pageView: () => trackFacebookPixelEvent({
    eventName: 'PageView'
  }),

  // View content
  viewContent: (contentName?: string, contentCategory?: string, value?: number, currency = 'USD') => 
    trackFacebookPixelEvent({
      eventName: 'ViewContent',
      customData: {
        contentName,
        contentCategory,
        value: value?.toString(),
        currency
      }
    }),

  // Add to cart
  addToCart: (contentName?: string, value?: number, currency = 'USD', contentIds?: string[]) =>
    trackFacebookPixelEvent({
      eventName: 'AddToCart',
      customData: {
        contentName,
        value: value?.toString(),
        currency,
        contentIds
      }
    }),

  // Add to wishlist
  addToWishlist: (contentName?: string, value?: number, currency = 'USD') =>
    trackFacebookPixelEvent({
      eventName: 'AddToWishlist',
      customData: {
        contentName,
        value: value?.toString(),
        currency
      }
    }),

  // Initiate checkout
  initiateCheckout: (value?: number, currency = 'USD', numItems?: number) =>
    trackFacebookPixelEvent({
      eventName: 'InitiateCheckout',
      customData: {
        value: value?.toString(),
        currency,
        numItems
      }
    }),

  // Add payment info
  addPaymentInfo: (value?: number, currency = 'USD') =>
    trackFacebookPixelEvent({
      eventName: 'AddPaymentInfo',
      customData: {
        value: value?.toString(),
        currency
      }
    }),

  // Purchase
  purchase: (value: number, currency = 'USD', contentIds?: string[], contents?: any[]) =>
    trackFacebookPixelEvent({
      eventName: 'Purchase',
      customData: {
        value: value.toString(),
        currency,
        contentIds,
        contents
      }
    }),

  // Complete registration
  completeRegistration: (userData?: UserData) =>
    trackFacebookPixelEvent({
      eventName: 'CompleteRegistration',
      userData
    }),

  // Contact
  contact: () =>
    trackFacebookPixelEvent({
      eventName: 'Contact'
    }),

  // Find location
  findLocation: () =>
    trackFacebookPixelEvent({
      eventName: 'FindLocation'
    }),

  // Schedule
  schedule: () =>
    trackFacebookPixelEvent({
      eventName: 'Schedule'
    }),

  // Start trial
  startTrial: (value?: number, currency = 'USD') =>
    trackFacebookPixelEvent({
      eventName: 'StartTrial',
      customData: {
        value: value?.toString(),
        currency
      }
    }),

  // Subscribe
  subscribe: (value?: number, currency = 'USD') =>
    trackFacebookPixelEvent({
      eventName: 'Subscribe',
      customData: {
        value: value?.toString(),
        currency
      }
    }),

  // Search
  search: (searchString: string, contentCategory?: string) =>
    trackFacebookPixelEvent({
      eventName: 'Search',
      customData: {
        searchString,
        contentCategory
      }
    }),

  // Lead (for waitlist signups)
  lead: (value?: number, currency = 'USD', contentName?: string) =>
    trackFacebookPixelEvent({
      eventName: 'Lead',
      customData: {
        value: value?.toString(),
        currency,
        contentName: contentName || 'Waitlist Signup'
      }
    })
};