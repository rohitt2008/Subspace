import dotenv from 'dotenv';
import path from 'path';
import { PipelineConfig } from './types';

// Load .env file
dotenv.config();

export function getPipelineConfig(args: {
  domain?: string;
  mock?: boolean;
  output?: string;
}): PipelineConfig {
  const isMockOverride = args.mock || false;
  
  // If any API key is missing, we can run those specific stages in mock mode,
  // or default to global mock if requested or if no keys are provided at all.
  const oceanKey = process.env.OCEAN_API_KEY;
  const prospeoKey = process.env.PROSPEO_API_KEY;
  const eazyreachKey = process.env.EAZYREACH_API_KEY;
  const brevoKey = process.env.BREVO_API_KEY;

  // Decide if we should default to mock mode
  // If no keys are specified, or if `--mock` is explicitly passed, run in mock mode.
  const hasKeys = !!(oceanKey || prospeoKey || eazyreachKey || brevoKey);
  const isMock = isMockOverride || !hasKeys;

  return {
    seedDomain: args.domain || '',
    isMock,
    outputPath: args.output || 'results.json',
    oceanKey,
    prospeoKey,
    eazyreachKey,
    brevoKey,
    senderEmail: process.env.SENDER_EMAIL || 'outreach@yourdomain.com',
    senderName: process.env.SENDER_NAME || 'Sales Outreach Team',
  };
}
