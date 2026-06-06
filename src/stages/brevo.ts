import axios from 'axios';
import { Contact, OutreachStatus, StageConfig } from '../types';
import { logger } from '../utils/logger';

interface BrevoSenderConfig {
  senderEmail: string;
  senderName: string;
}

export async function runBrevoStage(
  contacts: Contact[],
  config: StageConfig,
  sender: BrevoSenderConfig
): Promise<OutreachStatus[]> {
  logger.stageStart(4, 'Brevo', 'Send Personalized Outreach Emails');
  logger.step('Input', `Preparing campaign for ${contacts.length} recipients...`);

  const results: OutreachStatus[] = [];

  for (const contact of contacts) {
    if (!contact.email) {
      logger.warn(`Skipping ${contact.name} - no email address resolved.`);
      results.push({
        ...contact,
        emailSent: false,
        error: 'No email address resolved'
      });
      continue;
    }

    // Generate personalized content
    const subject = `Outbound automation ideas for ${contact.companyName}`;
    const textContent = `Hi ${contact.name.split(' ')[0] || contact.name},\n\n` +
      `I noticed your profile as the ${contact.title} at ${contact.companyName} and wanted to reach out.\n\n` +
      `We've built a fully automated pipeline integrating Ocean.io, Prospeo, and Eazyreach that helps teams automate their B2B prospecting. I thought this could be a great fit for how ${contact.companyName} source leads.\n\n` +
      `Would you be open to a quick 5-minute sync next Tuesday at 10 AM to discuss?\n\n` +
      `Best regards,\n` +
      `${sender.senderName}\n`;

    const htmlContent = `<p>Hi ${contact.name.split(' ')[0] || contact.name},</p>` +
      `<p>I noticed your profile as the <strong>${contact.title}</strong> at <strong>${contact.companyName}</strong> and wanted to reach out.</p>` +
      `<p>We've built a fully automated pipeline integrating Ocean.io, Prospeo, and Eazyreach that helps teams automate their B2B prospecting. I thought this could be a great fit for how ${contact.companyName} source leads.</p>` +
      `<p>Would you be open to a quick 5-minute sync next Tuesday at 10 AM to discuss?</p>` +
      `<p>Best regards,<br/>` +
      `<strong>${sender.senderName}</strong></p>`;

    logger.step('Campaign', `Drafting personalized email to ${contact.email} (${contact.name})...`);

    if (config.isMock) {
      await new Promise((resolve) => setTimeout(resolve, 600));
      logger.mock(`--------------------------------------------------`);
      logger.mock(`From: ${sender.senderName} <${sender.senderEmail}>`);
      logger.mock(`To: ${contact.name} <${contact.email}>`);
      logger.mock(`Subject: ${subject}`);
      logger.mock(`Body excerpt: "Hi ${contact.name.split(' ')[0]}... ${contact.title} at ${contact.companyName}..."`);
      logger.mock(`Status: Sent Successfully`);
      logger.mock(`--------------------------------------------------`);
      
      results.push({
        ...contact,
        emailSent: true,
        emailSentAt: new Date().toISOString()
      });
      continue;
    }

    // Live Mode using Brevo API v3
    try {
      logger.step('API Request', `Sending email via Brevo SMTP API...`);
      const response = await axios.post(
        'https://api.brevo.com/v3/smtp/email',
        {
          sender: {
            name: sender.senderName,
            email: sender.senderEmail
          },
          to: [
            {
              email: contact.email,
              name: contact.name
            }
          ],
          subject: subject,
          htmlContent: htmlContent,
          textContent: textContent
        },
        {
          headers: {
            'api-key': config.apiKey,
            'content-type': 'application/json',
            'accept': 'application/json'
          },
          timeout: 10000
        }
      );

      const messageId = response.data?.messageId || 'unknown-id';
      logger.step('API Success', `Email sent. Message ID: ${messageId}`);
      
      results.push({
        ...contact,
        emailSent: true,
        emailSentAt: new Date().toISOString()
      });
    } catch (error: any) {
      logger.error(`Failed to send email to ${contact.email} via Brevo API`, error);
      
      // Keep going, record error
      results.push({
        ...contact,
        emailSent: false,
        error: error.message || 'API request failed'
      });
    }
  }

  const sentCount = results.filter((r) => r.emailSent).length;
  logger.stageSuccess(
    4,
    'Brevo',
    `Successfully dispatched ${sentCount}/${contacts.length} emails`
  );
  return results;
}
