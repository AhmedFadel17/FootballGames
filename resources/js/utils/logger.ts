import { mainApi } from '@/store/apis/mainApi';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
    level: LogLevel;
    message: string;
    context?: Record<string, any>;
    timestamp: string;
}

class FrontendLogger {
    private buffer: LogEntry[] = [];
    private flushTimer: any = null;
    private readonly maxBufferSize = 20;
    private readonly flushIntervalMs = 5000;

    constructor() {
        if (typeof window !== 'undefined') {
            window.addEventListener('beforeunload', () => this.flushSync());
        }
    }

    public debug(message: string, context?: Record<string, any>) {
        this.log('debug', message, context);
    }

    public info(message: string, context?: Record<string, any>) {
        this.log('info', message, context);
    }

    public warn(message: string, context?: Record<string, any>) {
        this.log('warn', message, context);
    }

    public error(message: string, context?: Record<string, any>) {
        this.log('error', message, context);
    }

    private log(level: LogLevel, message: string, context?: Record<string, any>) {
        // Output locally for developers
        const consoleFn = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
        consoleFn(`[${level.toUpperCase()}] ${message}`, context || '');

        this.buffer.push({
            level,
            message,
            context: this.sanitize(context),
            timestamp: new Date().toISOString(),
        });

        if (this.buffer.length >= this.maxBufferSize || level === 'error') {
            this.flush();
        } else if (!this.flushTimer) {
            this.flushTimer = setTimeout(() => this.flush(), this.flushIntervalMs);
        }
    }

    private sanitize(data: any): any {
        if (!data || typeof data !== 'object') return data;
        const copy: any = Array.isArray(data) ? [] : {};
        const sensitiveKeys = ['password', 'token', 'authorization', 'secret', 'credit_card'];

        for (const [k, v] of Object.entries(data)) {
            if (sensitiveKeys.some((s) => k.toLowerCase().includes(s))) {
                copy[k] = '***REDACTED***';
            } else if (typeof v === 'object') {
                copy[k] = this.sanitize(v);
            } else {
                copy[k] = v;
            }
        }
        return copy;
    }

    public async flush() {
        if (this.flushTimer) {
            clearTimeout(this.flushTimer);
            this.flushTimer = null;
        }

        if (this.buffer.length === 0) return;

        const logsToSend = [...this.buffer];
        this.buffer = [];

        try {
            await fetch('/api/telemetry/logs', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    platform: 'web',
                    app_version: '1.0.0',
                    logs: logsToSend,
                }),
            });
        } catch {
            // Silently fall back to avoid recursion loops
        }
    }

    private flushSync() {
        if (this.buffer.length === 0) return;
        const payload = JSON.stringify({
            platform: 'web',
            app_version: '1.0.0',
            logs: this.buffer,
        });
        if (navigator.sendBeacon) {
            navigator.sendBeacon('/api/telemetry/logs', payload);
        }
    }
}

export const logger = new FrontendLogger();
export default logger;

