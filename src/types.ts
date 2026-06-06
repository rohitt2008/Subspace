export interface Company {
  name: string;
  domain: string;
}

export interface DecisionMaker {
  name: string;
  title: string;
  companyName: string;
  companyDomain: string;
  linkedinUrl: string;
}

export interface Contact extends DecisionMaker {
  email?: string;
  emailStatus?: 'verified' | 'unverified' | 'failed';
}

export interface OutreachStatus extends Contact {
  emailSent: boolean;
  emailSentAt?: string;
  error?: string;
}

export interface StageConfig {
  apiKey?: string;
  isMock: boolean;
}

export interface PipelineConfig {
  seedDomain: string;
  isMock: boolean;
  outputPath: string;
  oceanKey?: string;
  prospeoKey?: string;
  eazyreachKey?: string;
  brevoKey?: string;
  senderEmail: string;
  senderName: string;
}
