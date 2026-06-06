import axios from 'axios';
import { Company, DecisionMaker, StageConfig } from '../types';
import { logger } from '../utils/logger';
import { MOCK_DECISION_MAKERS, getFallbackDecisionMakers } from '../services/mockDatabase';

export async function runProspeoStage(
  companies: Company[],
  config: StageConfig
): Promise<DecisionMaker[]> {
  logger.stageStart(2, 'Prospeo', 'Find Decision-Makers and LinkedIn URLs');
  logger.step('Input', `Processing ${companies.length} company domains...`);

  const allDecisionMakers: DecisionMaker[] = [];

  for (const company of companies) {
    const domain = company.domain.toLowerCase().trim();
    logger.step('Searching', `Finding C-suite / VP profiles for ${company.name} (${domain})...`);

    if (config.isMock) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const results = MOCK_DECISION_MAKERS[domain] || getFallbackDecisionMakers(domain);
      
      results.forEach((dm) => {
        logger.step('Found', `${dm.name} - ${dm.title} | ${dm.linkedinUrl}`);
        allDecisionMakers.push(dm);
      });
      continue;
    }

    // Live Mode
    try {
      const response = await axios.post(
        'https://api.prospeo.io/search-person',
        {
          page: 1,
          filters: {
            company_domain: {
              include: [domain]
            },
            person_seniority: {
              include: ['C-suite', 'VP-level', 'Director']
            }
          }
        },
        {
          headers: {
            'X-KEY': config.apiKey,
            'Content-Type': 'application/json'
          },
          timeout: 8000
        }
      );

      // Extract results from Prospeo response
      const results = response.data?.results || [];
      const companyDecisionMakers: DecisionMaker[] = results.map((item: any) => {
        const firstName = item.first_name || '';
        const lastName = item.last_name || '';
        const name = `${firstName} ${lastName}`.trim() || 'Unknown Contact';
        
        return {
          name,
          title: item.title || 'Executive',
          companyName: company.name,
          companyDomain: domain,
          linkedinUrl: item.linkedin || `https://www.linkedin.com/company/${domain}`
        };
      });

      if (companyDecisionMakers.length === 0) {
        logger.warn(`No decision-makers found in API for domain ${domain}.`);
      } else {
        companyDecisionMakers.forEach((dm) => {
          logger.step('Found', `${dm.name} - ${dm.title} | ${dm.linkedinUrl}`);
          allDecisionMakers.push(dm);
        });
      }

      // Small rate limit delay
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error: any) {
      logger.error(`Prospeo API request failed for domain ${domain}`, error);
      logger.warn('Falling back to simulation mode for this company...');
      
      const fallbackResults = MOCK_DECISION_MAKERS[domain] || getFallbackDecisionMakers(domain);
      fallbackResults.forEach((dm) => {
        logger.step('Found (Fallback)', `${dm.name} - ${dm.title} | ${dm.linkedinUrl}`);
        allDecisionMakers.push(dm);
      });
    }
  }

  logger.stageSuccess(2, 'Prospeo', `Found ${allDecisionMakers.length} total decision-makers`);
  return allDecisionMakers;
}
