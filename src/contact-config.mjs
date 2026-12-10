export const enquiryCategories = [
  'AI Solutions & Automation',
  'Website Development',
  'Mobile Application Development',
  'SaaS & Software Development',
  'Cybersecurity Services',
  'UI/UX & 3D Design',
  'Business Collaboration & Partnership',
  'General Enquiry',
  'Other'
];
export const legacyEnquiryTypes = {
  'Project enquiry': 'General Enquiry',
  'Business partnership': 'Business Collaboration & Partnership',
  Collaboration: 'Business Collaboration & Partnership',
  'General contact': 'General Enquiry'
};
export const contactAction = 'nexa_contact';
export const contactFields = { name: [2, 100], email: [3, 254], organization: [0, 120], subject: [3, 120], message: [20, 3000] };

export function contactConfig(env) {
  const hosts = (env.CONTACT_ALLOWED_HOSTNAMES ?? '').split(',').map(host => host.trim().toLowerCase()).filter(Boolean);
  const siteKey = env.TURNSTILE_SITE_KEY?.trim();
  const secret = env.TURNSTILE_SECRET_KEY?.trim();
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.CONTACT_FROM_EMAIL?.trim();
  if (siteKey && secret && apiKey && from && hosts.length) return { siteKey, secret, apiKey, from, hosts };
  return null;
}

export function publicContactConfig(env) {
  const config = contactConfig(env);
  return config ? { siteKey: config.siteKey } : null;
}
