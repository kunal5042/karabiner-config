import type { Display, DisplayConfig } from './types.js';
import { M1DDCWrapper } from './m1ddc.js';
import { ConfigurationManager } from './config.js';
export declare class DisplayServiceError extends Error {
    readonly cause?: unknown | undefined;
    constructor(message: string, cause?: unknown | undefined);
}
export interface LuminanceState {
    alias: string;
    name: string;
    current: number;
}
export declare class DisplayService {
    private readonly m1ddc;
    private readonly configManager;
    constructor(m1ddc: M1DDCWrapper, configManager: ConfigurationManager);
    turnOn(alias: string, luminance?: number): void;
    turnOff(alias: string): void;
    setLuminance(alias: string, value: number): void;
    getLuminanceState(alias: string): LuminanceState;
    listConfiguredDisplays(): DisplayConfig[];
    getAvailableDisplays(): Display[];
    private getConfiguredDisplay;
    private findConnectedDisplay;
    private validateAndSetLuminance;
    private saveCurrentLuminance;
    private storeLuminance;
    private getStoredLuminance;
    private getLuminanceStorageKey;
}
