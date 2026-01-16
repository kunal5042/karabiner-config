import enquirer from 'enquirer';
const { prompt } = enquirer;
export class SetupWizard {
    m1ddc;
    configManager;
    logger;
    constructor(m1ddc, configManager, logger) {
        this.m1ddc = m1ddc;
        this.configManager = configManager;
        this.logger = logger;
    }
    async run() {
        this.logger.info('Starting display configuration setup');
        await this.ensureM1DDCInstalled();
        this.logger.info('Detecting connected displays...');
        const displays = this.m1ddc.listDisplays();
        if (displays.length === 0) {
            this.logger.warn('No external displays detected');
            this.logger.info('Please ensure your displays are connected and try again');
            return;
        }
        this.logger.info(`Found ${displays.length} display(s)`);
        const config = this.configManager.exists()
            ? this.configManager.load()
            : this.configManager.createDefault();
        const updatedConfig = await this.configureDisplays(displays, config);
        this.configManager.save(updatedConfig);
        this.logger.success('Configuration saved successfully');
        this.printSummary(updatedConfig);
    }
    async ensureM1DDCInstalled() {
        if (!this.m1ddc.isInstalled()) {
            this.logger.warn('m1ddc is not installed');
            const response = await prompt({
                type: 'confirm',
                name: 'install',
                message: 'Would you like to install m1ddc now?',
                initial: true
            });
            if (!response.install) {
                this.logger.error('m1ddc is required to continue');
                throw new Error('Setup cancelled: m1ddc not installed');
            }
            this.logger.info('Installing m1ddc via Homebrew...');
            this.m1ddc.install();
            this.logger.success('m1ddc installed successfully');
        }
    }
    async configureDisplays(displays, config) {
        for (const display of displays) {
            this.logger.info(`\nConfiguring: ${display.name}`);
            const existingConfig = config.displays.find(d => d.uuid === display.uuid);
            const defaultAlias = existingConfig?.alias || this.generateDefaultAlias(display.name);
            const response = await prompt([
                {
                    type: 'confirm',
                    name: 'configure',
                    message: `Configure this display?`,
                    initial: true
                },
                {
                    type: 'input',
                    name: 'alias',
                    message: 'Enter alias for this display:',
                    initial: defaultAlias,
                    skip: function () {
                        return !this.state.answers.configure;
                    },
                    validate: (value) => {
                        if (!value || value.trim().length === 0) {
                            return 'Alias cannot be empty';
                        }
                        if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
                            return 'Alias can only contain letters, numbers, hyphens, and underscores';
                        }
                        return true;
                    }
                }
            ]);
            if (response.configure) {
                const displayConfig = {
                    alias: response.alias.trim(),
                    uuid: display.uuid,
                    name: display.name
                };
                config = this.configManager.addDisplay(config, displayConfig);
                this.logger.success(`Configured '${response.alias}' for ${display.name}`);
            }
        }
        return config;
    }
    generateDefaultAlias(displayName) {
        return displayName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
    }
    printSummary(config) {
        this.logger.info('\nConfigured displays:');
        for (const display of config.displays) {
            this.logger.info(`  ${display.alias} -> ${display.name}`);
        }
        this.logger.info('\nUsage examples:');
        if (config.displays.length > 0) {
            const firstAlias = config.displays[0].alias;
            this.logger.info(`  displays ${firstAlias} on`);
            this.logger.info(`  displays ${firstAlias} off`);
            this.logger.info(`  displays ${firstAlias} set 50`);
            this.logger.info(`  displays list`);
            this.logger.info(`  displays status`);
        }
    }
}
