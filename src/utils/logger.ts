import pc from 'picocolors';

export const logger = {
  info: (msg: string) => console.log(`${pc.blue('ℹ')} ${msg}`),
  success: (msg: string) => console.log(`${pc.green('✔')} ${msg}`),
  warn: (msg: string) => console.log(`${pc.yellow('⚠')} ${msg}`),
  error: (msg: string, err?: any) => {
    console.error(`${pc.red('✖')} ${pc.red(msg)}`);
    if (err) {
      if (err.message) console.error(`${pc.red('  ↳ ')}${err.message}`);
      else console.error(`${pc.red('  ↳ ')}${JSON.stringify(err)}`);
    }
  },
  
  stageStart: (stageNum: number, name: string, desc: string) => {
    console.log('\n' + pc.bold(pc.magenta(`==================================================`)));
    console.log(pc.bold(pc.magenta(` STAGE ${stageNum}: ${name.toUpperCase()}`)));
    console.log(pc.dim(pc.italic(` ${desc}`)));
    console.log(pc.bold(pc.magenta(`==================================================`)));
  },

  stageSuccess: (stageNum: number, name: string, summary: string) => {
    console.log(pc.green(`✔ Stage ${stageNum} (${name}) completed successfully: ${summary}`));
  },

  step: (stepName: string, detail: string) => {
    console.log(`  ${pc.bold(pc.cyan('▪'))} [${pc.cyan(stepName)}] ${detail}`);
  },

  mock: (msg: string) => {
    console.log(`  ${pc.bold(pc.yellow('✦ [SIMULATION]'))} ${pc.dim(msg)}`);
  },

  divider: () => {
    console.log(pc.dim('--------------------------------------------------'));
  }
};
