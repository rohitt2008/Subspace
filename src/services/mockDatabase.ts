import { Company, DecisionMaker } from '../types';

export const MOCK_LOOKALIKES: Record<string, Company[]> = {
  'google.com': [
    { name: 'Microsoft', domain: 'microsoft.com' },
    { name: 'Meta Platforms', domain: 'meta.com' },
    { name: 'Apple', domain: 'apple.com' },
    { name: 'Netflix', domain: 'netflix.com' },
    { name: 'Amazon', domain: 'amazon.com' }
  ],
  'stripe.com': [
    { name: 'PayPal', domain: 'paypal.com' },
    { name: 'Adyen', domain: 'adyen.com' },
    { name: 'Square', domain: 'square.com' },
    { name: 'Checkout.com', domain: 'checkout.com' },
    { name: 'Shopify', domain: 'shopify.com' }
  ]
};

export const MOCK_DECISION_MAKERS: Record<string, DecisionMaker[]> = {
  'microsoft.com': [
    { name: 'Satya Nadella', title: 'Chief Executive Officer', companyName: 'Microsoft', companyDomain: 'microsoft.com', linkedinUrl: 'https://www.linkedin.com/in/satyanadella' },
    { name: 'Judson Althoff', title: 'Chief Commercial Officer', companyName: 'Microsoft', companyDomain: 'microsoft.com', linkedinUrl: 'https://www.linkedin.com/in/judsonalthoff' }
  ],
  'meta.com': [
    { name: 'Mark Zuckerberg', title: 'Founder & CEO', companyName: 'Meta Platforms', companyDomain: 'meta.com', linkedinUrl: 'https://www.linkedin.com/in/markzuckerberg' },
    { name: 'Sheryl Sandberg', title: 'Former COO & Advisor', companyName: 'Meta Platforms', companyDomain: 'meta.com', linkedinUrl: 'https://www.linkedin.com/in/sherylsandberg' }
  ],
  'apple.com': [
    { name: 'Tim Cook', title: 'Chief Executive Officer', companyName: 'Apple', companyDomain: 'apple.com', linkedinUrl: 'https://www.linkedin.com/in/timcook' },
    { name: 'Greg Joswiak', title: 'SVP Worldwide Marketing', companyName: 'Apple', companyDomain: 'apple.com', linkedinUrl: 'https://www.linkedin.com/in/gregjoswiak' }
  ],
  'netflix.com': [
    { name: 'Ted Sarandos', title: 'Co-CEO', companyName: 'Netflix', companyDomain: 'netflix.com', linkedinUrl: 'https://www.linkedin.com/in/tedsarandos' },
    { name: 'Greg Peters', title: 'Co-CEO', companyName: 'Netflix', companyDomain: 'netflix.com', linkedinUrl: 'https://www.linkedin.com/in/gregpeters' }
  ],
  'amazon.com': [
    { name: 'Andy Jassy', title: 'President & CEO', companyName: 'Amazon', companyDomain: 'amazon.com', linkedinUrl: 'https://www.linkedin.com/in/andyjassy' },
    { name: 'Doug Herrington', title: 'CEO Worldwide Amazon Stores', companyName: 'Amazon', companyDomain: 'amazon.com', linkedinUrl: 'https://www.linkedin.com/in/dougherrington' }
  ],
  'paypal.com': [
    { name: 'Alex Chriss', title: 'President & CEO', companyName: 'PayPal', companyDomain: 'paypal.com', linkedinUrl: 'https://www.linkedin.com/in/alexchriss' },
    { name: 'Dan Schulman', title: 'Board Member & Former CEO', companyName: 'PayPal', companyDomain: 'paypal.com', linkedinUrl: 'https://www.linkedin.com/in/danschulman' }
  ],
  'adyen.com': [
    { name: 'Pieter van der Does', title: 'Co-Founder & CEO', companyName: 'Adyen', companyDomain: 'adyen.com', linkedinUrl: 'https://www.linkedin.com/in/pietervanderdoes' }
  ],
  'square.com': [
    { name: 'Jack Dorsey', title: 'Block Head & Chairperson', companyName: 'Block (Square)', companyDomain: 'square.com', linkedinUrl: 'https://www.linkedin.com/in/jackdorsey' }
  ],
  'checkout.com': [
    { name: 'Guillaume Pousaz', title: 'Founder & CEO', companyName: 'Checkout.com', companyDomain: 'checkout.com', linkedinUrl: 'https://www.linkedin.com/in/guillaume-pousaz' }
  ],
  'shopify.com': [
    { name: 'Tobias Lütke', title: 'Founder & CEO', companyName: 'Shopify', companyDomain: 'shopify.com', linkedinUrl: 'https://www.linkedin.com/in/tobiaslutke' },
    { name: 'Harley Finkelstein', title: 'President', companyName: 'Shopify', companyDomain: 'shopify.com', linkedinUrl: 'https://www.linkedin.com/in/harleyfinkelstein' }
  ]
};

// Standard fallbacks for other domains
export function getFallbackLookalikes(seedDomain: string): Company[] {
  const cleanSeed = seedDomain.replace('www.', '').split('.')[0];
  const capitalized = cleanSeed.charAt(0).toUpperCase() + cleanSeed.slice(1);
  
  return [
    { name: `${capitalized} competitor A`, domain: `${cleanSeed}-rival.com` },
    { name: `${capitalized} competitor B`, domain: `${cleanSeed}-alt.io` },
    { name: `${capitalized} competitor C`, domain: `get${cleanSeed}.net` },
    { name: 'SaaS Solutions', domain: 'saassolutions.co' },
    { name: 'Apex Growth', domain: 'apexgrowth.org' }
  ];
}

export function getFallbackDecisionMakers(domain: string): DecisionMaker[] {
  const cleanDomain = domain.replace('www.', '').split('.')[0];
  const companyName = cleanDomain.charAt(0).toUpperCase() + cleanDomain.slice(1);
  
  return [
    { 
      name: `John Doe (${companyName})`, 
      title: 'Founder & CEO', 
      companyName, 
      companyDomain: domain, 
      linkedinUrl: `https://www.linkedin.com/in/johndoe-${cleanDomain}` 
    },
    { 
      name: `Sarah Smith (${companyName})`, 
      title: 'VP of Sales & Marketing', 
      companyName, 
      companyDomain: domain, 
      linkedinUrl: `https://www.linkedin.com/in/sarahsmith-${cleanDomain}` 
    }
  ];
}
