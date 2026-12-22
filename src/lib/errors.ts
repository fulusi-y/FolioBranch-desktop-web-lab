import type { EntitlementsDTO } from './gitkeep';

export class ApiError extends Error {
  status: number;
  code?: string;
  feature?: string;
  entitlements?: EntitlementsDTO;

  constructor(
    message: string,
    opts: { status: number; code?: string; feature?: string; entitlements?: EntitlementsDTO }
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = opts.status;
    this.code = opts.code;
    this.feature = opts.feature;
    this.entitlements = opts.entitlements;
  }
}
