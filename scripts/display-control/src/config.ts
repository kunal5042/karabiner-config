import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { dirname } from 'path';
import type { Config, DisplayConfig } from './types.js';

export class ConfigurationError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'ConfigurationError';
  }
}

export class ConfigurationManager {
  private static readonly CONFIG_VERSION = '1.0.0';

  constructor(private readonly configPath: string) {}

  public exists(): boolean {
    return existsSync(this.configPath);
  }

  public load(): Config {
    if (!this.exists()) {
      throw new ConfigurationError(`Configuration file not found at ${this.configPath}`);
    }

    try {
      const content = readFileSync(this.configPath, 'utf-8');
      const config = JSON.parse(content) as Config;
      this.validateConfig(config);
      return config;
    } catch (error) {
      throw new ConfigurationError('Failed to load configuration', error);
    }
  }

  public save(config: Config): void {
    this.validateConfig(config);

    try {
      this.ensureDirectoryExists();
      const content = JSON.stringify(config, null, 2);
      writeFileSync(this.configPath, content, 'utf-8');
    } catch (error) {
      throw new ConfigurationError('Failed to save configuration', error);
    }
  }

  public createDefault(): Config {
    return {
      version: ConfigurationManager.CONFIG_VERSION,
      displays: []
    };
  }

  public addDisplay(config: Config, display: DisplayConfig): Config {
    const existingIndex = config.displays.findIndex(d => d.uuid === display.uuid);

    if (existingIndex >= 0) {
      config.displays[existingIndex] = display;
    } else {
      config.displays.push(display);
    }

    return config;
  }

  public removeDisplay(config: Config, alias: string): Config {
    config.displays = config.displays.filter(d => d.alias !== alias);
    return config;
  }

  public findDisplayByAlias(config: Config, alias: string): DisplayConfig | null {
    return config.displays.find(d => d.alias === alias) || null;
  }

  public getAllAliases(config: Config): string[] {
    return config.displays.map(d => d.alias);
  }

  private validateConfig(config: Config): void {
    if (!config.version) {
      throw new ConfigurationError('Configuration missing version field');
    }

    if (!Array.isArray(config.displays)) {
      throw new ConfigurationError('Configuration displays field must be an array');
    }

    for (const display of config.displays) {
      this.validateDisplayConfig(display);
    }

    this.checkDuplicateAliases(config.displays);
  }

  private validateDisplayConfig(display: DisplayConfig): void {
    if (!display.alias || typeof display.alias !== 'string') {
      throw new ConfigurationError('Display configuration missing or invalid alias');
    }

    if (!display.uuid || typeof display.uuid !== 'string') {
      throw new ConfigurationError(`Display ${display.alias} missing or invalid UUID`);
    }

    if (!display.name || typeof display.name !== 'string') {
      throw new ConfigurationError(`Display ${display.alias} missing or invalid name`);
    }
  }

  private checkDuplicateAliases(displays: DisplayConfig[]): void {
    const aliases = displays.map(d => d.alias);
    const duplicates = aliases.filter((alias, index) => aliases.indexOf(alias) !== index);

    if (duplicates.length > 0) {
      throw new ConfigurationError(`Duplicate aliases found: ${duplicates.join(', ')}`);
    }
  }

  private ensureDirectoryExists(): void {
    const dir = dirname(this.configPath);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
  }
}
