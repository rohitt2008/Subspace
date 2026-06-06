import fs from 'fs';
import path from 'path';
import pc from 'picocolors';
import { getPipelineConfig } from './config';
import { logger } from './utils/logger';
import { displayContactsTable, promptConfirm } from './utils/prompt';
import { runOceanioStage } from './stages/ocean';
import { runProspeoStage } from './stages/prospeo';
import { runEazyreachStage } from './stages/eazyreach';
import { runBrevoStage } from './stages/brevo';
import { Contact, OutreachStatus } from './types';

// Simple helper to parse CLI arguments
function parseArgs() {
  const args: { domain?: string; mock?: boolean; output?: string; help?: boolean } = {};
  const argv = process.argv.slice(2);

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-d' || arg === '--domain') {
      args.domain = argv[++i];
    } else if (arg === '-m' || arg === '--mock') {
      args.mock = true;
    } else if (arg === '-o' || arg === '--output') {
      args.output = argv[++i];
    } else if (arg === '-h' || arg === '--help') {
      args.help = true;
    }
  }
  return args;
}

function printHelp() {
  console.log(`
${pc.bold(pc.magenta('🚀 AUTOMATED OUTREACH PIPELINE CLI'))}
Find lookalikes, extract contacts, resolve emails, and fire personalized campaigns.

${pc.bold('USAGE:')}
  npm start -- [options]
  npx tsx src/index.ts [options]

${pc.bold('OPTIONS:')}
  -d, --domain <domain>    ${pc.dim('Seed company domain to search lookalikes for (e.g. google.com)')}
  -m, --mock               ${pc.dim('Force mock / simulation mode (no API charges)')}
  -o, --output <file>      ${pc.dim('Path to write campaign JSON results (default: results.json)')}
  -h, --help               ${pc.dim('Show help menu')}

${pc.bold('EXAMPLES:')}
  npm start -- --domain stripe.com --mock
  npm start -- --domain google.com -o out.json
`);
}

async function main() {
  const args = parseArgs();

  if (args.help || (!args.domain && process.argv.length <= 2)) {
    printHelp();
    process.exit(0);
  }

  if (!args.domain) {
    logger.error('Missing required parameter: --domain <domain>');
    console.log(pc.yellow('Run with --help or -h to see all available options.'));
    process.exit(1);
  }

  // Retrieve pipeline configuration
  const config = getPipelineConfig(args);

  console.log(pc.bold(pc.cyan(`\n⚡ INITIALIZING OUTREACH PIPELINE ENGINE ⚡`)));
  logger.divider();
  logger.info(`Seed Domain:      ${pc.bold(pc.white(config.seedDomain))}`);
  logger.info(`Execution Mode:   ${config.isMock ? pc.yellow('SIMULATION / MOCK') : pc.green('LIVE API')}`);
  logger.info(`Output File:      ${pc.white(config.outputPath)}`);
  logger.divider();

  try {
    // Stage 1: Ocean.io Lookalikes
    const lookalikeCompanies = await runOceanioStage(
      config.seedDomain,
      { apiKey: config.oceanKey, isMock: config.isMock }
    );

    if (lookalikeCompanies.length === 0) {
      logger.warn('No lookalike companies found. Aborting pipeline.');
      process.exit(0);
    }

    // Stage 2: Prospeo Decision Makers
    const decisionMakers = await runProspeoStage(
      lookalikeCompanies,
      { apiKey: config.prospeoKey, isMock: config.isMock }
    );

    if (decisionMakers.length === 0) {
      logger.warn('No decision-makers retrieved. Aborting pipeline.');
      process.exit(0);
    }

    // Stage 3: Eazyreach Email Resolver
    const contacts = await runEazyreachStage(
      decisionMakers,
      { apiKey: config.eazyreachKey, isMock: config.isMock }
    );

    const validContacts = contacts.filter((c) => c.email);

    if (validContacts.length === 0) {
      logger.error('Zero verified email addresses could be resolved. Aborting outreach stage.');
      // Save empty contacts results
      fs.writeFileSync(config.outputPath, JSON.stringify(contacts, null, 2));
      process.exit(0);
    }

    // Display preview of sourced leads
    displayContactsTable(contacts);

    // Safety Checkpoint
    const shouldSend = await promptConfirm(
      pc.bold(pc.yellow('Ready to dispatch outreach email campaign to these contacts?'))
    );

    let finalResults: OutreachStatus[] = [];

    if (shouldSend) {
      logger.info('User confirmed. Launching outreach email campaign...');
      // Stage 4: Brevo Email Sender
      finalResults = await runBrevoStage(
        contacts,
        { apiKey: config.brevoKey, isMock: config.isMock },
        { senderEmail: config.senderEmail, senderName: config.senderName }
      );
    } else {
      logger.warn('Outreach stage skipped by user request.');
      finalResults = contacts.map((c) => ({
        ...c,
        emailSent: false,
        error: 'Cancelled by user at safety checkpoint'
      }));
    }

    // Save outputs
    const fullOutputPath = path.resolve(process.cwd(), config.outputPath);
    fs.writeFileSync(fullOutputPath, JSON.stringify(finalResults, null, 2));
    
    // Output final summary report
    console.log('\n' + pc.bold(pc.green(`==================================================`)));
    console.log(pc.bold(pc.green(`🎉 PIPELINE RUN COMPLETE`)));
    console.log(pc.bold(pc.green(`==================================================`)));
    logger.info(`Companies Evaluated:      ${lookalikeCompanies.length}`);
    logger.info(`Decision-Makers Found:    ${decisionMakers.length}`);
    logger.info(`Verified Emails Resolved: ${validContacts.length}`);
    logger.info(`Emails Successfully Sent: ${finalResults.filter(r => r.emailSent).length}`);
    logger.info(`Campaign Results Logged:  ${fullOutputPath}`);
    console.log(pc.bold(pc.green(`==================================================\n`)));

  } catch (error: any) {
    logger.error('An unexpected pipeline execution error occurred', error);
    process.exit(1);
  }
}

main();
