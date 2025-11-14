#!/usr/bin/env tsx
/**
 * Wallet Generation Utility
 *
 * Generates a new Solana wallet and outputs the base58 private key
 * for use with the hackathon agent.
 *
 * Usage:
 *   pnpm exec tsx scripts/generate-wallet.ts
 */

import { Keypair } from "@solana/web3.js";
import bs58 from "bs58";

function generateWallet() {
  // Generate a new random keypair
  const keypair = Keypair.generate();

  // Get the public key (wallet address)
  const publicKey = keypair.publicKey.toBase58();

  // Get the secret key in base58 format
  const secretKeyBase58 = bs58.encode(keypair.secretKey);

  console.log("\n🔑 New Wallet Generated!");
  console.log("=" .repeat(80));
  console.log("\n📍 Public Key (Address):");
  console.log(publicKey);
  console.log("\n🔐 Secret Key (Base58 - KEEP THIS PRIVATE!):");
  console.log(secretKeyBase58);
  console.log("\n⚠️  SECURITY WARNING:");
  console.log("- Never share your secret key with anyone");
  console.log("- Never commit it to version control");
  console.log("- Store it securely (password manager, encrypted file, etc.)");
  console.log("\n📝 Next Steps:");
  console.log("1. Copy the secret key above");
  console.log("2. Add it to your .env file as SOLANA_PRIVATE_KEY");
  console.log("3. (Optional) Fund this wallet if needed for testing");
  console.log("\n" + "=".repeat(80) + "\n");
}

// Run the generator
generateWallet();
