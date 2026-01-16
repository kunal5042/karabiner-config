export declare enum LogLevel {
    ERROR = "ERROR",
    WARN = "WARN",
    INFO = "INFO",
    DEBUG = "DEBUG"
}
export declare class Logger {
    private readonly level;
    constructor(level?: LogLevel);
    error(message: string, error?: unknown): void;
    warn(message: string): void;
    info(message: string): void;
    debug(message: string): void;
    success(message: string): void;
}
