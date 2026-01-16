import { DisplayService, DisplayServiceError } from './display-service.js';
import { Logger } from './logger.js';

export interface Command {
  alias: string;
  action: 'on' | 'off' | 'set';
  value?: number;
}

export class CLI {
  constructor(
    private readonly displayService: DisplayService,
    private readonly logger: Logger
  ) {}

  public executeCommand(command: Command): void {
    try {
      switch (command.action) {
        case 'on':
          this.handleTurnOn(command.alias);
          break;
        case 'off':
          this.handleTurnOff(command.alias);
          break;
        case 'set':
          this.handleSetLuminance(command.alias, command.value!);
          break;
      }
    } catch (error) {
      if (error instanceof DisplayServiceError) {
        this.logger.error(error.message);
        process.exit(1);
      }
      throw error;
    }
  }

  public listDisplays(): void {
    try {
      const displays = this.displayService.listConfiguredDisplays();

      if (displays.length === 0) {
        this.logger.warn('No displays configured');
        this.logger.info('Run "displays setup" to configure your displays');
        return;
      }

      this.logger.info('Configured displays:');
      for (const display of displays) {
        this.logger.info(`  ${display.alias.padEnd(20)} ${display.name}`);
      }
    } catch (error) {
      this.logger.error('Failed to list displays', error);
      process.exit(1);
    }
  }

  public showStatus(): void {
    try {
      const displays = this.displayService.listConfiguredDisplays();

      if (displays.length === 0) {
        this.logger.warn('No displays configured');
        return;
      }

      this.logger.info('Display Status:');
      for (const display of displays) {
        try {
          const state = this.displayService.getLuminanceState(display.alias);
          const status = state.current === 0 ? 'OFF' : `ON (${state.current}%)`;
          this.logger.info(`  ${display.alias.padEnd(20)} ${status.padEnd(15)} ${display.name}`);
        } catch (error) {
          this.logger.info(`  ${display.alias.padEnd(20)} DISCONNECTED     ${display.name}`);
        }
      }
    } catch (error) {
      this.logger.error('Failed to show status', error);
      process.exit(1);
    }
  }

  public showHelp(): void {
    const help = `
Display Control Manager

USAGE:
  displays <command> [options]

COMMANDS:
  setup                    Run interactive setup wizard
  list                     List all configured displays
  status                   Show current status of all displays
  <alias> on               Turn display on
  <alias> off              Turn display off
  <alias> set <value>      Set display luminance (0-100)
  help                     Show this help message

EXAMPLES:
  displays setup
  displays list
  displays status
  displays monitor1 on
  displays monitor1 off
  displays monitor1 set 50
`.trim();

    console.log(help);
  }

  private handleTurnOn(alias: string): void {
    this.displayService.turnOn(alias);
    this.logger.success(`Display '${alias}' turned on`);
  }

  private handleTurnOff(alias: string): void {
    this.displayService.turnOff(alias);
    this.logger.success(`Display '${alias}' turned off`);
  }

  private handleSetLuminance(alias: string, value: number): void {
    this.displayService.setLuminance(alias, value);
    this.logger.success(`Display '${alias}' luminance set to ${value}%`);
  }
}
