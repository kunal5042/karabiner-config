import type { Config, DisplayConfig } from './types.js';
export declare class ConfigurationError extends Error {
    readonly cause?: unknown | undefined;
    constructor(message: string, cause?: unknown | undefined);
}
export declare class ConfigurationManager {
    private readonly configPath;
    private static readonly CONFIG_VERSION;
    constructor(configPath: string);
    exists(): boolean;
    load(): Config;
    save(config: Config): void;
    createDefault(): Config;
    addDisplay(config: Config, display: DisplayConfig): Config;
    removeDisplay(config: Config, alias: string): Config;
    findDisplayByAlias(config: Config, alias: string): DisplayConfig | null;
    getAllAliases(config: Config): string[];
    private validateConfig;
    private validateDisplayConfig;
    private checkDuplicateAliases;
    private ensureDirectoryExists;
}
