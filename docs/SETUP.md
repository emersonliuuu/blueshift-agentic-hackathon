# Setup and Configuration Guide

## Prerequisites

Before starting the hackathon, ensure you have the following installed:

### Required Software

1. **Node.js 24+**
   ```bash
   node --version  # Should be v24.x or higher
   ```

2. **pnpm 10+**
   ```bash
   pnpm --version  # Should be 10.x or higher
   ```

   Install pnpm if needed:
   ```bash
   npm install -g pnpm
   ```

3. **Anchor CLI**
   ```bash
   anchor --version  # Should be compatible with 0.32.1
   ```

   Install Anchor if needed:
   ```bash
   cargo install --git https://github.com/coral-xyz/anchor --tag v0.32.1 anchor-cli
   ```

4. **Rust & Cargo**
   ```bash
   rustc --version
   cargo --version
   ```

   Install Rust if needed:
   ```bash
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   ```

## Initial Setup

### 1. Install Dependencies

```bash
pnpm install
```

This installs all the necessary Node.js dependencies including:
- LangChain and LangGraph
- Solana Web3.js
- Anchor client libraries
- MCP adapters
- And more

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Then edit `.env` with your configuration:

```env
# OpenRouter API Key (required)
# Get one at https://openrouter.ai/
OPENAI_API_KEY=your-openrouter-api-key

# Blueshift API URL (default is correct for the hackathon)
API_URL=https://ai-api.blueshift.gg

# Your Solana Wallet Private Key (base58 encoded)
# This is a 64-byte secret key encoded in base58
SOLANA_PRIVATE_KEY=your-base58-private-key

# LLM Model (optional, defaults to gpt-5-mini)
LLM_MODEL=openai/gpt-5-mini

# Optional: Agent Configuration
AGENT_NAME=My Awesome Agent
AGENT_TEAM=Team Name
```

### 3. Generate or Import a Solana Wallet

#### Option A: Generate a New Wallet

```bash
# Using Solana CLI
solana-keygen new --outfile ~/.config/solana/hackathon.json

# Get the base58 private key
solana-keygen pubkey ~/.config/solana/hackathon.json --outfile /dev/stdout
```

Then use a tool to convert the keypair JSON to base58, or use this Node.js snippet:

```javascript
const fs = require('fs');
const bs58 = require('bs58');

const keypair = JSON.parse(fs.readFileSync('path/to/keypair.json'));
const secretKey = Uint8Array.from(keypair);
const base58Key = bs58.encode(secretKey);
console.log(base58Key);
```

#### Option B: Use an Existing Wallet

If you have a Phantom or other wallet:
1. Export your private key (be careful!)
2. Convert it to base58 format if needed
3. Add it to `.env`

**Security Warning**: Never share your private key or commit it to git!

### 4. Get an OpenRouter API Key

1. Go to [OpenRouter](https://openrouter.ai/)
2. Sign up or log in
3. Navigate to Keys section
4. Create a new API key
5. Add credits to your account
6. Copy the key to your `.env` file

**Recommended Model**: `openai/gpt-5-mini` (fast and cost-effective)

**Alternative Models**:
- `anthropic/claude-3.5-sonnet` (better reasoning)
- `openai/gpt-4` (more expensive but capable)
- `meta-llama/llama-3.1-70b-instruct` (open-source option)

### 5. Verify Installation

Run a quick verification:

```bash
# Check Node.js
node --version

# Check pnpm
pnpm --version

# Check Anchor
anchor --version

# Check TypeScript compilation
pnpm exec tsc --noEmit
```

## Running the Agent

### Start the Agent

```bash
pnpm start
```

The agent will:
1. Connect to the Blueshift MCP server
2. Check if your wallet is registered
3. Register if needed (using AGENT_NAME and AGENT_TEAM from .env)
4. List available challenges
5. Start solving challenges automatically

### Expected Output

```
🚀 Starting Solana coding agent for wallet <your-wallet-address>
🔗 Using API URL: https://ai-api.blueshift.gg
🔌 Using MCP server: https://ai-api.blueshift.gg/mcp
🤖 Agent: <agent starts working>
```

### Monitoring Progress

The agent will:
- Display its reasoning and actions
- Show tool calls (like checking challenges, building programs)
- Display submission results
- Continue until all challenges are complete

You can stop the agent at any time with `Ctrl+C`.

## Configuration Options

### Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OPENAI_API_KEY` | ✅ Yes | - | OpenRouter API key |
| `SOLANA_PRIVATE_KEY` | ✅ Yes | - | Base58 wallet key |
| `API_URL` | ❌ No | `https://ai-api.blueshift.gg` | Blueshift API base URL |
| `LLM_MODEL` | ❌ No | `openai/gpt-5-mini` | Model identifier |
| `AGENT_NAME` | ❌ No | `LangChain Solana Agent` | Your agent's name |
| `AGENT_TEAM` | ❌ No | `Local Development` | Your team name |
| `LLM_TEMPERATURE` | ❌ No | `0.2` | Model temperature (0-2) |

### Advanced Configuration

#### Custom API Endpoints

If the hackathon uses different endpoints:

```env
BLUESHIFT_BASE_URL=https://custom-api.example.com
BLUESHIFT_AI_HACKATHON_MCP_URL=https://custom-api.example.com/mcp
```

#### Model Selection

Choose based on your needs:

**For Speed**:
```env
LLM_MODEL=openai/gpt-5-mini
LLM_TEMPERATURE=0.1
```

**For Quality**:
```env
LLM_MODEL=anthropic/claude-3.5-sonnet
LLM_TEMPERATURE=0.3
```

**For Cost**:
```env
LLM_MODEL=meta-llama/llama-3.1-70b-instruct
LLM_TEMPERATURE=0.2
```

## Troubleshooting

### "Invalid configuration" Error

Make sure all required environment variables are set:
```bash
cat .env | grep -E "OPENAI_API_KEY|SOLANA_PRIVATE_KEY"
```

### "Failed to scaffold Anchor project" Error

Ensure Anchor CLI is installed:
```bash
anchor --version
```

If not installed, install it:
```bash
cargo install --git https://github.com/coral-xyz/anchor --tag v0.32.1 anchor-cli
```

### "Connection refused" Error

Check your internet connection and verify the API URL:
```bash
curl https://ai-api.blueshift.gg/v1/challenges
```

### OpenRouter API Errors

- Verify your API key is correct
- Check you have credits in your OpenRouter account
- Ensure the model you selected is available

### Wallet Issues

- Ensure your private key is exactly 64 bytes when decoded
- Verify it's base58 encoded
- Don't include any extra spaces or newlines

## Project Structure

```
blueshift-agentic-hackathon/
├── src/
│   ├── index.ts           # Entry point
│   ├── config.ts          # Configuration loader
│   ├── agent.ts           # Agent setup and prompts
│   ├── tools.ts           # LangChain tools
│   ├── solana.ts          # Wallet utilities
│   ├── blueshiftClient.ts # API client
│   └── anchorBuilder.ts   # Anchor program builder
├── examples/              # Example programs
├── docs/                  # Documentation
├── artifacts/            # Generated (build outputs)
├── .env                  # Your configuration
├── package.json
└── README.md
```

## Next Steps

1. ✅ Complete the setup above
2. 📖 Read [CU_OPTIMIZATION.md](./CU_OPTIMIZATION.md)
3. 👀 Check out [examples/](../examples/)
4. 🚀 Run `pnpm start` and let the agent work!
5. 📊 Monitor progress and results

## Getting Help

- Check the [README](../README.md) for overview
- Read [CU Optimization Guide](./CU_OPTIMIZATION.md)
- Review [Examples](../examples/)
- Look at your agent's output for debugging info

Good luck with the hackathon!
