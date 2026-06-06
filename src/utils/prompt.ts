import readline from 'readline';
import pc from 'picocolors';
import { Contact } from '../types';

export function promptConfirm(question: string): Promise<boolean> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(`${question} (y/N): `, (answer) => {
      rl.close();
      const cleanAnswer = answer.trim().toLowerCase();
      resolve(cleanAnswer === 'y' || cleanAnswer === 'yes');
    });
  });
}

export function displayContactsTable(contacts: Contact[]) {
  if (contacts.length === 0) {
    console.log(pc.yellow('\nNo contacts available for outreach.'));
    return;
  }

  console.log('\n' + pc.bold(pc.yellow('📊 OUTREACH CAMPAIGN PREVIEW')));
  console.log(pc.dim('----------------------------------------------------------------------------------------------------'));
  console.log(
    pc.bold(
      `${'Company'.padEnd(20)} | ${'Name'.padEnd(20)} | ${'Role'.padEnd(25)} | ${'Email'.padEnd(30)}`
    )
  );
  console.log(pc.dim('----------------------------------------------------------------------------------------------------'));

  contacts.forEach((c) => {
    const company = (c.companyDomain || c.companyName || 'N/A').substring(0, 20).padEnd(20);
    const name = c.name.substring(0, 20).padEnd(20);
    const role = c.title.substring(0, 25).padEnd(25);
    const email = (c.email || pc.red('No Email Resolved')).substring(0, 45).padEnd(30);
    console.log(`${company} | ${name} | ${role} | ${email}`);
  });

  console.log(pc.dim('----------------------------------------------------------------------------------------------------'));
  console.log(`Total Leads Sourced: ${pc.bold(contacts.length)} | Emails Resolved: ${pc.bold(contacts.filter(c => c.email).length)}`);
  console.log(pc.dim('----------------------------------------------------------------------------------------------------'));
}
