export const APP_WEBSITE_URL = 'https://sites.google.com/view/mnfbd25/home';
export const SITE_URLS = {
  home: 'https://sites.google.com/view/mnfbd25/home',
  about: 'https://sites.google.com/view/mnfbd25/about-us',
  policy: 'https://sites.google.com/view/mnfbd25/our-policy',
  privacy: 'https://sites.google.com/view/mnfbd25/privacy-policy',
  terms: 'https://sites.google.com/view/mnfbd25/terms-conditions',
  contact: 'https://sites.google.com/view/mnfbd25/contact',
  memberForm: 'https://sites.google.com/view/mnfbd25/member-form',
} as const;

export const ADMIN_EMAIL = 'mohammadrasel2057@gmail.com';
export const LOGO_PATH = '/assets/aistudio/logo.jpg_85ed293e.jpg';
export const BANNER_PATH = '/src/assets/images/home_community_banner_1797670560416.jpg';
export const FACEBOOK_URL = 'https://www.facebook.com/search/top?q=Manobotar%20Need%20Foundation';
export const WHATSAPP_SHARE_URL =
  'https://wa.me/?text=MNF%20-%20Manobotar%20Need%20Foundation%20%7C%20https%3A%2F%2Fsites.google.com%2Fview%2Fmnfbd25%2Fhome';

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export type Language = 'en' | 'bn';

export type PageId =
  | 'home'
  | 'donate'
  | 'donate-money'
  | 'member'
  | 'help'
  | 'emergency'
  | 'need'
  | 'find'
  | 'about'
  | 'profile'
  | 'request-donor'
  | 'admin-add-donor';
