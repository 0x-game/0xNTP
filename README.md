# CCA-NTP System

Confidential Compute Attested Network Time Protocol System for Smart Contracts

## Overview

The CCA-NTP system provides cryptographically verifiable timestamps from Trusted Execution Environments (TEEs) for blockchain applications. It addresses the oracle problem for temporal data by ensuring timestamps originate from secure, tamper-proof sources with cryptographic attestation.

## Project Structure

```
src/
├── tee/                    # TEE abstraction layer
│   ├── interfaces.ts       # Core TEE interfaces
│   ├── tee-factory.ts      # TEE provider factory
│   ├── key-sealing.ts      # Key sealing service
│   └── providers/          # TEE platform implementations
│       ├── intel-sgx-provider.ts
│       ├── amd-sev-provider.ts
│       ├── arm-trustzone-provider.ts
│       └── simulation-provider.ts
├── services/               # Time Oracle services
├── attestation/            # Attestation Service components
├── api/                    # API Gateway components
├── contracts/              # Smart contract verifier
└── utils/                  # Utility functions
```

## Supported TEE Platforms

- **Intel SGX** - Primary target for x86 deployments
- **AMD SEV-SNP** - For AMD-based confidential VMs
- **ARM TrustZone** - For edge and mobile deployments
- **Simulation** - For testing without hardware TEE

## Getting Started

### Installation

```bash
npm install
```

### Build

```bash
npm run build
```

### Test

```bash
npm test
```

## TEE Abstraction Layer

The TEE abstraction layer provides a unified interface for working with different TEE technologies:

### Core Interfaces

- `ITEEProvider` - Main interface for TEE operations
- `IAttestationVerifier` - Attestation report verification
- `IKeySealing` - Cryptographic key management

### Usage Example

```typescript
import { TEEFactory, TEEPlatform } from './tee';

// Create a TEE provider
const provider = TEEFactory.createProvider(TEEPlatform.INTEL_SGX);
await provider.initialize();

// Generate attestation
const nonce = new Uint8Array(32);
const attestation = await provider.generateAttestation(nonce);

// Seal data
const data = new TextEncoder().encode('secret data');
const sealed = await provider.sealData(data);

// Unseal data
const unsealed = await provider.unsealData(sealed);
```

## Requirements Mapping

This implementation addresses the following requirements:

- **Requirement 4.1**: All timestamp generation and time synchronization occurs within TEE
- **Requirement 4.2**: Signing keys are sealed within TEE and cannot be extracted
- **Requirement 4.3**: Attestation reports generated for each Time Oracle instance
- **Requirement 4.5**: No unattested code path can generate valid timestamps

## Development Status

This is the initial project structure with TEE abstraction layer. Additional components will be implemented in subsequent tasks.

## License

MIT
