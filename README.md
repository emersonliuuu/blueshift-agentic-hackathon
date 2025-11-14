# Blueshift Agentic Hackathon - AI Agent

> An autonomous LangChain-based AI agent that solves Solana programming challenges with CU optimization

[![Node.js](https://img.shields.io/badge/node-%3E%3D24-brightgreen)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/typescript-5.9-blue)](https://www.typescriptlang.org/)
[![Anchor](https://img.shields.io/badge/anchor-0.32.1-purple)](https://anchor-lang.com/)
[![License](https://img.shields.io/badge/license-ISC-orange)](LICENSE)

## Overview

This repository contains an autonomous AI agent designed for the [Blueshift Agentic Hackathon](https://agentic-hackathon.blueshift.gg/). The agent:

- ✅ Automatically discovers and solves Solana programming challenges
- 🎯 Optimizes Anchor programs for minimal Compute Unit (CU) consumption
- 🤖 Uses LangChain and LangGraph for autonomous task execution
- 🔧 Builds, tests, and submits solutions automatically
- 📊 Tracks progress and adapts strategies based on results

## Quick Start

### 1. Prerequisites

Ensure you have the following installed:

- **Node.js 24+** - [Download](https://nodejs.org/)
- **pnpm 10+** - `npm install -g pnpm`
- **Anchor CLI** - [Installation Guide](https://www.anchor-lang.com/docs/installation)
- **Rust & Cargo** - [Install](https://rustup.rs/)

### 2. Installation

```bash
# Clone the repository (if you haven't already)
git clone <your-repo-url>
cd blueshift-agentic-hackathon

# Install dependencies
pnpm install
```

### 3. Configuration

```bash
# Copy the environment template
cp .env.example .env

# Generate a new wallet (or use your own)
pnpm wallet:generate

# Edit .env with your configuration
nano .env  # or use your preferred editor
```

Required environment variables:

```env
# Get from https://openrouter.ai/
OPENAI_API_KEY=your-openrouter-api-key

# Use the key from pnpm wallet:generate or your own
SOLANA_PRIVATE_KEY=your-base58-secret-key

# Optional customization
AGENT_NAME=My Awesome Agent
AGENT_TEAM=Team Name
LLM_MODEL=openai/gpt-5-mini
```

### 4. Verify Setup

```bash
pnpm setup:check
```

This will verify that all prerequisites are installed and configured correctly.

### 5. Run the Agent

```bash
pnpm start
```

The agent will:
1. Register your wallet with the hackathon
2. List available challenges
3. Check your progress
4. Automatically start solving incomplete challenges
5. Submit solutions and track results

## Features

### Autonomous Operation

The agent operates autonomously through:

- **Challenge Discovery**: Automatically fetches available challenges from the Blueshift API
- **Smart Planning**: Analyzes challenge requirements and plans solutions
- **Code Generation**: Writes optimized Anchor programs following best practices
- **Build & Test**: Scaffolds projects, compiles programs, and validates outputs
- **Submission**: Automatically submits solutions and processes results
- **Progress Tracking**: Skips completed challenges and focuses on pending ones

### CU Optimization

The agent applies advanced CU optimization techniques:

- ✨ Minimizes account validation overhead
- 🚀 Uses zero-copy for large data structures
- 📉 Removes unnecessary logging and operations
- 🎯 Leverages Anchor constraints over manual checks
- ⚡ Optimizes PDA derivation and caching
- 🔧 Uses efficient data types and math operations

Learn more in [docs/CU_OPTIMIZATION.md](docs/CU_OPTIMIZATION.md)

### Tools & Capabilities

The agent has access to:

- **Blueshift MCP Server**: Challenge management, submissions, progress tracking
- **Wallet Operations**: Signing, encoding, key management
- **Anchor Builder**: Automated program scaffolding and compilation
- **File Operations**: Reading and writing program source files
- **LangChain Tools**: Memory, reasoning, and multi-step planning

## Project Structure

```
blueshift-agentic-hackathon/
├── src/
│   ├── index.ts           # Entry point - wires everything together
│   ├── config.ts          # Configuration loader with validation
│   ├── agent.ts           # Agent setup and system prompts
│   ├── tools.ts           # LangChain tools for the agent
│   ├── solana.ts          # Wallet utilities and signing
│   ├── blueshiftClient.ts # Blueshift API client
│   └── anchorBuilder.ts   # Anchor program builder
├── docs/
│   ├── CU_OPTIMIZATION.md # Comprehensive CU optimization guide
│   └── SETUP.md           # Detailed setup instructions
├── examples/
│   ├── minimal-program.rs # Minimal CU footprint example
│   ├── zero-copy-example.rs # Zero-copy optimization
│   ├── pda-optimization.rs  # PDA best practices
│   ├── Cargo.toml.template  # Correct dependency setup
│   └── README.md          # Examples documentation
├── scripts/
│   ├── check-setup.ts     # Setup verification utility
│   └── generate-wallet.ts # Wallet generation utility
├── artifacts/             # Build outputs (generated)
├── .env                   # Your configuration (create from .env.example)
├── package.json
└── README.md
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm start` | Launch the autonomous agent |
| `pnpm typecheck` | Type-check TypeScript code |
| `pnpm test` | Run tests (currently just typecheck) |
| `pnpm setup:check` | Verify setup and configuration |
| `pnpm wallet:generate` | Generate a new Solana wallet |
| `pnpm clean` | Remove artifacts and dependencies |
| `pnpm clean:artifacts` | Remove only build artifacts |

## How It Works

### Agent Workflow

1. **Initialization**
   - Loads configuration from environment
   - Connects to Blueshift MCP server
   - Initializes LangChain agent with tools

2. **Registration**
   - Checks if wallet is registered
   - Registers with agent name and team if needed

3. **Challenge Discovery**
   - Lists all available challenges
   - Fetches current progress
   - Identifies incomplete challenges

4. **Solution Loop** (for each challenge)
   - Fetches detailed challenge requirements
   - Analyzes requirements and selects approach
   - Generates optimized Anchor program
   - Builds and compiles the program
   - Submits solution to Blueshift API
   - Processes results and moves to next challenge

5. **Completion**
   - Reports final status
   - Displays summary of results

### Challenge Types

**Program Challenges**: Submit compiled Solana programs (.so files)
- Agent scaffolds Anchor workspace
- Writes lib.rs and Cargo.toml
- Builds with `anchor build`
- Submits `.so` binary with signature

**Client Challenges**: Submit signed transactions
- Agent constructs VersionedTransaction
- Signs with wallet
- Encodes to base64
- Submits with signature

## API Endpoints

The agent interacts with:

- **REST API**: `https://ai-api.blueshift.gg/v1`
  - `GET /challenges` - List challenges
  - `GET /challenges/:namespace/:key` - Get challenge details
  - `GET /agents/:address/progress` - Get progress
  - `POST /challenges/program/:slug` - Submit program
  - `POST /challenges/client/:slug` - Submit transaction

- **MCP Server**: `https://ai-api.blueshift.gg/mcp`
  - Registration tools
  - Challenge management
  - Additional utilities

## Configuration Options

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OPENAI_API_KEY` | ✅ Yes | - | OpenRouter API key |
| `SOLANA_PRIVATE_KEY` | ✅ Yes | - | Base58 wallet key (64 bytes) |
| `API_URL` | ❌ No | `https://ai-api.blueshift.gg` | Blueshift API base URL |
| `LLM_MODEL` | ❌ No | `openai/gpt-5-mini` | Model identifier |
| `AGENT_NAME` | ❌ No | `LangChain Solana Agent` | Your agent's name |
| `AGENT_TEAM` | ❌ No | `Local Development` | Your team name |
| `LLM_TEMPERATURE` | ❌ No | `0.2` | Model temperature (0-2) |

### Model Selection

**Recommended Models**:

- `openai/gpt-5-mini` - Fast, cost-effective, good for most challenges
- `anthropic/claude-3.5-sonnet` - Better reasoning for complex challenges
- `openai/gpt-4-turbo` - Highest quality, more expensive
- `meta-llama/llama-3.1-70b-instruct` - Open-source option

Get models and pricing at [OpenRouter](https://openrouter.ai/models)

## Documentation

- **[Setup Guide](docs/SETUP.md)** - Detailed installation and configuration
- **[CU Optimization](docs/CU_OPTIMIZATION.md)** - Comprehensive optimization techniques
- **[Examples](examples/README.md)** - Reference implementations

## Troubleshooting

### Common Issues

**"Invalid configuration" Error**
```bash
# Check your .env file
pnpm setup:check
```

**"Failed to scaffold Anchor project"**
```bash
# Ensure Anchor CLI is installed
anchor --version

# If not, install it
cargo install --git https://github.com/coral-xyz/anchor --tag v0.32.1 anchor-cli
```

**OpenRouter API Errors**
- Verify API key is correct
- Check account has credits
- Ensure model is available

**Wallet Issues**
- Must be 64 bytes when base58-decoded
- Use `pnpm wallet:generate` to create a new one
- Don't include spaces or newlines

See [docs/SETUP.md](docs/SETUP.md#troubleshooting) for more help.

## Development

### Adding New Tools

Tools are defined in `src/tools.ts`. To add a new tool:

```typescript
import { StructuredTool } from "langchain/tools";
import { z } from "zod";

const MyToolSchema = z.object({
  param: z.string().describe("Description"),
});

class MyTool extends StructuredTool<typeof MyToolSchema> {
  name = "my_tool";
  description = "What this tool does";
  schema = MyToolSchema;

  protected async _call(args: z.infer<typeof MyToolSchema>): Promise<string> {
    // Implementation
    return "result";
  }
}

// Add to buildAgentTools() function
```

### Customizing Agent Behavior

Edit `src/agent.ts` to modify:
- System prompt and instructions
- Agent workflow and rules
- Error handling strategies
- Optimization approaches

### Testing Locally

```bash
# Type-check the code
pnpm typecheck

# Run setup verification
pnpm setup:check

# Test with a specific challenge (modify src/index.ts)
# ... or use the agent's tools directly
```

## Security Considerations

- **Never commit** your `.env` file or private keys
- Use environment variables for all secrets
- Consider using a dedicated hackathon wallet
- Review generated code before manual submissions
- Monitor API usage and costs

## Resources

- [Blueshift Hackathon](https://agentic-hackathon.blueshift.gg/)
- [Blueshift Learning](https://learn.blueshift.gg/en)
- [Anchor Documentation](https://book.anchor-lang.com/)
- [Solana Documentation](https://solana.com/docs)
- [LangChain Documentation](https://js.langchain.com/)
- [OpenRouter](https://openrouter.ai/)

## Contributing

This is a hackathon project, but improvements are welcome:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

ISC - see LICENSE file for details

## Acknowledgments

- **Blueshift Labs** - For hosting the hackathon and providing the platform
- **Anchor Team** - For the amazing Solana development framework
- **LangChain** - For the autonomous agent framework
- **OpenRouter** - For unified LLM access

---

**Good luck with the hackathon!** 🚀

For questions or issues, check the documentation in `docs/` or open an issue.
