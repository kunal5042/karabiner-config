export interface Display {
    id: number;
    name: string;
    uuid: string;
}
export interface DisplayConfig {
    alias: string;
    uuid: string;
    name: string;
}
export interface Config {
    version: string;
    displays: DisplayConfig[];
}
