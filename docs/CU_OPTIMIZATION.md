# Compute Unit (CU) Optimization Guide

## What are Compute Units?

Compute Units (CUs) are Solana's measure of computational resources consumed by a transaction or program. Every instruction in your program consumes CUs, and optimizing CU usage is critical for:

1. **Cost Efficiency**: Lower CU usage means lower transaction fees
2. **Transaction Limits**: Solana has a 1.4M CU limit per transaction (default 200K)
3. **Network Performance**: Efficient programs help the network process more transactions
4. **Competitive Advantage**: In hackathons, lower CU usage often wins!

## Core Optimization Principles

### 1. Minimize Account Validation

**Bad:**
```rust
pub fn process(ctx: Context<MyContext>) -> Result<()> {
    require!(ctx.accounts.user.is_signer, ErrorCode::Unauthorized);
    require!(ctx.accounts.user.key() == ctx.accounts.state.owner, ErrorCode::WrongOwner);
    // ... more checks
}
```

**Good:**
```rust
#[derive(Accounts)]
pub struct MyContext<'info> {
    #[account(mut, has_one = owner)]
    pub state: Account<'info, State>,
    #[account(signer)]
    pub owner: Signer<'info>,
}
```

**Why?** Anchor's constraint macros are optimized at compile-time and use less CUs than runtime checks.

### 2. Use Zero-Copy for Large Accounts

**Bad:**
```rust
#[account]
pub struct LargeState {
    pub data: [u64; 1000], // Fully deserialized
}
```

**Good:**
```rust
#[account(zero_copy)]
pub struct LargeState {
    pub data: [u64; 1000], // Accessed directly in memory
}
```

**Why?** Zero-copy accounts avoid deserialization overhead, saving significant CUs for large data structures.

### 3. Avoid Unnecessary Logging

**Bad:**
```rust
msg!("Processing instruction...");
msg!("User: {}", ctx.accounts.user.key());
msg!("Amount: {}", amount);
msg!("Timestamp: {}", clock.unix_timestamp);
```

**Good:**
```rust
// Only log critical information or remove logs entirely
msg!("Transfer: {} tokens", amount);
```

**Why?** Each `msg!` call consumes CUs. Remove or minimize logging in production code.

### 4. Optimize Math Operations

**Bad:**
```rust
let result = (a * b) / c;
let power = base.pow(exponent);
```

**Good:**
```rust
// Use checked math only when necessary
let result = a.saturating_mul(b) / c;

// Avoid expensive operations like pow
// Pre-calculate or use bit shifts for powers of 2
let double = value << 1; // Instead of value * 2
```

**Why?** Unchecked operations are faster but risky. Use checked math wisely, and avoid expensive operations.

### 5. Minimize Cross-Program Invocations (CPIs)

**Bad:**
```rust
// Multiple CPIs
token::transfer(cpi_ctx1)?;
token::transfer(cpi_ctx2)?;
token::transfer(cpi_ctx3)?;
```

**Good:**
```rust
// Batch operations or redesign to minimize CPIs
// Each CPI has overhead
token::transfer(cpi_ctx)?;
```

**Why?** Each CPI costs ~1000 CUs in overhead. Minimize CPIs when possible.

### 6. Use Efficient Data Types

**Bad:**
```rust
pub struct State {
    pub description: String,  // Dynamic allocation
    pub values: Vec<u64>,     // Dynamic allocation
}
```

**Good:**
```rust
pub struct State {
    pub description: [u8; 64], // Fixed size
    pub values: [u64; 10],     // Fixed size
}
```

**Why?** Fixed-size types avoid heap allocation and are more CU-efficient.

### 7. Reuse PDA Derivations

**Bad:**
```rust
pub fn process(ctx: Context<MyContext>) -> Result<()> {
    let (pda1, _) = Pubkey::find_program_address(&[b"seed"], &program_id);
    // ... later in code
    let (pda2, _) = Pubkey::find_program_address(&[b"seed"], &program_id);
}
```

**Good:**
```rust
#[derive(Accounts)]
pub struct MyContext<'info> {
    #[account(seeds = [b"seed"], bump)]
    pub pda: Account<'info, State>,
}
```

**Why?** PDA derivation is expensive. Let Anchor handle it or cache the result.

### 8. Minimize Account Reallocation

**Bad:**
```rust
// Growing accounts multiple times
ctx.accounts.state.realloc(new_size1, false)?;
// ... later
ctx.accounts.state.realloc(new_size2, false)?;
```

**Good:**
```rust
// Allocate the correct size upfront
#[account(init, payer = user, space = 8 + 256)]
pub state: Account<'info, State>,
```

**Why?** Reallocation is expensive. Plan your account sizes carefully.

## Advanced Techniques

### 1. Stack vs Heap

```rust
// Stack allocation (fast, limited size)
let array: [u8; 32] = [0; 32];

// Heap allocation (slower, flexible size)
let vec: Vec<u8> = vec![0; 32];
```

Use stack allocation for small, fixed-size data.

### 2. Lazy Evaluation

```rust
// Instead of computing everything upfront
pub fn process(ctx: Context<MyContext>, do_optional: bool) -> Result<()> {
    // Only compute if needed
    if do_optional {
        expensive_computation()?;
    }
    Ok(())
}
```

### 3. Batch Processing

```rust
// Process multiple items in one instruction
pub fn batch_transfer(ctx: Context<BatchTransfer>, amounts: Vec<u64>) -> Result<()> {
    for amount in amounts {
        // Process each transfer
    }
    Ok(())
}
```

### 4. Use Anchor 0.32.1 Features

The hackathon uses Anchor 0.32.1. Key features:
- Improved constraint validation
- Better zero-copy support
- Optimized discriminator checks

## Common CU Costs

| Operation | Approximate CU Cost |
|-----------|---------------------|
| Empty instruction | ~450 CUs |
| Account validation | ~100-300 CUs each |
| PDA derivation | ~1500 CUs |
| CPI call | ~1000 CUs overhead |
| `msg!()` | ~100 CUs per call |
| Account realloc | ~500+ CUs |
| ED25519 verify | ~3000 CUs |
| SHA256 hash | ~250 CUs per 32 bytes |

## Testing Your CU Usage

### Local Testing

```rust
#[cfg(test)]
mod tests {
    use super::*;
    use solana_program_test::*;

    #[tokio::test]
    async fn test_cu_usage() {
        let mut context = program_test().start_with_context().await;

        // Your test code
        let result = process_instruction(&mut context).await;

        // Check CU consumption in logs
        println!("CU consumed: {}", result.units_consumed);
    }
}
```

### Using Blueshift API

The hackathon API returns CU consumption for each submission:

```json
{
  "success": true,
  "results": [{
    "compute_units_consumed": 1234,
    "success": true
  }]
}
```

## Checklist for CU Optimization

- [ ] Use Anchor constraints instead of manual `require!()` checks
- [ ] Remove all unnecessary `msg!()` logging
- [ ] Use zero-copy for accounts > 100 bytes
- [ ] Use fixed-size arrays instead of Vec/String
- [ ] Minimize CPI calls
- [ ] Cache PDA derivations
- [ ] Use appropriate math (saturating vs checked vs unchecked)
- [ ] Avoid account reallocation
- [ ] Use stack allocation for small data
- [ ] Remove dead code and unused imports
- [ ] Test and measure actual CU consumption

## Example: Optimized Counter Program

```rust
use anchor_lang::prelude::*;

declare_id!("22222222222222222222222222222222222222222222");

#[program]
pub mod optimized_counter {
    use super::*;

    pub fn increment(ctx: Context<Increment>) -> Result<()> {
        // No logging - saves CUs
        // Direct field access - saves CUs
        ctx.accounts.counter.count = ctx.accounts.counter.count.saturating_add(1);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Increment<'info> {
    #[account(mut)]
    pub counter: Account<'info, Counter>,
}

#[account]
pub struct Counter {
    pub count: u64,
}
```

## Resources

- [Solana Program Optimization Guide](https://solana.com/docs/programs/debugging#optimization)
- [Anchor Book](https://book.anchor-lang.com/)
- [Blueshift Learning Platform](https://learn.blueshift.gg/en)

## Pro Tips

1. **Profile First**: Don't optimize blindly. Measure what's using CUs.
2. **Trade-offs**: Sometimes readability matters more than 100 CUs.
3. **Iterate**: Submit, measure, optimize, repeat.
4. **Learn from Examples**: Study winning submissions from previous hackathons.
5. **Use the Tools**: The agent has tools to build and test programs automatically.

Happy optimizing!
