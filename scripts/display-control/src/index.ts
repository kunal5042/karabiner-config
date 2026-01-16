#!/usr/bin/env node

import { homedir } from 'os';
import { join } from 'path';
import { M1DDCWrapper } from './m1ddc.js';
import { ConfigurationManager } from './config.js';
import { DisplayService } from './display-service.js';
import { CLI, Command } from './cli.js';
import { Logger, LogLevel } from './logger.js';
import { SetupWizard } from './setup.js';

class Application {
  private readonly configPath: string;
  private readonly logger: Logger;
  private readonly m1ddc: M1DDCWrapper;
  private readonly configManager: ConfigurationManager;

  constructor() {
    this.configPath = join(homedir(), '.config', 'display-control', 'config.json');
    this.logger = new Logger(this.getLogLevel());
    this.m1ddc = new M1DDCWrapper();
    this.configManager = new ConfigurationManager(this.configPath);
  }

  public async run(args: string[]): Promise<void> {
    try {
      if (args.length === 0) {
        this.showHelpAndExit();
      }

      const command = args[0].toLowerCase();

      if (command === 'setup') {
        await this.runSetup();
      } else if (command === 'list') {
        this.runList();
      } else if (command === 'status') {
        this.runStatus();
      } else if (command === 'help' || command === '--help' || command === '-h') {
        this.showHelpAndExit();
      } else {
        await this.runDisplayCommand(args);
      }
    } catch (error) {
      this.logger.error('An error occurred', error);
      process.exit(1);
    }
  }

  private async runSetup(): Promise<void> {
    const wizard = new SetupWizard(this.m1ddc, this.configManager, this.logger);
    await wizard.run();
  }

  private runList(): void {
    const displayService = this.createDisplayService();
    const cli = new CLI(displayService, this.logger);
    cli.listDisplays();
  }

  private runStatus(): void {
    const displayService = this.createDisplayService();
    const cli = new CLI(displayService, this.logger);
    cli.showStatus();
  }

  private async runDisplayCommand(args: string[]): Promise<void> {
    const command = this.parseDisplayCommand(args);

    if (!command) {
      this.logger.error('Invalid command');
      this.showHelpAndExit();
      return;
    }

    const displayService = this.createDisplayService();
    const cli = new CLI(displayService, this.logger);
    cli.executeCommand(command);
  }

  private parseDisplayCommand(args: string[]): Command | null {
    if (args.length < 2) {
      return null;
    }

    const alias = args[0];
    const action = args[1].toLowerCase();

    if (action === 'on') {
      return { alias, action: 'on' };
    }

    if (action === 'off') {
      return { alias, action: 'off' };
    }

    if (action === 'set' && args.length === 3) {
      const value = parseInt(args[2], 10);
      if (isNaN(value)) {
        this.logger.error('Luminance value must be a number');
        return null;
      }
      return { alias, action: 'set', value };
    }

    return null;
  }

  private createDisplayService(): DisplayService {
    this.ensureConfigExists();
    return new DisplayService(this.m1ddc, this.configManager);
  }

  private ensureConfigExists(): void {
    if (!this.configManager.exists()) {
      this.logger.error('Configuration not found');
      this.logger.info('Run "displays setup" to configure your displays');
      process.exit(1);
    }
  }

  private showHelpAndExit(): void {
    const displayService = this.configManager.exists()
      ? this.createDisplayService()
      : null;

    const cli = new CLI(displayService!, this.logger);
    cli.showHelp();
    process.exit(0);
  }

  private getLogLevel(): LogLevel {
    const envLevel = process.env.LOG_LEVEL?.toUpperCase();
    return Object.values(LogLevel).includes(envLevel as LogLevel)
      ? (envLevel as LogLevel)
      : LogLevel.INFO;
  }
}

const app = new Application();
const args = process.argv.slice(2);

app.run(args).catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
