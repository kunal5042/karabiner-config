export var LogLevel;
(function (LogLevel) {
    LogLevel["ERROR"] = "ERROR";
    LogLevel["WARN"] = "WARN";
    LogLevel["INFO"] = "INFO";
    LogLevel["DEBUG"] = "DEBUG";
})(LogLevel || (LogLevel = {}));
export class Logger {
    level;
    constructor(level = LogLevel.INFO) {
        this.level = level;
    }
    error(message, error) {
        console.error(`[${LogLevel.ERROR}] ${message}`);
        if (error && this.level === LogLevel.DEBUG) {
            console.error(error);
        }
    }
    warn(message) {
        console.warn(`[${LogLevel.WARN}] ${message}`);
    }
    info(message) {
        console.log(`[${LogLevel.INFO}] ${message}`);
    }
    debug(message) {
        if (this.level === LogLevel.DEBUG) {
            console.log(`[${LogLevel.DEBUG}] ${message}`);
        }
    }
    success(message) {
        console.log(`[SUCCESS] ${message}`);
    }
}
