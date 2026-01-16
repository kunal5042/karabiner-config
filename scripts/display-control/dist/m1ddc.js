import { execSync } from 'child_process';
export class M1DDCError extends Error {
    cause;
    constructor(message, cause) {
        super(message);
        this.cause = cause;
        this.name = 'M1DDCError';
    }
}
export class M1DDCWrapper {
    static DISPLAY_LIST_REGEX = /\[(\d+)\]\s+(.+?)\s+\(([A-F0-9-]+)\)/;
    static M1DDC_COMMAND = 'm1ddc';
    isInstalled() {
        try {
            execSync(`which ${M1DDCWrapper.M1DDC_COMMAND}`, { stdio: 'pipe' });
            return true;
        }
        catch {
            return false;
        }
    }
    install() {
        try {
            execSync(`brew install ${M1DDCWrapper.M1DDC_COMMAND}`, { stdio: 'inherit' });
        }
        catch (error) {
            throw new M1DDCError('Failed to install m1ddc via Homebrew', error);
        }
    }
    listDisplays() {
        try {
            const output = this.executeCommand('display list');
            return this.parseDisplayList(output);
        }
        catch (error) {
            throw new M1DDCError('Failed to list displays', error);
        }
    }
    getLuminance(uuid) {
        const display = this.findDisplayByUUID(uuid);
        if (!display) {
            throw new M1DDCError(`Display with UUID ${uuid} not found`);
        }
        try {
            const output = this.executeCommand(`get luminance -d ${display.id}`);
            const value = parseInt(output.trim(), 10);
            if (isNaN(value)) {
                throw new Error('Invalid luminance value received');
            }
            return value;
        }
        catch (error) {
            throw new M1DDCError(`Failed to get luminance for display ${uuid}`, error);
        }
    }
    setLuminance(uuid, value) {
        this.validateLuminanceValue(value);
        const display = this.findDisplayByUUID(uuid);
        if (!display) {
            throw new M1DDCError(`Display with UUID ${uuid} not found`);
        }
        try {
            this.executeCommand(`set luminance ${value} -d ${display.id}`);
        }
        catch (error) {
            throw new M1DDCError(`Failed to set luminance for display ${uuid}`, error);
        }
    }
    findDisplayByUUID(uuid) {
        const displays = this.listDisplays();
        return displays.find(display => display.uuid === uuid) || null;
    }
    executeCommand(command) {
        return execSync(`${M1DDCWrapper.M1DDC_COMMAND} ${command}`, {
            encoding: 'utf-8',
            stdio: 'pipe'
        });
    }
    parseDisplayList(output) {
        const lines = output.trim().split('\n');
        const displays = [];
        for (const line of lines) {
            const display = this.parseDisplayLine(line);
            if (display) {
                displays.push(display);
            }
        }
        return displays;
    }
    parseDisplayLine(line) {
        const match = line.match(M1DDCWrapper.DISPLAY_LIST_REGEX);
        if (!match) {
            return null;
        }
        return {
            id: parseInt(match[1], 10),
            name: match[2],
            uuid: match[3]
        };
    }
    validateLuminanceValue(value) {
        if (value < 0 || value > 100) {
            throw new M1DDCError(`Luminance value must be between 0 and 100, got ${value}`);
        }
    }
}
