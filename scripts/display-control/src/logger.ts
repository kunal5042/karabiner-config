export enum LogLevel {
  ERROR = 'ERROR',
  WARN = 'WARN',
  INFO = 'INFO',
  DEBUG = 'DEBUG'
}

export class Logger {
  constructor(private readonly level: LogLevel = LogLevel.INFO) {}

  public error(message: string, error?: unknown): void {
    console.error(`[${LogLevel.ERROR}] ${message}`);
    if (error && this.level === LogLevel.DEBUG) {
      console.error(error);
    }
  }

  public warn(message: string): void {
    console.warn(`[${LogLevel.WARN}] ${message}`);
  }

  public info(message: string): void {
    console.log(`[${LogLevel.INFO}] ${message}`);
  }

  public debug(message: string): void {
    if (this.level === LogLevel.DEBUG) {
      console.log(`[${LogLevel.DEBUG}] ${message}`);
    }
  }

  public success(message: string): void {
    console.log(`[SUCCESS] ${message}`);
  }
}
