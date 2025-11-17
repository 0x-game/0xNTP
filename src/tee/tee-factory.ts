/**
 * TEE Provider Factory
 * Creates appropriate TEE provider based on platform detection or configuration
 */

import { ITEEProvider, TEEPlatform } from './interfaces.js';
import { IntelSGXProvider } from './providers/intel-sgx-provider.js';
import { AMDSEVProvider } from './providers/amd-sev-provider.js';
import { ARMTrustZoneProvider } from './providers/arm-trustzone-provider.js';
import { SimulationProvider } from './providers/simulation-provider.js';

export class TEEFactory {
  /**
   * Create a TEE provider for the specified platform
   * @param platform - TEE platform to use
   */
  static createProvider(platform: TEEPlatform): ITEEProvider {
    switch (platform) {
      case TEEPlatform.INTEL_SGX:
        return new IntelSGXProvider();
      
      case TEEPlatform.AMD_SEV_SNP:
        return new AMDSEVProvider();
      
      case TEEPlatform.ARM_TRUSTZONE:
        return new ARMTrustZoneProvider();
      
      case TEEPlatform.SIMULATION:
        return new SimulationProvider();
      
      default:
        throw new Error(`Unsupported TEE platform: ${platform}`);
    }
  }

  /**
   * Auto-detect available TEE platform and create provider
   * Falls back to simulation if no hardware TEE is available
   */
  static async createAutoDetected(): Promise<ITEEProvider> {
    const platform = await this.detectPlatform();
    return this.createProvider(platform);
  }

  /**
   * Detect available TEE platform
   */
  private static async detectPlatform(): Promise<TEEPlatform> {
    // TODO: Implement actual platform detection
    // This would check for:
    // - Intel SGX: Check CPUID and /dev/sgx_enclave
    // - AMD SEV-SNP: Check CPUID and /dev/sev-guest
    // - ARM TrustZone: Check /dev/tee* devices
    
    // For now, default to simulation
    return TEEPlatform.SIMULATION;
  }
}
