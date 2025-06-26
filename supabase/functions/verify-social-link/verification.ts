
import { scrapeFacebookProfile } from './scraper.ts';
import { updateVerificationStatus, storeScrapedData, isCodeExpired, logVerificationAttempt } from './database.ts';
import type { ProfileData } from './types.ts';

export async function performFacebookVerification(
  supabaseClient: any, 
  socialLinkId: string, 
  profileUrl: string,
  postUrl: string | null,
  verificationCode: string
) {
  console.log(`Starting background verification for link ${socialLinkId}`);
  console.log(`Profile URL: ${profileUrl}`);
  console.log(`Post URL: ${postUrl}`);
  
  try {
    // Check if code is expired before starting
    const expired = await isCodeExpired(supabaseClient, socialLinkId);
    if (expired) {
      console.log(`Verification code expired for link ${socialLinkId}`);
      await updateVerificationStatus(supabaseClient, socialLinkId, 'failed', verificationCode, false);
      await logVerificationAttempt(supabaseClient, socialLinkId, verificationCode, 'expired', 'Verification code expired');
      return;
    }

    let isVerified = false;
    let combinedScrapedContent = '';
    let profileData: ProfileData = { name: null, location: null };

    // First, scrape the profile for cross-matching and verification
    try {
      const profileScrapedData = await scrapeFacebookProfile(profileUrl, verificationCode);
      profileData = profileScrapedData.profileData;
      combinedScrapedContent += 'PROFILE: ' + profileScrapedData.scrapedContent;
      
      if (profileScrapedData.isVerified) {
        console.log(`Verification code found in profile for link ${socialLinkId}`);
        isVerified = true;
      }
    } catch (error) {
      console.error('Error scraping profile:', error);
      combinedScrapedContent += 'PROFILE_ERROR: ' + error.message;
    }

    // If not verified from profile and we have a post URL, try scraping the post
    if (!isVerified && postUrl) {
      try {
        const postScrapedData = await scrapeFacebookProfile(postUrl, verificationCode);
        combinedScrapedContent += ' | POST: ' + postScrapedData.scrapedContent;
        
        if (postScrapedData.isVerified) {
          console.log(`Verification code found in post for link ${socialLinkId}`);
          isVerified = true;
        }
      } catch (error) {
        console.error('Error scraping post:', error);
        combinedScrapedContent += ' | POST_ERROR: ' + error.message;
      }
    }
    
    // Extract profile data for logging
    const scrapedName = profileData.name;
    const scrapedLocation = profileData.location;
    
    if (isVerified) {
      console.log(`Verification successful for link ${socialLinkId}`);
      await logVerificationAttempt(
        supabaseClient, 
        socialLinkId, 
        verificationCode, 
        'success', 
        null, 
        scrapedName, 
        scrapedLocation, 
        true
      );
    } else {
      console.log(`Verification code not found for link ${socialLinkId}. Combined content: ${combinedScrapedContent.substring(0, 500)}...`);
      await logVerificationAttempt(
        supabaseClient, 
        socialLinkId, 
        verificationCode, 
        'failed', 
        'Verification code not found in profile or post', 
        scrapedName, 
        scrapedLocation, 
        false
      );
    }

    // Store scraped social data
    await storeScrapedData(supabaseClient, socialLinkId, profileData, isVerified);

    // Update verification status
    const finalStatus = isVerified ? 'verified' : 'failed';
    await updateVerificationStatus(supabaseClient, socialLinkId, finalStatus, verificationCode, isVerified);

    console.log(`Verification ${finalStatus} for link ${socialLinkId}`);

  } catch (error) {
    console.error('Background verification error:', error);
    
    // Log the error
    await logVerificationAttempt(
      supabaseClient, 
      socialLinkId, 
      verificationCode, 
      'failed', 
      error.message || 'Unknown error during verification'
    );
    
    // Update status to failed
    await updateVerificationStatus(supabaseClient, socialLinkId, 'failed', verificationCode, false);
  }
}
