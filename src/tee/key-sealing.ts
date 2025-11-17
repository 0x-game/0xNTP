/**
 * Key Sealing Service
 * Handles cryptographic key generation and sealing within TEE
 */

import { webcrypto } from 'node:crypto';
import { IKeySealing, KeyPair, SealedData, ITEEProvider } from './interfaces.js';

export class KeySealingService implements IKeySealing {
  constructor(private teeProvider: ITEEProvider) {}

  async generateAndSealKeyPair(): Promise<SealedData> {
    return await this.teeProvider.executeSecure(async () => {
      // Generate ECDSA key pair using secp256k1 curve
      // Note: WebCrypto doesn't support secp256k1, so this is a placeholder
      // In production, use a library like @noble/secp256k1
      
      const keyPair = await this.generateKeyPair();
      return await this.sealKeyPair(keyPair);
    });
  }

  async unsealKeyPair(sealedKey: SealedData): Promise<KeyPair> {
    return await this.teeProvider.executeSecure(async () => {
      const unsealed = await this.teeProvider.unsealData(sealedKey);
      
      // Parse the unsealed data back into a key pair
      // Format: [32 bytes private key][33 bytes public key]
      if (unsealed.length !== 65) {
        throw new Error('Invalid sealed key format');
      }

      return {
        privateKey: unsealed.slice(0, 32),
        publicKey: unsealed.slice(32, 65)
      };
    });
  }

  async sealKeyPair(keyPair: KeyPair): Promise<SealedData> {
    return await this.teeProvider.executeSecure(async () => {
      // Combine private and public keys into single buffer
      const combined = new Uint8Array(keyPair.privateKey.length + keyPair.publicKey.length);
      combined.set(keyPair.privateKey, 0);
      combined.set(keyPair.publicKey, keyPair.privateKey.length);

      return await this.teeProvider.sealData(combined);
    });
  }

  /**
   * Generate a new ECDSA key pair
   * TODO: Replace with actual secp256k1 implementation
   */
  private async generateKeyPair(): Promise<KeyPair> {
    // Placeholder: Generate random bytes for keys
    // In production, use proper secp256k1 key generation
    const privateKey = new Uint8Array(32);
    webcrypto.getRandomValues(privateKey);

    // Placeholder: Derive public key (in reality, this would be EC point multiplication)
    const publicKey = new Uint8Array(33);
    publicKey[0] = 0x02; // Compressed public key prefix
    webcrypto.getRandomValues(publicKey.subarray(1));

    return { privateKey, publicKey };
  }
}
