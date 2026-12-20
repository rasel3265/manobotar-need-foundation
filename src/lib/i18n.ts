import type { Language } from './constants';

export interface Translations {
  brandEn: string;
  brandBn: string;
  brandShort: string;
  banglaBtn: string;
  englishBtn: string;
  splashContinue: string;
  splashTagline: string;
  navHome: string;
  navDonate: string;
  navNeed: string;
  navFind: string;
  navAbout: string;
  navAccount: string;
  navWebsite: string;
  navLogin: string;
  navRequestDonor: string;
  navAdminAddDonor: string;
  menuTitle: string;
  openMenuLabel: string;
  brandLocation: string;
  reqDonorTitle: string;
  reqDonorSubtitle: string;
  reqDonorPhotoLabel: string;
  reqDonorPhotoHint: string;
  reqDonorSubmitBtn: string;
  reqDonorSuccessMsg: string;
  adminDonorTitle: string;
  adminDonorSubtitle: string;
  adminDonorOnlyTitle: string;
  adminDonorOnlyBody: string;
  adminDonorSignInBtn: string;
  adminDonorSwitchBtn: string;
  adminDonorSaveBtn: string;
  adminDonorSavedMsg: string;
  adminDonorPendingTitle: string;
  adminDonorNoPending: string;
  adminDonorFillBtn: string;
  adminDonorMarkAddedBtn: string;
  adminDonorPublishedTitle: string;
  adminDonorDeleteBtn: string;
  adminDonorLastDateLabel: string;
  adminDonorPhotoLabel: string;
  homeTitle: string;
  homeSubtitle: string;
  homeDonateBtn: string;
  homeDonateHint: string;
  homeNeedBtn: string;
  homeNeedHint: string;
  homeWebsiteBtn: string;
  homeFindBtn: string;
  homeAboutBtn: string;
  homeAccountBtn: string;
  homeQuickLinksTitle: string;
  homeMissionNote: string;
  homeFacebookBtn: string;
  homeWhatsAppBtn: string;
  homeDirectCallLabel: string;
  // Donate Page (Blue)
  donateTitle: string;
  donateSubtitle: string;
  donateNameLabel: string;
  donateNamePlaceholder: string;
  donateAgeLabel: string;
  donateAgePlaceholder: string;
  donateBloodGroupLabel: string;
  donatePhoneLabel: string;
  donatePhonePlaceholder: string;
  donateAddressLabel: string;
  donateAddressPlaceholder: string;
  donateLastDateLabel: string;
  donateSubmitBtn: string;
  donateUpdatingBtn: string;
  donateSuccessTitle: string;
  donateSuccessBody: string;
  donateSuccessAction: string;
  donateAlreadyNote: string;
  donateSignInRequiredTitle: string;
  donateSignInRequiredBody: string;
  donateSignInBtn: string;
  donateVerifyRequiredTitle: string;
  donateVerifyRequiredBody: string;
  donateEligibilityNote: string;
  // Need Page (Red)
  needTitle: string;
  needSubtitle: string;
  needPatientLabel: string;
  needPatientPlaceholder: string;
  needBloodGroupLabel: string;
  needBagsLabel: string;
  needHospitalLabel: string;
  needHospitalPlaceholder: string;
  needPhoneLabel: string;
  needPhonePlaceholder: string;
  needEmergencyLabel: string;
  needEmergencyYes: string;
  needEmergencyNo: string;
  needSubmitBtn: string;
  needSuccessTitle: string;
  needSuccessBody: string;
  needOpenEmailAgainBtn: string;
  needCopyDetailsBtn: string;
  needCopiedText: string;
  needAdminEmailNote: string;
  needNewRequestBtn: string;
  // Find Donor Page (Blue + Green dark)
  findTitle: string;
  findSubtitle: string;
  findAllGroups: string;
  findSearchPlaceholder: string;
  findRefreshBtn: string;
  findLoading: string;
  findCountLabel: string;
  findEmptyTitle: string;
  findEmptyBody: string;
  findRegisterCta: string;
  findCallBtn: string;
  findWhatsAppBtn: string;
  findLastDonation: string;
  findEligible: string;
  findWaitDays: string;
  findError: string;
  // About & Contact Page
  aboutTitle: string;
  aboutSubtitle: string;
  aboutBody1: string;
  aboutBody2: string;
  aboutValuesTitle: string;
  aboutVal1Title: string;
  aboutVal1Desc: string;
  aboutVal2Title: string;
  aboutVal2Desc: string;
  aboutVal3Title: string;
  aboutVal3Desc: string;
  contactTitle: string;
  contactSubtitle: string;
  contactNameLabel: string;
  contactNamePlaceholder: string;
  contactInfoLabel: string;
  contactInfoPlaceholder: string;
  contactSubjectLabel: string;
  contactSubjectPlaceholder: string;
  contactMessageLabel: string;
  contactMessagePlaceholder: string;
  contactSubmitBtn: string;
  contactSuccessTitle: string;
  contactSuccessBody: string;
  contactEmailDirectBtn: string;
  contactWebsiteBtn: string;
  contactConnectTitle: string;
  // Account / Profile Page
  profileTitle: string;
  profileSubtitle: string;
  profileUploadPhoto: string;
  profilePhotoHint: string;
  profileRemovePhoto: string;
  profileFirstName: string;
  profileLastName: string;
  profileAge: string;
  profileBloodGroup: string;
  profileSelectBloodGroup: string;
  profileLastDonation: string;
  profileCurrentAddress: string;
  profilePermanentAddress: string;
  profileEmail: string;
  profilePhone: string;
  profileListDonorToggle: string;
  profileListDonorHint: string;
  profileSaveBtn: string;
  profileSavingBtn: string;
  profileSavedSuccess: string;
  profileSignOutBtn: string;
  profileVerifyBannerTitle: string;
  profileVerifyBannerBody: string;
  profileResendVerifyBtn: string;
  profileRefreshVerifyBtn: string;
  profileVerifySent: string;
  profileMyRequestsTitle: string;
  profileNoRequests: string;
  profileAdminInboxTitle: string;
  profileAdminTabRequests: string;
  profileAdminTabMessages: string;
  profileStatusOpen: string;
  profileStatusFulfilled: string;
  profileStatusClosed: string;
  profileMarkFulfilled: string;
  // Auth
  authTitleLogin: string;
  authTitleSignup: string;
  authTitleForgot: string;
  authSubtitleLogin: string;
  authSubtitleSignup: string;
  authSubtitleForgot: string;
  authGoogleBtn: string;
  authOrDivider: string;
  authNameLabel: string;
  authEmailLabel: string;
  authPhoneLabel: string;
  authPhoneOrEmailLabel: string;
  authPhoneOrEmailPlaceholder: string;
  authPasswordLabel: string;
  authNewPasswordLabel: string;
  authOtpCodeLabel: string;
  authOtpCodeHint: string;
  authOtpTabEmail: string;
  authOtpTabPhone: string;
  authSendPhoneOtpBtn: string;
  authPhoneOtpCodeLabel: string;
  authVerifyPhoneOtpBtn: string;
  authPhoneOtpSentMsg: string;
  authPhoneOtpVerifiedMsg: string;
  authPhoneOtpFallbackMsg: string;
  authTryEmailBtn: string;
  authPhoneNotFoundErr: string;
  authBloodGroupLabel: string;
  authLoginBtn: string;
  authSignupBtn: string;
  authSendResetBtn: string;
  authConfirmResetBtn: string;
  authSwitchToSignup: string;
  authSwitchToLogin: string;
  authForgotLink: string;
  authBackToLogin: string;
  authResetSentMsg: string;
  authResetDoneMsg: string;
  authEmailNotEnabledHint: string;
  authSignInPromptCardTitle: string;
  authSignInPromptCardBody: string;
  // Validation & Errors
  errRequired: string;
  errNameLength: string;
  errAgeRange: string;
  errBloodGroup: string;
  errPhone: string;
  errAddress: string;
  errHospital: string;
  errBagsRange: string;
  errEmail: string;
  errPassword: string;
  errMessage: string;
  errGeneric: string;
  errQuota: string;
  errVerifyFirst: string;
  errResetCodeInvalid: string;
  closeLabel: string;
  cancelLabel: string;
  footerCopyright: string;
  footerWebsite: string;
  footerAdminEmail: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandEn: 'MANOBOTAR NEED FOUNDATION',
    brandBn: 'মানবতার নীড় ফাউন্ডেশন',
    brandShort: 'MNF - Manobotar Need Foundation',
    banglaBtn: 'BANGLA',
    englishBtn: 'ENGLISH',
    splashContinue: 'Enter App',
    splashTagline: 'Serving humanity across Bangladesh through blood donation.',
    navHome: 'Home',
    navDonate: 'Donate Blood',
    navNeed: 'Need Blood',
    navFind: 'Find Blood',
    navAbout: 'About & Contact',
    navAccount: 'Account',
    navWebsite: 'Visit Website',
    navLogin: 'Login',
    navRequestDonor: 'Request to Join as Donor',
    navAdminAddDonor: 'Add Donor (Admin Only)',
    menuTitle: 'Menu',
    openMenuLabel: 'Open menu',
    brandLocation: 'Purbo Kadirpur, Begumganj, Noakhali · Est. 2025',
    reqDonorTitle: 'Request to Join as Donor',
    reqDonorSubtitle: 'Send your details to the MNF admin. Once reviewed, admin will publish you in the Find Blood list.',
    reqDonorPhotoLabel: 'Photo (optional)',
    reqDonorPhotoHint: 'Resized automatically for fast sending.',
    reqDonorSubmitBtn: 'Send Donor Request',
    reqDonorSuccessMsg: 'Your request is sent. Admin will add you soon.',
    adminDonorTitle: 'Add Donor (Admin Only)',
    adminDonorSubtitle: 'Publish verified blood donors directly to the Find Blood list.',
    adminDonorOnlyTitle: 'Admin Access Required',
    adminDonorOnlyBody: 'Only the foundation admin (mohammadrasel2057@gmail.com) can add or remove donors.',
    adminDonorSignInBtn: 'Sign In as Admin',
    adminDonorSwitchBtn: 'Switch Account',
    adminDonorSaveBtn: 'Save & Publish Donor',
    adminDonorSavedMsg: 'Donor saved and now visible in the Find Blood list!',
    adminDonorPendingTitle: 'Pending Donor Requests',
    adminDonorNoPending: 'No pending donor join requests.',
    adminDonorFillBtn: 'Fill Form',
    adminDonorMarkAddedBtn: 'Mark Added',
    adminDonorPublishedTitle: 'Published Donors',
    adminDonorDeleteBtn: 'Remove',
    adminDonorLastDateLabel: 'Last Donation Date (optional)',
    adminDonorPhotoLabel: 'Donor Photo (optional)',
    homeTitle: 'Every drop of blood saves a life',
    homeSubtitle:
      'Connect with voluntary blood donors and request urgent blood anywhere in Bangladesh with Manobotar Need Foundation.',
    homeDonateBtn: 'I Want to Donate Blood',
    homeDonateHint: 'Register as a voluntary donor and help patients in need.',
    homeNeedBtn: 'I Need Blood',
    homeNeedHint: 'Submit an urgent blood request directly to MNF.',
    homeWebsiteBtn: 'Visit Official Website',
    homeFindBtn: 'Find Blood Donor',
    homeAboutBtn: 'About & Contact',
    homeAccountBtn: 'My Account',
    homeQuickLinksTitle: 'Quick Access',
    homeMissionNote: 'Voluntary, non-profit blood service for communities across Bangladesh.',
    homeFacebookBtn: 'Facebook',
    homeWhatsAppBtn: 'WhatsApp',
    homeDirectCallLabel: 'Emergency Email',
    // Donate
    donateTitle: 'Donate Blood',
    donateSubtitle: 'Register your details to become a lifesaving donor in the MNF directory.',
    donateNameLabel: 'Full Name',
    donateNamePlaceholder: 'e.g. Md. Rakibul Hasan',
    donateAgeLabel: 'Age (18–65)',
    donateAgePlaceholder: 'e.g. 24',
    donateBloodGroupLabel: 'Blood Group',
    donatePhoneLabel: 'Phone Number',
    donatePhonePlaceholder: 'e.g. 017XXXXXXXX',
    donateAddressLabel: 'Current Address',
    donateAddressPlaceholder: 'Area, Upazila, District',
    donateLastDateLabel: 'Last Blood Donation Date (optional)',
    donateSubmitBtn: 'Submit Donor Registration',
    donateUpdatingBtn: 'Saving...',
    donateSuccessTitle: 'Thank you for volunteering to donate blood!',
    donateSuccessBody:
      'Your donor details have been saved and are now visible to people searching for your blood group.',
    donateSuccessAction: 'View Donor Directory',
    donateAlreadyNote: 'You already have a donor card. Submitting updates your details.',
    donateSignInRequiredTitle: 'Sign in to publish your donor profile',
    donateSignInRequiredBody:
      'Your form stays saved here while you sign in so patients can safely reach verified donors.',
    donateSignInBtn: 'Sign In / Join',
    donateVerifyRequiredTitle: 'Please verify your email first',
    donateVerifyRequiredBody:
      'Check your inbox and click the verification link, then return and refresh to publish your donor card.',
    donateEligibilityNote: 'Healthy adults aged 18–65 can normally donate blood every 90 days.',
    // Need
    needTitle: 'I Need Blood',
    needSubtitle:
      'Fill in patient details. Submitting opens your email app pre-filled for MNF admin.',
    needPatientLabel: 'Patient Name',
    needPatientPlaceholder: 'Full name of the patient',
    needBloodGroupLabel: 'Blood Group Needed',
    needBagsLabel: 'How Many Bags Needed',
    needHospitalLabel: 'Hospital Name & Ward',
    needHospitalPlaceholder: 'e.g. Dhaka Medical College Hospital',
    needPhoneLabel: 'Contact Phone Number',
    needPhonePlaceholder: 'e.g. 017XXXXXXXX',
    needEmergencyLabel: 'Is this an Emergency?',
    needEmergencyYes: 'Yes, Emergency',
    needEmergencyNo: 'Not Emergency',
    needSubmitBtn: 'Submit Blood Request',
    needSuccessTitle: 'Blood request prepared successfully',
    needSuccessBody:
      'We opened your email composer addressed to mohammadrasel2057@gmail.com with all request details.',
    needOpenEmailAgainBtn: 'Open Email Composer Again',
    needCopyDetailsBtn: 'Copy Request Details',
    needCopiedText: 'Copied!',
    needAdminEmailNote: 'Foundation admin email: mohammadrasel2057@gmail.com',
    needNewRequestBtn: 'Submit Another Request',
    // Find
    findTitle: 'Find Blood Donor',
    findSubtitle: 'Filter registered donors by blood group and tap a phone number to call directly.',
    findAllGroups: 'All Groups',
    findSearchPlaceholder: 'Search by donor name or district/area...',
    findRefreshBtn: 'Refresh',
    findLoading: 'Loading donors...',
    findCountLabel: 'donors found',
    findEmptyTitle: 'No donors match yet',
    findEmptyBody:
      'Be the first to register in this blood group or send an urgent request to the MNF team.',
    findRegisterCta: 'Register as Donor',
    findCallBtn: 'Call Now',
    findWhatsAppBtn: 'WhatsApp',
    findLastDonation: 'Last donated',
    findEligible: 'Available to donate',
    findWaitDays: 'Next eligible in',
    findError: 'Unable to load donor directory right now. Please try again.',
    // About & Contact
    aboutTitle: 'About & Contact',
    aboutSubtitle: 'Standing beside patients and families across Bangladesh.',
    aboutBody1:
      'Manobotar Need Foundation (মানবতার নীড় ফাউন্ডেশন) is a voluntary humanitarian initiative dedicated to bridging the gap between blood donors and patients in urgent need across Bangladesh.',
    aboutBody2:
      'Our volunteers help organize community blood drives, coordinate emergency donor searches, and encourage regular, safe blood donation among youth and families.',
    aboutValuesTitle: 'How We Help',
    aboutVal1Title: 'Direct Donor Connection',
    aboutVal1Desc: 'Find willing donors by blood group and call them straight from your phone.',
    aboutVal2Title: 'Emergency Coordination',
    aboutVal2Desc: 'Send structured urgent requests straight to our foundation team by email.',
    aboutVal3Title: 'Community Care',
    aboutVal3Desc: 'Built simply in both Bangla and English for everyone in Bangladesh.',
    contactTitle: 'Contact Us',
    contactSubtitle: 'Have a question, want to volunteer, or need assistance? Send us a message.',
    contactNameLabel: 'Your Name',
    contactNamePlaceholder: 'Enter your full name',
    contactInfoLabel: 'Email or Phone Number',
    contactInfoPlaceholder: 'How should we reach you?',
    contactSubjectLabel: 'Subject',
    contactSubjectPlaceholder: 'e.g. Volunteer inquiry',
    contactMessageLabel: 'Message',
    contactMessagePlaceholder: 'Write your message here...',
    contactSubmitBtn: 'Send Message',
    contactSuccessTitle: 'Message ready & sent',
    contactSuccessBody: 'Thank you for reaching out to Manobotar Need Foundation.',
    contactEmailDirectBtn: 'Send via Email App',
    contactWebsiteBtn: 'Open Official Website',
    contactConnectTitle: 'Connect With MNF',
    // Profile
    profileTitle: 'My Account',
    profileSubtitle: 'Keep your contact and donation details up to date.',
    profileUploadPhoto: 'Upload Photo',
    profilePhotoHint: 'Stored on this device for fast loading.',
    profileRemovePhoto: 'Remove',
    profileFirstName: 'First Name',
    profileLastName: 'Last Name',
    profileAge: 'Age',
    profileBloodGroup: 'Blood Group',
    profileSelectBloodGroup: 'Select group',
    profileLastDonation: 'Last Blood Donation Date',
    profileCurrentAddress: 'Current Address',
    profilePermanentAddress: 'Permanent Address',
    profileEmail: 'Email Address',
    profilePhone: 'Phone Number',
    profileListDonorToggle: 'Show me in the Find Blood donor list',
    profileListDonorHint: 'Requires name, age (18–65), blood group, phone, and current address.',
    profileSaveBtn: 'Save Profile',
    profileSavingBtn: 'Saving...',
    profileSavedSuccess: 'Profile saved successfully.',
    profileSignOutBtn: 'Sign Out',
    profileVerifyBannerTitle: 'Verify your email address',
    profileVerifyBannerBody: 'Verify your email to save profile updates and register as a donor.',
    profileResendVerifyBtn: 'Send Verification Link',
    profileRefreshVerifyBtn: 'I Verified, Refresh',
    profileVerifySent: 'Verification email sent. Please check your inbox or spam folder.',
    profileMyRequestsTitle: 'My Blood Requests',
    profileNoRequests: 'You have not logged any blood requests yet.',
    profileAdminInboxTitle: 'Admin Coordination Inbox',
    profileAdminTabRequests: 'Blood Requests',
    profileAdminTabMessages: 'Messages',
    profileStatusOpen: 'Open',
    profileStatusFulfilled: 'Fulfilled',
    profileStatusClosed: 'Closed',
    profileMarkFulfilled: 'Mark Fulfilled',
    // Auth
    authTitleLogin: 'Welcome Back',
    authTitleSignup: 'Join MNF',
    authTitleForgot: 'Reset Password',
    authSubtitleLogin: 'Sign in to manage your profile and donor registration.',
    authSubtitleSignup: 'Create a free account to donate blood or track requests.',
    authSubtitleForgot: 'Receive a one-time reset code or link at your email address.',
    authGoogleBtn: 'Continue with Google',
    authOrDivider: 'or with email',
    authNameLabel: 'Full Name',
    authEmailLabel: 'Email Address',
    authPhoneLabel: 'Phone Number',
    authPhoneOrEmailLabel: 'Phone Number or Email',
    authPhoneOrEmailPlaceholder: '017XXXXXXXX or name@example.com',
    authPasswordLabel: 'Password',
    authNewPasswordLabel: 'New Password',
    authOtpCodeLabel: 'Email Reset Code (from your email link)',
    authOtpCodeHint: 'Paste the oobCode from the reset email link to update your password here.',
    authOtpTabEmail: 'Email OTP',
    authOtpTabPhone: 'Phone OTP',
    authSendPhoneOtpBtn: 'Send Phone OTP',
    authPhoneOtpCodeLabel: '6-digit SMS OTP Code',
    authVerifyPhoneOtpBtn: 'Verify OTP & Continue',
    authPhoneOtpSentMsg: 'An SMS OTP code has been sent to your phone number.',
    authPhoneOtpVerifiedMsg: 'Phone verified! You are now signed in. You can update your password or profile.',
    authPhoneOtpFallbackMsg: 'Phone OTP is currently unavailable. Please try resetting with Email instead.',
    authTryEmailBtn: 'Try with Email',
    authPhoneNotFoundErr: 'No account found with that phone number. Try signing in with your Email or create an account.',
    authBloodGroupLabel: 'Blood Group',
    authLoginBtn: 'Sign In',
    authSignupBtn: 'Create Account',
    authSendResetBtn: 'Send Reset Email / Code',
    authConfirmResetBtn: 'Update Password with Code',
    authSwitchToSignup: 'New here? Join / Sign Up',
    authSwitchToLogin: 'Already have an account? Sign In',
    authForgotLink: 'Forgot Password?',
    authBackToLogin: 'Back to Sign In',
    authResetSentMsg:
      'Password reset email sent! Open your inbox to click the link, or paste the one-time code below to set a new password right here.',
    authResetDoneMsg: 'Your password has been updated. You can sign in now.',
    authEmailNotEnabledHint:
      'Email/Password sign-in is not yet enabled in Firebase Console. Please use "Continue with Google" for now.',
    authSignInPromptCardTitle: 'Account & Donor Profile',
    authSignInPromptCardBody:
      'Sign in with Google or email to save your personal profile, upload a photo, and list yourself as a blood donor.',
    // Errors
    errRequired: 'This field is required.',
    errNameLength: 'Enter between 2 and 100 characters.',
    errAgeRange: 'Donor age must be between 18 and 65.',
    errBloodGroup: 'Please select a valid blood group.',
    errPhone: 'Enter a valid phone number (6–30 digits).',
    errAddress: 'Enter a valid address (at least 2 characters).',
    errHospital: 'Enter the hospital name.',
    errBagsRange: 'Enter between 1 and 20 bags.',
    errEmail: 'Enter a valid email address.',
    errPassword: 'Password must be at least 6 characters.',
    errMessage: 'Write at least 5 characters.',
    errGeneric: 'Something went wrong. Please try again.',
    errQuota: 'Daily database quota exceeded. Please try again tomorrow.',
    errVerifyFirst: 'Please verify your email address before saving.',
    errResetCodeInvalid: 'Invalid or expired reset code. Please request a new email.',
    closeLabel: 'Close',
    cancelLabel: 'Cancel',
    footerCopyright: 'MNF - Manobotar Need Foundation',
    footerWebsite: 'Official Website',
    footerAdminEmail: 'Email Admin',
  },
  bn: {
    brandEn: 'MANOBOTAR NEED FOUNDATION',
    brandBn: 'মানবতার নীড় ফাউন্ডেশন',
    brandShort: 'MNF - মানবতার নীড় ফাউন্ডেশন',
    banglaBtn: 'BANGLA',
    englishBtn: 'ENGLISH',
    splashContinue: 'প্রবেশ করুন',
    splashTagline: 'রক্তদানের মাধ্যমে সমগ্র বাংলাদেশে মানবতার সেবায়।',
    navHome: 'হোম',
    navDonate: 'রক্তদান',
    navNeed: 'রক্ত প্রয়োজন',
    navFind: 'রক্ত খুঁজুন',
    navAbout: 'সম্পর্কে ও যোগাযোগ',
    navAccount: 'অ্যাকাউন্ট',
    navWebsite: 'ওয়েবসাইট দেখুন',
    navLogin: 'লগইন',
    navRequestDonor: 'রক্তদাতা হিসেবে যোগ দেওয়ার অনুরোধ',
    navAdminAddDonor: 'রক্তদাতা যুক্ত করুন (শুধু অ্যাডমিন)',
    menuTitle: 'মেনু',
    openMenuLabel: 'মেনু খুলুন',
    brandLocation: 'পূর্ব কাদিরপুর, বেগমগঞ্জ, নোয়াখালী · স্থাপিত - ২০২৫',
    reqDonorTitle: 'রক্তদাতা হিসেবে যোগ দেওয়ার অনুরোধ',
    reqDonorSubtitle: 'আপনার তথ্য MNF অ্যাডমিনের কাছে পাঠান। যাচাই করার পর অ্যাডমিন আপনাকে তালিকায় যুক্ত করবেন।',
    reqDonorPhotoLabel: 'ছবি (ঐচ্ছিক)',
    reqDonorPhotoHint: 'দ্রুত পাঠানোর জন্য ছবি স্বয়ংক্রিয়ভাবে ছোট করা হয়।',
    reqDonorSubmitBtn: 'অনুরোধ পাঠান',
    reqDonorSuccessMsg: 'Your request is sent. Admin will add you soon.',
    adminDonorTitle: 'রক্তদাতা যুক্ত করুন (শুধু অ্যাডমিন)',
    adminDonorSubtitle: 'যাচাইকৃত রক্তদাতাদের সরাসরি Find Blood তালিকায় যুক্ত করুন।',
    adminDonorOnlyTitle: 'শুধুমাত্র অ্যাডমিন প্রবেশাধিকার',
    adminDonorOnlyBody: 'শুধুমাত্র ফাউন্ডেশন অ্যাডমিন (mohammadrasel2057@gmail.com) রক্তদাতা যুক্ত বা মুছতে পারবেন।',
    adminDonorSignInBtn: 'অ্যাডমিন সাইন ইন',
    adminDonorSwitchBtn: 'অ্যাকাউন্ট পরিবর্তন',
    adminDonorSaveBtn: 'সংরক্ষণ ও প্রকাশ করুন',
    adminDonorSavedMsg: 'রক্তদাতা সংরক্ষিত হয়েছে এবং এখন Find Blood তালিকায় দেখা যাচ্ছে!',
    adminDonorPendingTitle: 'অপেক্ষমাণ রক্তদাতা অনুরোধ',
    adminDonorNoPending: 'কোনো অপেক্ষমাণ অনুরোধ নেই।',
    adminDonorFillBtn: 'ফর্মে ভরুন',
    adminDonorMarkAddedBtn: 'যুক্ত হয়েছে',
    adminDonorPublishedTitle: 'প্রকাশিত রক্তদাতারা',
    adminDonorDeleteBtn: 'মুছুন',
    adminDonorLastDateLabel: 'সর্বশেষ রক্তদানের তারিখ (ঐচ্ছিক)',
    adminDonorPhotoLabel: 'রক্তদাতার ছবি (ঐচ্ছিক)',
    homeTitle: 'এক ফোঁটা রক্ত বাঁচাতে পারে একটি প্রাণ',
    homeSubtitle:
      'মানবতার নীড় ফাউন্ডেশনের সাথে স্বেচ্ছাসেবী রক্তদাতাদের খুঁজে নিন অথবা জরুরি রক্তের অনুরোধ পাঠান বাংলাদেশের যেকোনো প্রান্ত থেকে।',
    homeDonateBtn: 'আমি রক্ত দিতে চাই',
    homeDonateHint: 'স্বেচ্ছাসেবী রক্তদাতা হিসেবে নিবন্ধন করুন ও রোগীদের পাশে দাঁড়ান।',
    homeNeedBtn: 'আমার রক্ত প্রয়োজন',
    homeNeedHint: 'জরুরি রক্তের অনুরোধ সরাসরি ফাউন্ডেশনে পাঠান।',
    homeWebsiteBtn: 'অফিশিয়াল ওয়েবসাইট দেখুন',
    homeFindBtn: 'রক্তদাতা খুঁজুন',
    homeAboutBtn: 'সম্পর্কে ও যোগাযোগ',
    homeAccountBtn: 'আমার অ্যাকাউন্ট',
    homeQuickLinksTitle: 'দ্রুত সেবা',
    homeMissionNote: 'বাংলাদেশজুড়ে স্বেচ্ছাসেবী ও অলাভজনক রক্তদান সেবা।',
    homeFacebookBtn: 'ফেসবুক',
    homeWhatsAppBtn: 'হোয়াটসঅ্যাপ',
    homeDirectCallLabel: 'জরুরি ইমেইল',
    // Donate
    donateTitle: 'রক্তদান নিবন্ধন',
    donateSubtitle: 'MNF রক্তদাতা তালিকায় যুক্ত হতে আপনার সঠিক তথ্য প্রদান করুন।',
    donateNameLabel: 'পূর্ণ নাম',
    donateNamePlaceholder: 'যেমন: মো. রাকিবুল হাসান',
    donateAgeLabel: 'বয়স (১৮–৬৫)',
    donateAgePlaceholder: 'যেমন: ২৪',
    donateBloodGroupLabel: 'রক্তের গ্রুপ',
    donatePhoneLabel: 'ফোন নম্বর',
    donatePhonePlaceholder: 'যেমন: 017XXXXXXXX',
    donateAddressLabel: 'বর্তমান ঠিকানা',
    donateAddressPlaceholder: 'এলাকা, উপজেলা, জেলা',
    donateLastDateLabel: 'সর্বশেষ রক্তদানের তারিখ (ঐচ্ছিক)',
    donateSubmitBtn: 'রক্তদাতা হিসেবে নিবন্ধন করুন',
    donateUpdatingBtn: 'সংরক্ষণ হচ্ছে...',
    donateSuccessTitle: 'রক্তদানে এগিয়ে আসার জন্য ধন্যবাদ!',
    donateSuccessBody:
      'আপনার তথ্য সফলভাবে সংরক্ষিত হয়েছে এবং এখন রক্ত সন্ধানকারীরা আপনাকে খুঁজে পাবেন।',
    donateSuccessAction: 'রক্তদাতা তালিকা দেখুন',
    donateAlreadyNote: 'আপনার একটি রক্তদাতা প্রোফাইল রয়েছে। সাবমিট করলে তথ্য হালনাগাদ হবে।',
    donateSignInRequiredTitle: 'রক্তদাতা তালিকায় যুক্ত হতে সাইন ইন করুন',
    donateSignInRequiredBody:
      'সাইন ইন করার সময় আপনার লেখা তথ্য এখানেই সংরক্ষিত থাকবে।',
    donateSignInBtn: 'সাইন ইন / যোগ দিন',
    donateVerifyRequiredTitle: 'প্রথমে আপনার ইমেইল যাচাই করুন',
    donateVerifyRequiredBody:
      'আপনার ইমেইল ইনবক্সে পাঠানো লিংকে ক্লিক করে যাচাই সম্পন্ন করুন, তারপর এখানে ফিরে এসে রিফ্রেশ করুন।',
    donateEligibilityNote: '১৮–৬৫ বছর বয়সী সুস্থ ব্যক্তি সাধারণত প্রতি ৯০ দিনে একবার রক্ত দিতে পারেন।',
    // Need
    needTitle: 'আমার রক্ত প্রয়োজন',
    needSubtitle:
      'রোগীর তথ্য পূরণ করুন। সাবমিট করলে MNF অ্যাডমিনের ইমেইল সহ আপনার ইমেইল অ্যাপ খুলে যাবে।',
    needPatientLabel: 'রোগীর নাম',
    needPatientPlaceholder: 'রোগীর পূর্ণ নাম লিখুন',
    needBloodGroupLabel: 'প্রয়োজনীয় রক্তের গ্রুপ',
    needBagsLabel: 'কত ব্যাগ রক্ত প্রয়োজন',
    needHospitalLabel: 'হাসপাতালের নাম ও ওয়ার্ড',
    needHospitalPlaceholder: 'যেমন: ঢাকা মেডিকেল কলেজ হাসপাতাল',
    needPhoneLabel: 'যোগাযোগের ফোন নম্বর',
    needPhonePlaceholder: 'যেমন: 017XXXXXXXX',
    needEmergencyLabel: 'এটি কি জরুরি?',
    needEmergencyYes: 'হ্যাঁ, জরুরি',
    needEmergencyNo: 'জরুরি নয়',
    needSubmitBtn: 'রক্তের অনুরোধ পাঠান',
    needSuccessTitle: 'রক্তের অনুরোধ সফলভাবে প্রস্তুত হয়েছে',
    needSuccessBody:
      'সব তথ্য সহ mohammadrasel2057@gmail.com ঠিকানায় আপনার ইমেইল অ্যাপ খোলা হয়েছে।',
    needOpenEmailAgainBtn: 'আবার ইমেইল অ্যাপ খুলুন',
    needCopyDetailsBtn: 'তথ্য কপি করুন',
    needCopiedText: 'কপি হয়েছে!',
    needAdminEmailNote: 'ফাউন্ডেশন অ্যাডমিন ইমেইল: mohammadrasel2057@gmail.com',
    needNewRequestBtn: 'নতুন অনুরোধ পাঠান',
    // Find
    findTitle: 'রক্তদাতা খুঁজুন',
    findSubtitle: 'রক্তের গ্রুপ অনুযায়ী খুঁজুন এবং সরাসরি কল করতে ফোন নম্বরে ট্যাপ করুন।',
    findAllGroups: 'সব গ্রুপ',
    findSearchPlaceholder: 'নাম অথবা জেলা/এলাকা লিখে খুঁজুন...',
    findRefreshBtn: 'রিফ্রেশ',
    findLoading: 'রক্তদাতাদের তথ্য লোড হচ্ছে...',
    findCountLabel: 'জন রক্তদাতা পাওয়া গেছে',
    findEmptyTitle: 'এখনও কোনো রক্তদাতা পাওয়া যায়নি',
    findEmptyBody:
      'এই গ্রুপের প্রথম রক্তদাতা হিসেবে নিবন্ধন করুন অথবা সরাসরি MNF টিমে জরুরি অনুরোধ পাঠান।',
    findRegisterCta: 'রক্তদাতা হোন',
    findCallBtn: 'কল করুন',
    findWhatsAppBtn: 'হোয়াটসঅ্যাপ',
    findLastDonation: 'সর্বশেষ রক্তদান',
    findEligible: 'রক্তদানের উপযুক্ত',
    findWaitDays: 'পরবর্তী উপযুক্ত সময়',
    findError: 'রক্তদাতা তালিকা লোড করা যাচ্ছে না। আবার চেষ্টা করুন।',
    // About & Contact
    aboutTitle: 'সম্পর্কে ও যোগাযোগ',
    aboutSubtitle: 'বাংলাদেশের রোগী ও পরিবারের পাশে সবসময়।',
    aboutBody1:
      'মানবতার নীড় ফাউন্ডেশন একটি স্বেচ্ছাসেবী মানবিক উদ্যোগ, যা বাংলাদেশে জরুরি মুহূর্তে রোগী ও রক্তদাতাদের মধ্যে দ্রুত সংযোগ স্থাপন করে।',
    aboutBody2:
      'আমাদের স্বেচ্ছাসেবীরা রক্তদান কর্মসূচি আয়োজন, জরুরি রক্তের ব্যবস্থা করা এবং নিয়মিত ও নিরাপদ রক্তদানে উৎসাহিত করেন।',
    aboutValuesTitle: 'আমরা যেভাবে সাহায্য করি',
    aboutVal1Title: 'সরাসরি রক্তদাতা সংযোগ',
    aboutVal1Desc: 'রক্তের গ্রুপ অনুযায়ী খুঁজে ফোন থেকেই সরাসরি কল করুন।',
    aboutVal2Title: 'জরুরি সমন্বয়',
    aboutVal2Desc: 'জরুরি অনুরোধ সরাসরি ইমেইলে আমাদের টিমে পাঠান।',
    aboutVal3Title: 'সবার জন্য সহজ',
    aboutVal3Desc: 'বাংলা ও ইংরেজি দুই ভাষাতেই সহজ ও দ্রুত ব্যবহারযোগ্য।',
    contactTitle: 'যোগাযোগ করুন',
    contactSubtitle: 'যেকোনো প্রশ্ন, স্বেচ্ছাসেবী হতে আগ্রহ বা সাহায্যের জন্য আমাদের লিখুন।',
    contactNameLabel: 'আপনার নাম',
    contactNamePlaceholder: 'আপনার পূর্ণ নাম লিখুন',
    contactInfoLabel: 'ইমেইল অথবা ফোন নম্বর',
    contactInfoPlaceholder: 'কিভাবে যোগাযোগ করব?',
    contactSubjectLabel: 'বিষয়',
    contactSubjectPlaceholder: 'যেমন: স্বেচ্ছাসেবী হতে চাই',
    contactMessageLabel: 'বার্তা',
    contactMessagePlaceholder: 'আপনার বার্তা এখানে লিখুন...',
    contactSubmitBtn: 'বার্তা পাঠান',
    contactSuccessTitle: 'বার্তা সফলভাবে প্রস্তুত ও প্রেরিত',
    contactSuccessBody: 'মানবতার নীড় ফাউন্ডেশনের সাথে যোগাযোগ করার জন্য ধন্যবাদ।',
    contactEmailDirectBtn: 'ইমেইল অ্যাপে পাঠান',
    contactWebsiteBtn: 'অফিশিয়াল ওয়েবসাইট খুলুন',
    contactConnectTitle: 'MNF এর সাথে যুক্ত থাকুন',
    // Profile
    profileTitle: 'আমার অ্যাকাউন্ট',
    profileSubtitle: 'আপনার যোগাযোগ ও রক্তদানের তথ্য হালনাগাদ রাখুন।',
    profileUploadPhoto: 'ছবি আপলোড করুন',
    profilePhotoHint: 'দ্রুত লোড হওয়ার জন্য এই ডিভাইসে সংরক্ষিত থাকে।',
    profileRemovePhoto: 'মুছুন',
    profileFirstName: 'নামের প্রথম অংশ',
    profileLastName: 'নামের শেষ অংশ',
    profileAge: 'বয়স',
    profileBloodGroup: 'রক্তের গ্রুপ',
    profileSelectBloodGroup: 'গ্রুপ নির্বাচন করুন',
    profileLastDonation: 'সর্বশেষ রক্তদানের তারিখ',
    profileCurrentAddress: 'বর্তমান ঠিকানা',
    profilePermanentAddress: 'স্থায়ী ঠিকানা',
    profileEmail: 'ইমেইল ঠিকানা',
    profilePhone: 'ফোন নম্বর',
    profileListDonorToggle: 'আমাকে রক্তদাতা তালিকায় দেখান',
    profileListDonorHint: 'এর জন্য নাম, বয়স (১৮–৬৫), রক্তের গ্রুপ, ফোন ও বর্তমান ঠিকানা প্রয়োজন।',
    profileSaveBtn: 'প্রোফাইল সংরক্ষণ করুন',
    profileSavingBtn: 'সংরক্ষণ হচ্ছে...',
    profileSavedSuccess: 'প্রোফাইল সফলভাবে সংরক্ষিত হয়েছে।',
    profileSignOutBtn: 'সাইন আউট',
    profileVerifyBannerTitle: 'আপনার ইমেইল যাচাই করুন',
    profileVerifyBannerBody: 'প্রোফাইল সংরক্ষণ ও রক্তদাতা হতে ইমেইল যাচাই করুন।',
    profileResendVerifyBtn: 'ভেরিফিকেশন লিংক পাঠান',
    profileRefreshVerifyBtn: 'যাচাই করেছি, রিফ্রেশ করুন',
    profileVerifySent: 'ভেরিফিকেশন ইমেইল পাঠানো হয়েছে। ইনবক্স বা স্প্যাম ফোল্ডার দেখুন।',
    profileMyRequestsTitle: 'আমার রক্তের অনুরোধসমূহ',
    profileNoRequests: 'আপনি এখনও কোনো রক্তের অনুরোধ পাঠাননি।',
    profileAdminInboxTitle: 'অ্যাডমিন ইনবক্স',
    profileAdminTabRequests: 'রক্তের অনুরোধ',
    profileAdminTabMessages: 'বার্তাসমূহ',
    profileStatusOpen: 'চলমান',
    profileStatusFulfilled: 'সম্পন্ন',
    profileStatusClosed: 'বন্ধ',
    profileMarkFulfilled: 'সম্পন্ন চিহ্নিত করুন',
    // Auth
    authTitleLogin: 'স্বাগতম',
    authTitleSignup: 'MNF এ যোগ দিন',
    authTitleForgot: 'পাসওয়ার্ড রিসেট',
    authSubtitleLogin: 'প্রোফাইল ও রক্তদাতা তথ্য পরিচালনা করতে সাইন ইন করুন।',
    authSubtitleSignup: 'রক্তদান বা অনুরোধ ট্র্যাক করতে বিনামূল্যে অ্যাকাউন্ট খুলুন।',
    authSubtitleForgot: 'আপনার ইমেইলে ওয়ান-টাইম রিসেট কোড বা লিংক পাঠানো হবে।',
    authGoogleBtn: 'Google দিয়ে চালিয়ে যান',
    authOrDivider: 'অথবা ইমেইল দিয়ে',
    authNameLabel: 'পূর্ণ নাম',
    authEmailLabel: 'ইমেইল ঠিকানা',
    authPhoneLabel: 'ফোন নম্বর',
    authPhoneOrEmailLabel: 'ফোন নম্বর অথবা ইমেইল',
    authPhoneOrEmailPlaceholder: '017XXXXXXXX অথবা name@example.com',
    authPasswordLabel: 'পাসওয়ার্ড',
    authNewPasswordLabel: 'নতুন পাসওয়ার্ড',
    authOtpCodeLabel: 'ইমেইল রিসেট কোড (লিংকের oobCode)',
    authOtpCodeHint: 'রিসেট ইমেইলের লিংক থেকে কোডটি এখানে পেস্ট করে নতুন পাসওয়ার্ড সেট করুন।',
    authOtpTabEmail: 'ইমেইল OTP',
    authOtpTabPhone: 'ফোন OTP',
    authSendPhoneOtpBtn: 'ফোনে OTP পাঠান',
    authPhoneOtpCodeLabel: '৬ সংখ্যার SMS OTP কোড',
    authVerifyPhoneOtpBtn: 'OTP যাচাই করুন',
    authPhoneOtpSentMsg: 'আপনার ফোন নম্বরে একটি SMS OTP কোড পাঠানো হয়েছে।',
    authPhoneOtpVerifiedMsg: 'ফোন নম্বর যাচাই হয়েছে! আপনি এখন সাইন ইন আছেন।',
    authPhoneOtpFallbackMsg: 'এই মুহূর্তে ফোন OTP পাঠানো যাচ্ছে না। অনুগ্রহ করে ইমেইল দিয়ে চেষ্টা করুন।',
    authTryEmailBtn: 'ইমেইল দিয়ে চেষ্টা করুন',
    authPhoneNotFoundErr: 'এই ফোন নম্বরে কোনো অ্যাকাউন্ট পাওয়া যায়নি। ইমেইল দিয়ে চেষ্টা করুন বা নতুন অ্যাকাউন্ট খুলুন।',
    authBloodGroupLabel: 'রক্তের গ্রুপ',
    authLoginBtn: 'সাইন ইন',
    authSignupBtn: 'অ্যাকাউন্ট তৈরি করুন',
    authSendResetBtn: 'রিসেট ইমেইল / কোড পাঠান',
    authConfirmResetBtn: 'কোড দিয়ে পাসওয়ার্ড বদলান',
    authSwitchToSignup: 'নতুন? এখানে যোগ দিন / সাইন আপ',
    authSwitchToLogin: 'অ্যাকাউন্ট আছে? সাইন ইন করুন',
    authForgotLink: 'পাসওয়ার্ড ভুলে গেছেন?',
    authBackToLogin: 'সাইন ইন-এ ফিরে যান',
    authResetSentMsg:
      'পাসওয়ার্ড রিসেট ইমেইল পাঠানো হয়েছে! ইনবক্সের লিংকে ক্লিক করুন অথবা নিচে রিসেট কোড পেস্ট করে পাসওয়ার্ড পরিবর্তন করুন।',
    authResetDoneMsg: 'আপনার পাসওয়ার্ড সফলভাবে পরিবর্তিত হয়েছে। এখন সাইন ইন করুন।',
    authEmailNotEnabledHint:
      'Firebase Console-এ Email/Password লগইন এখনও চালু করা হয়নি। আপাতত "Google দিয়ে চালিয়ে যান" ব্যবহার করুন।',
    authSignInPromptCardTitle: 'অ্যাকাউন্ট ও রক্তদাতা প্রোফাইল',
    authSignInPromptCardBody:
      'আপনার প্রোফাইল সংরক্ষণ, ছবি আপলোড এবং রক্তদাতা হিসেবে তালিকাভুক্ত হতে সাইন ইন করুন।',
    // Errors
    errRequired: 'এই ঘরটি পূরণ করা আবশ্যক।',
    errNameLength: '২ থেকে ১০০ অক্ষরের মধ্যে নাম লিখুন।',
    errAgeRange: 'বয়স ১৮ থেকে ৬৫ বছরের মধ্যে হতে হবে।',
    errBloodGroup: 'একটি সঠিক রক্তের গ্রুপ নির্বাচন করুন।',
    errPhone: 'একটি সঠিক ফোন নম্বর লিখুন।',
    errAddress: 'একটি সঠিক ঠিকানা লিখুন।',
    errHospital: 'হাসপাতালের নাম লিখুন।',
    errBagsRange: '১ থেকে ২০ ব্যাগের মধ্যে লিখুন।',
    errEmail: 'সঠিক ইমেইল ঠিকানা লিখুন।',
    errPassword: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
    errMessage: 'কমপক্ষে ৫ অক্ষরের বার্তা লিখুন।',
    errGeneric: 'কিছু সমস্যা হয়েছে। আবার চেষ্টা করুন।',
    errQuota: 'দৈনিক ডেটাবেস লিমিট পূর্ণ হয়েছে। আগামীকাল আবার চেষ্টা করুন।',
    errVerifyFirst: 'সংরক্ষণের আগে অনুগ্রহ করে ইমেইল যাচাই করুন।',
    errResetCodeInvalid: 'রিসেট কোডটি ভুল বা মেয়াদোত্তীর্ণ। নতুন ইমেইল অনুরোধ করুন।',
    closeLabel: 'বন্ধ করুন',
    cancelLabel: 'বাতিল',
    footerCopyright: 'MNF - মানবতার নীড় ফাউন্ডেশন',
    footerWebsite: 'অফিশিয়াল ওয়েবসাইট',
    footerAdminEmail: 'অ্যাডমিন ইমেইল',
  },
};
