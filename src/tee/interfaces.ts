/**
 * Core TEE abstraction interfaces for CCA-NTP System
 * Supports Intel SGX, AMD SEV-SNP, and ARM TrustZone
 */

/**
 * TEE platform types supported by the system
 */
export enum TEEPlatform {
  INTEL_SGX = 'INTEL_SGX',
  AMD_SEV_SNP = 'AMD_SEV_SNP',
  ARM_TRUSTZONE = 'ARM_TRUSTZONE',
  SIMULATION = 'SIMULATION' // For testing
}

/**
 * Attestation report structure
 * Contains cryptographic proof of TEE integrity
 */
export interface AttestationReport {
  platform: TEEPlatform;
  report: Uint8Array;
  codeHash: Uint8Array;
  timestamp: bigint;
  nonce: Uint8Array;
}

/**
 * Sealed data structure for persistent storage within TEE
 */
export interface SealedData {
  platform: TEEPlatform;
  sealedBlob: Uint8Array;
  metadata?: Record<string, unknown>;
}

/**
 * Key pair structure for cryptographic operations
 */
export interface KeyPair {
  publicKey: Uint8Array;
  privateKey: Uint8Array;
}

/**
 * Core TEE provider interface
 * All TEE implementations must implement this interface
 */
export interface ITEEProvider {
  /**
   * Get the TEE platform type
   */
  getPlatform(): TEEPlatform;

  /**
   * Initialize the TEE environment
   * Must be called before any other operations
   */
  initialize(): Promise<void>;

  /**
   * Generate an attestation report
   * @param nonce - Unique nonce for anti-replay protection
   * @param userData - Optional user data to include in attestation
   */
  generateAttestation(nonce: Uint8Array, userData?: Uint8Array): Promise<AttestationReport>;

  /**
   * Seal data for persistent storage
   * Data can only be unsealed by the same TEE instance
   * @param data - Data to seal
   */
  sealData(data: Uint8Array): Promise<SealedData>;

  /**
   * Unseal previously sealed data
   * @param sealedData - Sealed data to unseal
   */
  unsealData(sealedData: SealedData): Promise<Uint8Array>;

  /**
   * Execute code within the secure TEE boundary
   * @param operation - Function to execute securely
   */
  executeSecure<T>(operation: () => T | Promise<T>): Promise<T>;

  /**
   * Get the code measurement (hash) of the running TEE code
   */
  getCodeMeasurement(): Promise<Uint8Array>;

  /**
   * Check if the TEE is in debug mode (should be false in production)
   */
  isDebugMode(): Promise<boolean>;

  /**
   * Cleanup and shutdown the TEE environment
   */
  shutdown(): Promise<void>;
}

/**
 * Attestation verifier interface
 * Used by the Attestation Service to verify reports
 */
export interface IAttestationVerifier {
  /**
   * Verify an attestation report
   * @param report - Attestation report to verify
   * @param expectedCodeHash - Expected code measurement
   * @param maxAge - Maximum report age in seconds
   */
  verifyAttestation(
    report: AttestationReport,
    expectedCodeHash: Uint8Array,
    maxAge: number
  ): Promise<AttestationVerificationResult>;
}

/**
 * Result of attestation verification
 */
export interface AttestationVerificationResult {
  isValid: boolean;
  errorCode?: string;
  errorMessage?: string;
  reportAge: number;
  teeType: TEEPlatform;
}

/**
 * Key sealing interface for cryptographic key management
 */
export interface IKeySealing {
  /**
   * Generate and seal a new key pair
   */
  generateAndSealKeyPair(): Promise<SealedData>;

  /**
   * Unseal a key pair
   * @param sealedKey - Sealed key data
   */
  unsealKeyPair(sealedKey: SealedData): Promise<KeyPair>;

  /**
   * Seal an existing key pair
   * @param keyPair - Key pair to seal
   */
  sealKeyPair(keyPair: KeyPair): Promise<SealedData>;
}
