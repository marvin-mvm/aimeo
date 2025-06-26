
import type { ProfileData } from './types.ts';

export async function updateVerificationStatus(
  supabaseClient: any,
  socialLinkId: string,
  status: string,
  verificationCode: string,
  isVerified: boolean = false
) {
  const updateData: any = {
    verification_status: status,
    verification_code: verificationCode,
  };

  if (isVerified) {
    updateData.verification_date = new Date().toISOString();
  }

  // Update attempt tracking
  if (status === 'failed') {
    updateData.verification_attempts = await incrementAttempts(supabaseClient, socialLinkId);
    updateData.last_attempt_at = new Date().toISOString();
  }

  const { error } = await supabaseClient
    .from('social_links')
    .update(updateData)
    .eq('id', socialLinkId);

  if (error) {
    console.error('Database update error:', error);
    throw new Error('Failed to update verification status');
  }
}

export async function storeScrapedData(
  supabaseClient: any,
  socialLinkId: string,
  profileData: ProfileData,
  isVerified: boolean
) {
  const { error } = await supabaseClient
    .from('scraped_social_data')
    .insert({
      social_link_id: socialLinkId,
      name: profileData.name,
      location: profileData.location,
      verification_status: isVerified,
      scraped_at: new Date().toISOString()
    });

  if (error) {
    console.error('Error storing scraped data:', error);
  }
}

export async function checkRateLimit(supabaseClient: any, socialLinkId: string): Promise<boolean> {
  const { data, error } = await supabaseClient
    .from('social_links')
    .select('verification_attempts, last_attempt_at')
    .eq('id', socialLinkId)
    .maybeSingle(); // Use maybeSingle instead of single to handle no results

  if (error) {
    console.error('Error checking rate limit:', error);
    return true; // Allow attempt if we can't check rate limit
  }

  // If no data found, allow the attempt
  if (!data) {
    return true;
  }

  const attempts = data.verification_attempts || 0;
  const lastAttempt = data.last_attempt_at ? new Date(data.last_attempt_at) : null;
  const now = new Date();

  // Allow 3 attempts per hour
  if (attempts >= 3 && lastAttempt) {
    const hoursSinceLastAttempt = (now.getTime() - lastAttempt.getTime()) / (1000 * 60 * 60);
    if (hoursSinceLastAttempt < 1) {
      return false; // Rate limited
    }
  }

  return true;
}

export async function incrementAttempts(supabaseClient: any, socialLinkId: string): Promise<number> {
  const { data, error } = await supabaseClient
    .from('social_links')
    .select('verification_attempts')
    .eq('id', socialLinkId)
    .maybeSingle(); // Use maybeSingle instead of single

  if (error || !data) {
    console.error('Error getting attempts:', error);
    return 1;
  }

  return (data.verification_attempts || 0) + 1;
}

export async function setCodeExpiration(supabaseClient: any, socialLinkId: string) {
  // Set expiration to 24 hours from now
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 24);

  const { error } = await supabaseClient
    .from('social_links')
    .update({ code_expires_at: expiresAt.toISOString() })
    .eq('id', socialLinkId);

  if (error) {
    console.error('Error setting code expiration:', error);
  }
}

export async function isCodeExpired(supabaseClient: any, socialLinkId: string): Promise<boolean> {
  const { data, error } = await supabaseClient
    .from('social_links')
    .select('code_expires_at')
    .eq('id', socialLinkId)
    .maybeSingle(); // Use maybeSingle instead of single

  if (error || !data || !data.code_expires_at) {
    return false;
  }

  return new Date() > new Date(data.code_expires_at);
}

export async function logVerificationAttempt(
  supabaseClient: any,
  socialLinkId: string,
  verificationCode: string,
  status: string,
  errorMessage?: string,
  scrapedName?: string,
  scrapedLocation?: string,
  profileNameMatch?: boolean
) {
  const { error } = await supabaseClient
    .from('verification_history')
    .insert({
      social_link_id: socialLinkId,
      verification_code: verificationCode,
      attempt_status: status,
      error_message: errorMessage,
      scraped_name: scrapedName,
      scraped_location: scrapedLocation,
      profile_name_match: profileNameMatch
    });

  if (error) {
    console.error('Error logging verification attempt:', error);
  }
}
