import { overrideProcessEnv } from '@/testhelpers/process-env';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { loadConfig } from './config';

describe('config', () => {
  let restoreEnv: () => void;

  beforeEach(() => {
    restoreEnv = overrideProcessEnv({
      BACKEND_PORT: '3000',
      POSTGRES_USER: 'u',
      POSTGRES_PASSWORD: 'p',
      POSTGRES_HOST: 'h',
      POSTGRES_PORT: '5432',
      POSTGRES_DB: 'db',
      LOG_LEVEL: 'warn',
      DMX_SERIAL_DRAIN: 'false',
      DMX_FRAME_RATE_LOG: 'true',
    });
  });

  afterEach(() => {
    restoreEnv();
  });

  it('loads the full config from env variables', () => {
    const config = loadConfig();
    expect(config).toEqual({
      port: 3000,
      logLevels: ['warn', 'error', 'fatal'],
      dmxSerialDrain: false,
      dmxFrameRateLog: true,
      database: { user: 'u', password: 'p', host: 'h', port: 5432, name: 'db' },
    });
  });

  it('enables the given log level and all more severe ones', () => {
    process.env.LOG_LEVEL = 'debug';
    expect(loadConfig().logLevels).toEqual(['debug', 'log', 'warn', 'error', 'fatal']);
  });

  it('defaults the log level to log when LOG_LEVEL is not set', () => {
    delete process.env.LOG_LEVEL;
    expect(loadConfig().logLevels).toEqual(['log', 'warn', 'error', 'fatal']);
  });

  it('throws when the log level is unknown', () => {
    process.env.LOG_LEVEL = 'info';
    expect(() => loadConfig()).toThrow(
      'Environment variable LOG_LEVEL must be one of verbose, debug, log, warn, error, fatal',
    );
  });

  it('defaults DMX serial drain to on when DMX_SERIAL_DRAIN is not set', () => {
    delete process.env.DMX_SERIAL_DRAIN;
    expect(loadConfig().dmxSerialDrain).toBe(true);
  });

  it('throws when DMX_SERIAL_DRAIN is not true or false', () => {
    process.env.DMX_SERIAL_DRAIN = 'yes';
    expect(() => loadConfig()).toThrow('Environment variable DMX_SERIAL_DRAIN must be true or false');
  });

  it('defaults DMX frame rate logging to off when DMX_FRAME_RATE_LOG is not set', () => {
    delete process.env.DMX_FRAME_RATE_LOG;
    expect(loadConfig().dmxFrameRateLog).toBe(false);
  });

  it('throws when DMX_FRAME_RATE_LOG is not true or false', () => {
    process.env.DMX_FRAME_RATE_LOG = '1';
    expect(() => loadConfig()).toThrow('Environment variable DMX_FRAME_RATE_LOG must be true or false');
  });

  it('throws when an env variable is missing', () => {
    delete process.env.BACKEND_PORT;
    expect(() => loadConfig()).toThrow('Environment variable BACKEND_PORT is not defined');
  });
});
