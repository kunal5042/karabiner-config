import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { dirname } from 'path';
export class ConfigurationError extends Error {
    cause;
    constructor(message, cause) {
        super(message);
        this.cause = cause;
        this.name = 'ConfigurationError';
    }
}
export class ConfigurationManager {
    configPath;
    static CONFIG_VERSION = '1.0.0';
    constructor(configPath) {
        this.configPath = configPath;
    }
    exists() {
        return existsSync(this.configPath);
    }
    load() {
        if (!this.exists()) {
            throw new ConfigurationError(`Configuration file not found at ${this.configPath}`);
        }
        try {
            const content = readFileSync(this.configPath, 'utf-8');
            const config = JSON.parse(content);
            this.validateConfig(config);
            return config;
        }
        catch (error) {
            throw new ConfigurationError('Failed to load configuration', error);
        }
    }
    save(config) {
        this.validateConfig(config);
        try {
            this.ensureDirectoryExists();
            const content = JSON.stringify(config, null, 2);
            writeFileSync(this.configPath, content, 'utf-8');
        }
        catch (error) {
            throw new ConfigurationError('Failed to save configuration', error);
        }
    }
    createDefault() {
        return {
            version: ConfigurationManager.CONFIG_VERSION,
            displays: []
        };
    }
    addDisplay(config, display) {
        const existingIndex = config.displays.findIndex(d => d.uuid === display.uuid);
        if (existingIndex >= 0) {
            config.displays[existingIndex] = display;
        }
        else {
            config.displays.push(display);
        }
        return config;
    }
    removeDisplay(config, alias) {
        config.displays = config.displays.filter(d => d.alias !== alias);
        return config;
    }
    findDisplayByAlias(config, alias) {
        return config.displays.find(d => d.alias === alias) || null;
    }
    getAllAliases(config) {
        return config.displays.map(d => d.alias);
    }
    validateConfig(config) {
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
    validateDisplayConfig(display) {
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
    checkDuplicateAliases(displays) {
        const aliases = displays.map(d => d.alias);
        const duplicates = aliases.filter((alias, index) => aliases.indexOf(alias) !== index);
        if (duplicates.length > 0) {
            throw new ConfigurationError(`Duplicate aliases found: ${duplicates.join(', ')}`);
        }
    }
    ensureDirectoryExists() {
        const dir = dirname(this.configPath);
        if (!existsSync(dir)) {
            mkdirSync(dir, { recursive: true });
        }
    }
}
