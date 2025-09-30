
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
  console.log(`Starting enhanced verification for link ${socialLinkId}`);
  console.log(`Profile URL: ${profileUrl}`);
  console.log(`Post URL: ${postUrl}`);
  console.log(`Verification code: ${verificationCode}`);
  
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
    let scrapeErrors: string[] = [];
    let attemptedScraping = false;

    // Attempt to scrape profile for verification
    try {
      console.log('Starting profile scraping...');
      attemptedScraping = true;
      const profileScrapedData = await scrapeFacebookProfile(profileUrl, verificationCode);
      profileData = profileScrapedData.profileData;
      combinedScrapedContent += 'PROFILE: ' + profileScrapedData.scrapedContent;
      
      if (profileScrapedData.isVerified) {
        console.log(`✅ Verification code found in profile for link ${socialLinkId}`);
        isVerified = true;
      } else {
        console.log(`❌ Verification code NOT found in profile for link ${socialLinkId}`);
      }
    } catch (error) {
      console.error('Error scraping profile:', error);
      scrapeErrors.push(`Profile scrape error: ${(error as any)?.message || 'Unknown error'}`);
      combinedScrapedContent += 'PROFILE_ERROR: ' + ((error as any)?.message || 'Unknown error');
    }

    // If not verified from profile and we have a post URL, try scraping the post
    if (!isVerified && postUrl && attemptedScraping) {
      try {
        console.log('Starting post scraping...');
        const postScrapedData = await scrapeFacebookProfile(postUrl, verificationCode);
        combinedScrapedContent += ' | POST: ' + postScrapedData.scrapedContent;
        
        if (postScrapedData.isVerified) {
          console.log(`✅ Verification code found in post for link ${socialLinkId}`);
          isVerified = true;
        } else {
          console.log(`❌ Verification code NOT found in post for link ${socialLinkId}`);
        }
      } catch (error) {
        console.error('Error scraping post:', error);
        scrapeErrors.push(`Post scrape error: ${(error as any)?.message || 'Unknown error'}`);
        combinedScrapedContent += ' | POST_ERROR: ' + ((error as any)?.message || 'Unknown error');
      }
    }
    
    // Enhanced logging with more context
    const scrapedName = profileData.name;
    const scrapedLocation = profileData.location;
    
    if (isVerified) {
      console.log(`🎉 VERIFICATION SUCCESSFUL for link ${socialLinkId}`);
      console.log(`Found verification code "${verificationCode}" in scraped content`);
      await logVerificationAttempt(
        supabaseClient, 
        socialLinkId, 
        verificationCode, 
        'success', 
        undefined, 
        scrapedName || undefined, 
        scrapedLocation || undefined,
        true
      );
    } else {
      // Check if this is a Facebook security limitation
      const isFacebookBlocking = scrapeErrors.some(error => 
        error.includes('403') || 
        error.includes('insufficient permissions') || 
        error.includes('Browserless') ||
        error.includes('FALLBACK_ERROR')
      );
      
      let errorMessage: string;
      if (isFacebookBlocking) {
        errorMessage = 'Facebook security measures prevented automated verification. Please try manual verification or contact support.';
      } else if (scrapeErrors.length > 0) {
        errorMessage = `Scraping errors: ${scrapeErrors.join('; ')}`;
      } else {
        errorMessage = 'Verification code not found in profile or post content';
      }
        
      console.log(`❌ VERIFICATION FAILED for link ${socialLinkId}`);
      console.log(`Reason: ${errorMessage}`);
      console.log(`Combined content preview: ${combinedScrapedContent.substring(0, 500)}...`);
      
      await logVerificationAttempt(
        supabaseClient, 
        socialLinkId, 
        verificationCode, 
        'failed', 
        errorMessage, 
        scrapedName || undefined, 
        scrapedLocation || undefined,
        false
      );
    }

    // Store scraped social data
    await storeScrapedData(supabaseClient, socialLinkId, profileData, isVerified);

    // Update verification status
    const finalStatus = isVerified ? 'verified' : 'failed';
    await updateVerificationStatus(supabaseClient, socialLinkId, finalStatus, verificationCode, isVerified);

    console.log(`✅ Verification process completed: ${finalStatus} for link ${socialLinkId}`);

  } catch (error) {
    console.error('❌ Background verification error:', error);
    
    // Enhanced error logging
    const errorMessage = `Verification process error: ${(error as any)?.message || 'Unknown error'}`;
    console.error('Full error details:', {
      message: (error as any)?.message || 'Unknown error',
      stack: (error as any)?.stack || 'No stack trace',
      socialLinkId,
      profileUrl,
      postUrl
    });
    
    // Log the error
    await logVerificationAttempt(
      supabaseClient, 
      socialLinkId, 
      verificationCode, 
      'failed', 
      errorMessage
    );
    
    // Update status to failed
    await updateVerificationStatus(supabaseClient, socialLinkId, 'failed', verificationCode, false);
  }
}
