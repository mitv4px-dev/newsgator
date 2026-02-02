"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
exports.createLogger = createLogger;
const env_1 = require("../config/env");
const LOG_LEVELS = {
    error: 0,
    warn: 1,
    info: 2,
    debug: 3,
};
class Logger {
    constructor(context = 'app') {
        this.context = context;
        this.minLevel = LOG_LEVELS[env_1.config.LOG_LEVEL];
    }
    shouldLog(level) {
        return LOG_LEVELS[level] <= this.minLevel;
    }
    formatEntry(level, message, data, error) {
        const entry = {
            timestamp: new Date().toISOString(),
            level,
            message,
            context: this.context,
        };
        if (data) {
            entry.data = data;
        }
        if (error) {
            entry.error = {
                name: error.name,
                message: error.message,
                stack: error.stack,
            };
        }
        return entry;
    }
    output(entry) {
        const json = JSON.stringify(entry);
        if (entry.level === 'error') {
            console.error(json);
        }
        else if (entry.level === 'warn') {
            console.warn(json);
        }
        else {
            console.log(json);
        }
    }
    error(message, error, data) {
        if (this.shouldLog('error')) {
            this.output(this.formatEntry('error', message, data, error));
        }
    }
    warn(message, data) {
        if (this.shouldLog('warn')) {
            this.output(this.formatEntry('warn', message, data));
        }
    }
    info(message, data) {
        if (this.shouldLog('info')) {
            this.output(this.formatEntry('info', message, data));
        }
    }
    debug(message, data) {
        if (this.shouldLog('debug')) {
            this.output(this.formatEntry('debug', message, data));
        }
    }
    child(context) {
        return new Logger(`${this.context}:${context}`);
    }
}
// Default logger instance
exports.logger = new Logger();
// Factory for creating context-specific loggers
function createLogger(context) {
    return new Logger(context);
}
exports.default = exports.logger;
