#!/usr/bin/env tsx
/**
 * Setup Verification Utility
 *
 * Checks if your environment is properly configured for the hackathon.
 *
 * Usage:
 *   pnpm exec tsx scripts/check-setup.ts
 */

import * as dotenv from "dotenv";
import { existsSync } from "fs";
import { execSync } from "child_process";
import bs58 from "bs58";

dotenv.config();

interface CheckResult {
  name: string;
  status: "✅" | "⚠️" | "❌";
  message: string;
}

const results: CheckResult[] = [];

function check(name: string, condition: boolean, message: string, isWarning = false): void {
  results.push({
    name,
    status: condition ? "✅" : isWarning ? "⚠️" : "❌",
    message: condition ? `${name}: OK` : `${name}: ${message}`,
  });
}

function checkCommand(command: string, name: string): boolean {
  try {
    execSync(`which ${command}`, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function getVersion(command: string): string {
  try {
    return execSync(`${command} --version`, { encoding: "utf8" }).trim().split("\n")[0];
  } catch {
    return "unknown";
  }
}

console.log("\n🔍 Checking Hackathon Setup...\n");

// Check Node.js version
const nodeVersion = process.version;
const nodeMajor = parseInt(nodeVersion.slice(1).split(".")[0]);
check(
  "Node.js",
  nodeMajor >= 24,
  `Version ${nodeVersion} found, but >= 24 is required. Please upgrade.`
);
if (nodeMajor >= 24) {
  console.log(`   Version: ${nodeVersion}`);
}

// Check pnpm
const hasPnpm = checkCommand("pnpm", "pnpm");
check("pnpm", hasPnpm, "Not found. Install with: npm install -g pnpm");
if (hasPnpm) {
  console.log(`   Version: ${getVersion("pnpm")}`);
}

// Check Anchor
const hasAnchor = checkCommand("anchor", "Anchor CLI");
check(
  "Anchor CLI",
  hasAnchor,
  "Not found. Install with: cargo install --git https://github.com/coral-xyz/anchor --tag v0.32.1 anchor-cli"
);
if (hasAnchor) {
  console.log(`   Version: ${getVersion("anchor")}`);
}

// Check Rust
const hasRust = checkCommand("cargo", "Rust/Cargo");
check(
  "Rust/Cargo",
  hasRust,
  "Not found. Install with: curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh",
  true // Warning only, as Anchor install will prompt for it
);
if (hasRust) {
  console.log(`   Version: ${getVersion("cargo")}`);
}

console.log("\n📁 Checking Configuration Files...\n");

// Check .env file
const hasEnvFile = existsSync(".env");
check(".env file", hasEnvFile, "Not found. Copy .env.example to .env and configure it.");

// Check environment variables
if (hasEnvFile) {
  const hasOpenAiKey = !!process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "your-openrouter-api-key";
  check(
    "OPENAI_API_KEY",
    hasOpenAiKey,
    "Not set or still has placeholder value. Get a key from https://openrouter.ai/"
  );

  const hasSolanaKey =
    !!process.env.SOLANA_PRIVATE_KEY && process.env.SOLANA_PRIVATE_KEY !== "replace-with-base58-secret";
  check(
    "SOLANA_PRIVATE_KEY",
    hasSolanaKey,
    "Not set or still has placeholder value. Generate one with: pnpm exec tsx scripts/generate-wallet.ts"
  );

  // Validate Solana private key format
  if (hasSolanaKey && process.env.SOLANA_PRIVATE_KEY) {
    try {
      const decoded = bs58.decode(process.env.SOLANA_PRIVATE_KEY);
      const isValid = decoded.length === 64;
      check(
        "Private Key Format",
        isValid,
        `Invalid format: decoded to ${decoded.length} bytes, expected 64 bytes`
      );
    } catch (e) {
      check("Private Key Format", false, "Invalid base58 encoding");
    }
  }

  const apiUrl = process.env.API_URL || "https://ai-api.blueshift.gg";
  check("API_URL", true, ""); // Always OK, has default
  console.log(`   Value: ${apiUrl}`);

  const model = process.env.LLM_MODEL || "openai/gpt-5-mini";
  check("LLM_MODEL", true, ""); // Always OK, has default
  console.log(`   Value: ${model}`);
}

// Check node_modules
const hasNodeModules = existsSync("node_modules");
check(
  "Dependencies",
  hasNodeModules,
  "node_modules not found. Run: pnpm install",
  true
);

console.log("\n📊 Setup Summary:\n");

const errors = results.filter((r) => r.status === "❌");
const warnings = results.filter((r) => r.status === "⚠️");
const success = results.filter((r) => r.status === "✅");

results.forEach((result) => {
  if (result.message) {
    console.log(`${result.status} ${result.message}`);
  }
});

console.log("\n" + "=".repeat(80));
console.log(`\n✅ Passed: ${success.length}`);
if (warnings.length > 0) {
  console.log(`⚠️  Warnings: ${warnings.length}`);
}
if (errors.length > 0) {
  console.log(`❌ Errors: ${errors.length}`);
}

if (errors.length === 0) {
  console.log("\n🎉 Setup looks good! You're ready to run the agent.");
  console.log("\nNext steps:");
  console.log("1. Run: pnpm start");
  console.log("2. Monitor the agent's progress");
  console.log("3. Check the results\n");
  process.exit(0);
} else {
  console.log("\n❌ Please fix the errors above before running the agent.\n");
  console.log("Need help? Check docs/SETUP.md for detailed instructions.\n");
  process.exit(1);
}
