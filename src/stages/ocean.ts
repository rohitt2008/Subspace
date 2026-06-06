import axios from 'axios';
import { Company, StageConfig } from '../types';
import { logger } from '../utils/logger';
import { MOCK_LOOKALIKES, getFallbackLookalikes } from '../services/mockDatabase';

export async function runOceanioStage(
  seedDomain: string,
  config: StageConfig
): Promise<Company[]> {
  logger.stageStart(1, 'Ocean.io', 'Find Lookalike Companies from Seed Domain');
  logger.step('Input', `Seed domain: ${seedDomain}`);

  if (config.isMock) {
    logger.mock('Connecting to Ocean.io Lookalike Engine...');
    // Simulate networking latency
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const domainKey = seedDomain.toLowerCase().trim();
    const results = MOCK_LOOKALIKES[domainKey] || getFallbackLookalikes(domainKey);

    logger.mock(`Retrieved ${results.length} lookalike companies.`);
    results.forEach((c) => {
      logger.step('Found', `${c.name} (${c.domain})`);
    });

    logger.stageSuccess(1, 'Ocean.io', `Found ${results.length} companies`);
    return results;
  }

  // Live Mode
  try {
    logger.step('API Request', 'Sending POST request to Ocean.io v3 search API...');
    const response = await axios.post(
      'https://api.ocean.io/v3/search/companies',
      {
        size: 5,
        fields: ['domain', 'name'],
        companiesFilters: {
          lookalikeDomains: [seedDomain]
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000 // 10s timeout
      }
    );

    const hits = response.data?.hits || response.data?.results || [];
    const companies: Company[] = hits.map((hit: any) => ({
      name: hit.name || hit.domain || 'Unknown Company',
      domain: hit.domain || ''
    })).filter((c: Company) => c.domain);

    logger.step('API Success', `Received ${companies.length} lookalike companies from API.`);
    companies.forEach((c) => {
      logger.step('Found', `${c.name} (${c.domain})`);
    });

    logger.stageSuccess(1, 'Ocean.io', `Found ${companies.length} companies`);
    return companies;
  } catch (error: any) {
    logger.error('Ocean.io API request failed', error);
    logger.warn('Falling back to simulation mode for this stage to preserve run execution...');
    
    // Fallback during execution so pipeline does not crash
    const domainKey = seedDomain.toLowerCase().trim();
    const fallbackResults = MOCK_LOOKALIKES[domainKey] || getFallbackLookalikes(domainKey);
    logger.stageSuccess(1, 'Ocean.io (Fallback)', `Found ${fallbackResults.length} companies via simulation`);
    return fallbackResults;
  }
}
