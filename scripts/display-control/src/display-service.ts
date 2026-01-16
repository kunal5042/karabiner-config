import type { Display, DisplayConfig } from './types.js';
import { M1DDCWrapper, M1DDCError } from './m1ddc.js';
import { ConfigurationManager } from './config.js';

export class DisplayServiceError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'DisplayServiceError';
  }
}

export interface LuminanceState {
  alias: string;
  name: string;
  current: number;
}

export class DisplayService {
  constructor(
    private readonly m1ddc: M1DDCWrapper,
    private readonly configManager: ConfigurationManager
  ) {}

  public turnOn(alias: string, luminance?: number): void {
    const display = this.getConfiguredDisplay(alias);
    const targetLuminance = luminance ?? this.getStoredLuminance(display.uuid) ?? 75;

    this.validateAndSetLuminance(display, targetLuminance);
  }

  public turnOff(alias: string): void {
    const display = this.getConfiguredDisplay(alias);
    this.saveCurrentLuminance(display);
    this.validateAndSetLuminance(display, 0);
  }

  public setLuminance(alias: string, value: number): void {
    const display = this.getConfiguredDisplay(alias);
    this.validateAndSetLuminance(display, value);
  }

  public getLuminanceState(alias: string): LuminanceState {
    const config = this.getConfiguredDisplay(alias);
    this.findConnectedDisplay(config);
    const current = this.m1ddc.getLuminance(config.uuid);

    return {
      alias: config.alias,
      name: config.name,
      current
    };
  }

  public listConfiguredDisplays(): DisplayConfig[] {
    const config = this.configManager.load();
    return config.displays;
  }

  public getAvailableDisplays(): Display[] {
    return this.m1ddc.listDisplays();
  }

  private getConfiguredDisplay(alias: string): DisplayConfig {
    const config = this.configManager.load();
    const display = this.configManager.findDisplayByAlias(config, alias);

    if (!display) {
      const availableAliases = this.configManager.getAllAliases(config);
      throw new DisplayServiceError(
        `Display with alias '${alias}' not found in configuration. ` +
        `Available: ${availableAliases.join(', ')}`
      );
    }

    return display;
  }

  private findConnectedDisplay(config: DisplayConfig): Display {
    const display = this.m1ddc.findDisplayByUUID(config.uuid);

    if (!display) {
      throw new DisplayServiceError(
        `Display '${config.alias}' (${config.name}) is not connected or not detected by m1ddc`
      );
    }

    return display;
  }

  private validateAndSetLuminance(config: DisplayConfig, value: number): void {
    this.findConnectedDisplay(config);

    if (process.env.LOG_LEVEL === 'DEBUG') {
      console.log(`[DEBUG] Setting display ${config.alias} (${config.name}, UUID: ${config.uuid}) to luminance ${value}`);
    }

    try {
      this.m1ddc.setLuminance(config.uuid, value);
    } catch (error) {
      if (error instanceof M1DDCError) {
        throw new DisplayServiceError(
          `Failed to set luminance for display '${config.alias}'`,
          error
        );
      }
      throw error;
    }
  }

  private saveCurrentLuminance(config: DisplayConfig): void {
    try {
      this.findConnectedDisplay(config);
      const current = this.m1ddc.getLuminance(config.uuid);
      this.storeLuminance(config.uuid, current);
    } catch (error) {
      // Silently fail luminance saving, not critical
    }
  }

  private storeLuminance(uuid: string, value: number): void {
    const key = this.getLuminanceStorageKey(uuid);
    process.env[key] = value.toString();
  }

  private getStoredLuminance(uuid: string): number | null {
    const key = this.getLuminanceStorageKey(uuid);
    const value = process.env[key];

    if (!value) {
      return null;
    }

    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? null : parsed;
  }

  private getLuminanceStorageKey(uuid: string): string {
    return `DISPLAY_LUMINANCE_${uuid.replace(/-/g, '_')}`;
  }
}
