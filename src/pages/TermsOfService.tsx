import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveLayout } from "@/components/responsive/ResponsiveLayout";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const TermsOfService = () => {
  const navigate = useNavigate();

  return (
    <ResponsiveLayout className="py-8 px-4">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-4 w-fit"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <CardTitle className="text-3xl font-bold">Terms of Service</CardTitle>
          <p className="text-sm text-muted-foreground">Last Updated: {new Date().toLocaleDateString()}</p>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
            <p>
              By accessing or using aimeo.ai ("Service"), you agree to be bound by these Terms of Service ("Terms"). 
              If you disagree with any part of these terms, you may not access the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. Service Description</h2>
            <p>
              aimeo.ai provides AI-powered personal chatbots and professional profile management services. 
              The Service allows users to create publicly accessible profiles with AI chatbot functionality powered by their information.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. Public Profile and Data Usage - Critical Notice</h2>
            <div className="bg-destructive/10 border border-destructive p-4 rounded-lg my-4">
              <h3 className="text-lg font-semibold text-destructive mb-2">⚠️ IMPORTANT: Understanding Public Profiles</h3>
              <p className="mb-2">When you toggle your profile to PUBLIC, you explicitly acknowledge and agree that:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Data Mining & Scraping:</strong> Your public profile data will be freely available for web scraping, data mining, and harvesting by third parties.</li>
                <li><strong>AI/LLM Training:</strong> Your information may be used to train artificial intelligence models, large language models (LLMs), and machine learning systems by third parties.</li>
                <li><strong>Public API Access:</strong> Your profile data will be accessible through our public API without authentication requirements.</li>
                <li><strong>Third-Party Applications:</strong> External applications and services may access, store, and use your public profile information.</li>
                <li><strong>Search Engine Indexing:</strong> Search engines will index your profile, making it discoverable through web searches.</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. Assumption of Risk and Liability Disclaimer</h2>
            <div className="bg-yellow-50 border border-yellow-300 p-4 rounded-lg my-4">
              <h3 className="text-lg font-semibold mb-2">🚨 No Liability for Misuse of Public Information</h3>
              <p className="mb-2">You explicitly understand and agree that aimeo.ai and its operators bear <strong>NO LIABILITY</strong> for:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Social Engineering Attacks:</strong> Scams, phishing, or manipulation using your public information</li>
                <li><strong>Identity Theft:</strong> Impersonation or fraudulent use of your identity or information</li>
                <li><strong>Stalking or Harassment:</strong> Unwanted contact, tracking, or harassment based on your public profile</li>
                <li><strong>Privacy Violations:</strong> Unauthorized collection or misuse of your data by third parties</li>
                <li><strong>Reputational Harm:</strong> Damage to your personal or professional reputation</li>
                <li><strong>Financial Loss:</strong> Any financial damages resulting from misuse of your public information</li>
                <li><strong>Data Breaches by Third Parties:</strong> Security incidents involving data obtained from your public profile</li>
              </ul>
              <p className="mt-4 font-semibold">
                By making your profile public, you assume all risks associated with publicly sharing your personal and professional information online.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. User Accounts and Eligibility</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>You must be at least 18 years old to use this Service</li>
              <li>You are responsible for maintaining the confidentiality of your account credentials</li>
              <li>You are responsible for all activities that occur under your account</li>
              <li>You must provide accurate and complete information during registration</li>
              <li>Default profile setting is PRIVATE upon account creation</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Payment and Subscription Terms</h2>
            <h3 className="text-lg font-semibold mb-2">6.1 Pricing</h3>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li><strong>Free Tier:</strong> 50 credits per month, no payment required</li>
              <li><strong>Starter Tier:</strong> $5.00 USD per month, includes 500 additional credits monthly</li>
            </ul>
            
            <h3 className="text-lg font-semibold mb-2">6.2 Payment Processing</h3>
            <p className="mb-2">
              All payments are processed securely through PayPal. By subscribing, you authorize recurring monthly charges to your PayPal account.
            </p>

            <h3 className="text-lg font-semibold mb-2">6.3 Automatic Renewal</h3>
            <p className="mb-2">
              Subscriptions automatically renew each month unless cancelled. You may cancel at any time through your account settings.
            </p>

            <h3 className="text-lg font-semibold mb-2">6.4 Refund Policy</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>First-Time Subscribers:</strong> 7-day money-back guarantee for first subscription payment</li>
              <li><strong>Renewal Payments:</strong> No refunds for renewal payments after the billing date</li>
              <li><strong>Unused Credits:</strong> Credits do not roll over and expire at the end of each billing period</li>
              <li><strong>Refund Process:</strong> Contact support@aimeo.ai within 7 days of initial charge</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. AI Services and Credit Usage</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Credits are consumed for AI searches, summaries, and chatbot interactions</li>
              <li>Chatbot credit allocation can be customized by the profile owner</li>
              <li>Rate limiting applies to prevent abuse (default: 100 requests/hour)</li>
              <li>Unused credits expire at the end of each billing period</li>
              <li>Credit consumption is final and non-refundable</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">8. API Access and Usage</h2>
            <p className="mb-2">Our public API provides access to public profile data. API usage is subject to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Rate limiting to ensure fair usage</li>
              <li>Only profiles marked as "public" are accessible via API</li>
              <li>No authentication required for public endpoints</li>
              <li>Commercial and non-commercial use permitted</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">9. GDPR and Data Protection Rights</h2>
            <p className="mb-2">For users in the European Union, you have the following rights:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Right to Access:</strong> Request a copy of your personal data</li>
              <li><strong>Right to Rectification:</strong> Correct inaccurate personal data</li>
              <li><strong>Right to Erasure:</strong> Request deletion of your account and data</li>
              <li><strong>Right to Data Portability:</strong> Receive your data in machine-readable format</li>
              <li><strong>Right to Object:</strong> Object to processing of your data</li>
              <li><strong>Right to Withdraw Consent:</strong> Withdraw consent for public profile at any time</li>
            </ul>
            <p className="mt-4">
              <strong>Legal Basis for Processing:</strong> Public profiles are processed based on your explicit consent. 
              Private profiles are processed for service provision under contractual necessity.
            </p>
            <p className="mt-2">
              <strong>Data Controller:</strong> aimeo.ai<br />
              <strong>Contact:</strong> privacy@aimeo.ai
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">10. Cookies and IP Tracking</h2>
            
            <h3 className="text-lg font-semibold mb-2">10.1 Cookies</h3>
            <p className="mb-2">We use cookies and similar tracking technologies to:</p>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li><strong>Authentication Cookies:</strong> Keep you logged into your account</li>
              <li><strong>Session Management:</strong> Maintain your preferences during your session</li>
              <li><strong>Security Cookies:</strong> Protect against fraud and unauthorized access</li>
              <li><strong>Analytics Cookies:</strong> Understand how users interact with our Service</li>
            </ul>
            <p className="mb-4">
              Most web browsers automatically accept cookies. You can modify your browser settings to decline cookies, 
              but this may prevent you from using certain features of the Service.
            </p>

            <h3 className="text-lg font-semibold mb-2">10.2 IP Address Tracking</h3>
            <div className="bg-blue-50 border border-blue-300 p-4 rounded-lg my-4">
              <p className="mb-2"><strong>We collect and store your IP address for the following purposes:</strong></p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Rate Limiting:</strong> Prevent abuse by limiting requests from the same IP address</li>
                <li><strong>Security:</strong> Detect and prevent fraudulent activity, spam, and unauthorized access</li>
                <li><strong>Analytics:</strong> Understand geographic distribution of users and usage patterns</li>
                <li><strong>Guest Usage Tracking:</strong> Track search limits for non-authenticated users (5 searches per day)</li>
                <li><strong>Chatbot Rate Limiting:</strong> Enforce hourly request limits per IP address</li>
                <li><strong>Service Optimization:</strong> Improve performance and troubleshoot technical issues</li>
              </ul>
            </div>

            <h3 className="text-lg font-semibold mb-2">10.3 User Agent Information</h3>
            <p className="mb-4">
              We collect browser user agent information (browser type, operating system) to optimize the Service 
              for different devices and browsers, and to detect potential bot activity.
            </p>

            <h3 className="text-lg font-semibold mb-2">10.4 Data Retention for IP Addresses</h3>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li><strong>Guest Search Limits:</strong> IP records automatically deleted after 2 days</li>
              <li><strong>Chatbot Rate Limits:</strong> IP records cleared after each hourly window</li>
              <li><strong>Analytics Data:</strong> Aggregated and anonymized after 90 days</li>
              <li><strong>Security Logs:</strong> Retained for up to 12 months for fraud prevention</li>
            </ul>

            <h3 className="text-lg font-semibold mb-2">10.5 Third-Party Tracking</h3>
            <p className="mb-2">We may use third-party services that collect data for:</p>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li>PayPal for payment processing (subject to PayPal&apos;s privacy policy)</li>
              <li>Analytics providers (with IP anonymization where possible)</li>
              <li>Content delivery networks (CDNs) for performance optimization</li>
            </ul>

            <h3 className="text-lg font-semibold mb-2">10.6 Your Rights Regarding Tracking</h3>
            <p className="mb-2">You have the right to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Opt out of non-essential cookies through browser settings</li>
              <li>Request information about IP addresses associated with your account</li>
              <li>Use VPN or proxy services (subject to our rate limiting policies)</li>
              <li>Request deletion of stored IP address data (where technically feasible)</li>
            </ul>
            <p className="mt-4">
              <strong>Note:</strong> Disabling essential cookies or blocking IP tracking may limit your ability to use 
              certain features of the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">11. Data Retention and Deletion</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Active accounts: Data retained as long as account is active</li>
              <li>Deleted accounts: Personal data removed within 30 days</li>
              <li>Public data previously scraped by third parties may persist outside our control</li>
              <li>Transaction records retained for 7 years for legal/tax compliance</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">12. Intellectual Property</h2>
            <h3 className="text-lg font-semibold mb-2">12.1 Your Content</h3>
            <p className="mb-2">
              You retain ownership of content you submit. By uploading content, you grant aimeo.ai a worldwide, 
              non-exclusive license to use, display, and distribute your content as necessary to provide the Service.
            </p>
            
            <h3 className="text-lg font-semibold mb-2">12.2 AI-Generated Content</h3>
            <p>
              AI-generated summaries and responses are created based on your input. You acknowledge that similar 
              content may be generated for other users.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">13. Prohibited Conduct</h2>
            <p className="mb-2">You agree not to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Upload illegal, harmful, or offensive content</li>
              <li>Impersonate others or provide false information</li>
              <li>Attempt to circumvent security measures or rate limits</li>
              <li>Scrape data in violation of our robots.txt or terms</li>
              <li>Use the Service for spam, phishing, or malicious purposes</li>
              <li>Reverse engineer or attempt to extract source code</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">14. Disclaimers and Warranties</h2>
            <p className="mb-2">
              THE SERVICE IS PROVIDED &quot;AS IS&quot; WITHOUT WARRANTIES OF ANY KIND. WE DISCLAIM ALL WARRANTIES, 
              EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
            </p>
            <p>
              We do not guarantee that the Service will be uninterrupted, secure, or error-free.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">15. Limitation of Liability</h2>
            <p className="mb-2">
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, AIMEO.AI SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, 
              SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING WITHOUT LIMITATION, LOSS OF PROFITS, DATA, 
              USE, GOODWILL, OR OTHER INTANGIBLE LOSSES RESULTING FROM:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Your use or inability to use the Service</li>
              <li>Any unauthorized access to or use of your data</li>
              <li>Any conduct or content of third parties on the Service</li>
              <li>Misuse of your public profile information by third parties</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">16. Indemnification</h2>
            <p>
              You agree to indemnify and hold harmless aimeo.ai from any claims, losses, damages, liabilities, 
              and expenses arising from your use of the Service, violation of these Terms, or infringement of 
              any third-party rights.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">17. Account Termination</h2>
            <p className="mb-2">
              We reserve the right to suspend or terminate your account at any time for violation of these Terms. 
              You may delete your account at any time through account settings.
            </p>
            <p>
              Upon termination, your right to use the Service ceases immediately. Note that public data previously 
              scraped by third parties may persist outside our control.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">18. Dispute Resolution</h2>
            <p className="mb-2">
              Any disputes arising from these Terms or your use of the Service shall be resolved through:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Good faith negotiation between parties</li>
              <li>Binding arbitration if negotiation fails</li>
              <li>Governing Law: [Your Jurisdiction]</li>
              <li>Venue: [Your Jurisdiction] courts</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">19. Modifications to Terms</h2>
            <p>
              We reserve the right to modify these Terms at any time. Material changes will be notified via email 
              or through the Service. Continued use of the Service after changes constitutes acceptance of the new Terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">20. Contact Information</h2>
            <p className="mb-2">For questions about these Terms, contact us at:</p>
            <ul className="list-none space-y-1">
              <li><strong>General Inquiries:</strong> support@aimeo.ai</li>
              <li><strong>Privacy Concerns:</strong> privacy@aimeo.ai</li>
              <li><strong>Legal Issues:</strong> legal@aimeo.ai</li>
              <li><strong>GDPR Requests:</strong> gdpr@aimeo.ai</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">21. Severability</h2>
            <p>
              If any provision of these Terms is found to be unenforceable, the remaining provisions will remain 
              in full force and effect.
            </p>
          </section>

          <div className="border-t pt-6 mt-8">
            <p className="text-sm text-muted-foreground">
              By using aimeo.ai, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
            </p>
          </div>
        </CardContent>
      </Card>
    </ResponsiveLayout>
  );
};

export default TermsOfService;
