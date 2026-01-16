import { M1DDCError } from './m1ddc.js';
export class DisplayServiceError extends Error {
    cause;
    constructor(message, cause) {
        super(message);
        this.cause = cause;
        this.name = 'DisplayServiceError';
    }
}
export class DisplayService {
    m1ddc;
    configManager;
    constructor(m1ddc, configManager) {
        this.m1ddc = m1ddc;
        this.configManager = configManager;
    }
    turnOn(alias, luminance) {
        const display = this.getConfiguredDisplay(alias);
        const targetLuminance = luminance ?? this.getStoredLuminance(display.uuid) ?? 75;
        this.validateAndSetLuminance(display, targetLuminance);
    }
    turnOff(alias) {
        const display = this.getConfiguredDisplay(alias);
        this.saveCurrentLuminance(display);
        this.validateAndSetLuminance(display, 0);
    }
    setLuminance(alias, value) {
        const display = this.getConfiguredDisplay(alias);
        this.validateAndSetLuminance(display, value);
    }
    getLuminanceState(alias) {
        const config = this.getConfiguredDisplay(alias);
        this.findConnectedDisplay(config);
        const current = this.m1ddc.getLuminance(config.uuid);
        return {
            alias: config.alias,
            name: config.name,
            current
        };
    }
    listConfiguredDisplays() {
        const config = this.configManager.load();
        return config.displays;
    }
    getAvailableDisplays() {
        return this.m1ddc.listDisplays();
    }
    getConfiguredDisplay(alias) {
        const config = this.configManager.load();
        const display = this.configManager.findDisplayByAlias(config, alias);
        if (!display) {
            const availableAliases = this.configManager.getAllAliases(config);
            throw new DisplayServiceError(`Display with alias '${alias}' not found in configuration. ` +
                `Available: ${availableAliases.join(', ')}`);
        }
        return display;
    }
    findConnectedDisplay(config) {
        const display = this.m1ddc.findDisplayByUUID(config.uuid);
        if (!display) {
            throw new DisplayServiceError(`Display '${config.alias}' (${config.name}) is not connected or not detected by m1ddc`);
        }
        return display;
    }
    validateAndSetLuminance(config, value) {
        this.findConnectedDisplay(config);
        if (process.env.LOG_LEVEL === 'DEBUG') {
            console.log(`[DEBUG] Setting display ${config.alias} (${config.name}, UUID: ${config.uuid}) to luminance ${value}`);
        }
        try {
            this.m1ddc.setLuminance(config.uuid, value);
        }
        catch (error) {
            if (error instanceof M1DDCError) {
                throw new DisplayServiceError(`Failed to set luminance for display '${config.alias}'`, error);
            }
            throw error;
        }
    }
    saveCurrentLuminance(config) {
        try {
            this.findConnectedDisplay(config);
            const current = this.m1ddc.getLuminance(config.uuid);
            this.storeLuminance(config.uuid, current);
        }
        catch (error) {
            // Silently fail luminance saving, not critical
        }
    }
    storeLuminance(uuid, value) {
        const key = this.getLuminanceStorageKey(uuid);
        process.env[key] = value.toString();
    }
    getStoredLuminance(uuid) {
        const key = this.getLuminanceStorageKey(uuid);
        const value = process.env[key];
        if (!value) {
            return null;
        }
        const parsed = parseInt(value, 10);
        return isNaN(parsed) ? null : parsed;
    }
    getLuminanceStorageKey(uuid) {
        return `DISPLAY_LUMINANCE_${uuid.replace(/-/g, '_')}`;
    }
}
