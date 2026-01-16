import { M1DDCWrapper } from './m1ddc.js';
import { ConfigurationManager } from './config.js';
import { Logger } from './logger.js';
export declare class SetupWizard {
    private readonly m1ddc;
    private readonly configManager;
    private readonly logger;
    constructor(m1ddc: M1DDCWrapper, configManager: ConfigurationManager, logger: Logger);
    run(): Promise<void>;
    private ensureM1DDCInstalled;
    private configureDisplays;
    private generateDefaultAlias;
    private printSummary;
}
