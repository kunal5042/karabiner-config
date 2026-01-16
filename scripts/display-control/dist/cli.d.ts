import { DisplayService } from './display-service.js';
import { Logger } from './logger.js';
export interface Command {
    alias: string;
    action: 'on' | 'off' | 'set';
    value?: number;
}
export declare class CLI {
    private readonly displayService;
    private readonly logger;
    constructor(displayService: DisplayService, logger: Logger);
    executeCommand(command: Command): void;
    listDisplays(): void;
    showStatus(): void;
    showHelp(): void;
    private handleTurnOn;
    private handleTurnOff;
    private handleSetLuminance;
}
