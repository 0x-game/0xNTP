/**
 * Simulation TEE Provider for Testing
 * This provider simulates TEE behavior without actual hardware
 */

import { webcrypto } from 'node:crypto';
import {
  ITEEProvider,
  TEEPlatform,
  AttestationReport,
  SealedData
} from '../interfaces.js';

export class SimulationProvider implements ITEEProvider {
  private initialized = false;
  private codeMeasurement: Uint8Array;

  constructor() {
    // Generate a deterministic code measurement for testing
    this.codeMeasurement = new Uint8Array(32);
    for (let i = 0; i < 32; i++) {
      this.codeMeasurement[i] = i;
    }
  }

  getPlatform(): TEEPlatform {
    return TEEPlatform.SIMULATION;
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    this.initialized = true;
  }

  async generateAttestation(nonce: Uint8Array, userData?: Uint8Array): Promise<AttestationReport> {
    this.ensureInitialized();

    const timestamp = BigInt(Date.now());
    
    // Create a simulated attestation report
    const reportData = new Uint8Array([
      ...nonce,
      ...this.codeMeasurement,
      ...(userData || new Uint8Array(0))
    ]);

    // Hash the report data to simulate signing
    const hashBuffer = await webcrypto.subtle.digest('SHA-256', reportData);
    const report = new Uint8Array(hashBuffer);

    return {
      platform: TEEPlatform.SIMULATION,
      report,
      codeHash: this.codeMeasurement,
      timestamp,
      nonce
    };
  }

  async sealData(data: Uint8Array): Promise<SealedData> {
    this.ensureInitialized();

    // Simulate sealing with simple XOR encryption (NOT SECURE - for testing only)
    const key = await this.deriveKey();
    const sealedBlob = new Uint8Array(data.length);
    
    for (let i = 0; i < data.length; i++) {
      sealedBlob[i] = data[i] ^ key[i % key.length];
    }

    return {
      platform: TEEPlatform.SIMULATION,
      sealedBlob,
      metadata: {
        sealedAt: Date.now(),
        length: data.length
      }
    };
  }

  async unsealData(sealedData: SealedData): Promise<Uint8Array> {
    this.ensureInitialized();

    if (sealedData.platform !== TEEPlatform.SIMULATION) {
      throw new Error('Invalid platform for sealed data');
    }

    // Simulate unsealing (XOR with same key)
    const key = await this.deriveKey();
    const unsealed = new Uint8Array(sealedData.sealedBlob.length);
    
    for (let i = 0; i < sealedData.sealedBlob.length; i++) {
      unsealed[i] = sealedData.sealedBlob[i] ^ key[i % key.length];
    }

    return unsealed;
  }

  async executeSecure<T>(operation: () => T | Promise<T>): Promise<T> {
    this.ensureInitialized();
    return await operation();
  }

  async getCodeMeasurement(): Promise<Uint8Array> {
    this.ensureInitialized();
    return this.codeMeasurement;
  }

  async isDebugMode(): Promise<boolean> {
    return true; // Simulation is always in debug mode
  }

  async shutdown(): Promise<void> {
    this.initialized = false;
  }

  private ensureInitialized(): void {
    if (!this.initialized) {
      throw new Error('TEE provider not initialized');
    }
  }

  private async deriveKey(): Promise<Uint8Array> {
    // Derive a simple key from code measurement for simulation
    const hashBuffer = await webcrypto.subtle.digest('SHA-256', this.codeMeasurement);
    return new Uint8Array(hashBuffer);
  }
}
