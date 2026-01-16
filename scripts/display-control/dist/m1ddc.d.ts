import type { Display } from './types.js';
export declare class M1DDCError extends Error {
    readonly cause?: unknown | undefined;
    constructor(message: string, cause?: unknown | undefined);
}
export declare class M1DDCWrapper {
    private static readonly DISPLAY_LIST_REGEX;
    private static readonly M1DDC_COMMAND;
    isInstalled(): boolean;
    install(): void;
    listDisplays(): Display[];
    getLuminance(uuid: string): number;
    setLuminance(uuid: string, value: number): void;
    findDisplayByUUID(uuid: string): Display | null;
    private executeCommand;
    private parseDisplayList;
    private parseDisplayLine;
    private validateLuminanceValue;
}
