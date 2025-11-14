# Anchor Program Examples

This directory contains reference implementations demonstrating CU optimization techniques for the Blueshift Agentic Hackathon.

## Examples

### 1. Minimal Program (`minimal-program.rs`)
- Demonstrates the absolute minimum CU footprint
- Basic account initialization and updates
- No logging or unnecessary operations
- **Use Case**: Simple state management challenges

### 2. Zero-Copy Example (`zero-copy-example.rs`)
- Shows how to use `#[account(zero_copy)]` for large data structures
- Avoids deserialization overhead
- Efficient for accounts > 100 bytes
- **Use Case**: Challenges involving large arrays or data storage

### 3. PDA Optimization (`pda-optimization.rs`)
- Demonstrates efficient PDA usage with Anchor constraints
- Avoids manual PDA derivation (saves ~1500 CUs)
- Shows proper seed and bump handling
- **Use Case**: Challenges requiring derived addresses

### 4. Cargo.toml Template (`Cargo.toml.template`)
- Correct dependency configuration for the hackathon
- Must use `anchor-lang = "0.32.1"`
- Explains what NOT to include

## Key Principles Applied

All examples follow these CU optimization principles:

1. **No Logging**: `msg!()` calls removed to save CUs
2. **Anchor Constraints**: Use `#[account(...)]` instead of manual checks
3. **Fixed-Size Data**: Avoid Vec, String, and dynamic allocations
4. **Minimal Operations**: Only essential computations
5. **Proper Program ID**: Always use `declare_id!("22222222222222222222222222222222222222222222")`

## Using These Examples

### With the Agent

The agent can use these as templates when solving challenges:

```typescript
// The agent will automatically:
1. Read the challenge requirements
2. Select an appropriate template
3. Customize it for the specific challenge
4. Build and submit using the anchor_create_program tool
```

### Manual Development

1. Copy the relevant example
2. Modify for your specific challenge
3. Ensure you use the correct program ID
4. Test locally if possible
5. Submit via the agent's tools

## Testing Your Program

The agent has tools to build and test programs:

- `anchor_create_program`: Scaffolds and builds a new program
- `read_file`: Inspects generated files
- `write_file`: Modifies source files
- `run_anchor_build`: Rebuilds after modifications
- `blueshift_attempt_program`: Submits the compiled program

## Common Patterns

### Initialize Pattern
```rust
pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
    let account = &mut ctx.accounts.account;
    account.authority = ctx.accounts.authority.key();
    // Initialize other fields
    Ok(())
}
```

### Update Pattern
```rust
pub fn update(ctx: Context<Update>, new_value: T) -> Result<()> {
    ctx.accounts.account.field = new_value;
    Ok(())
}
```

### Validation Pattern
```rust
#[derive(Accounts)]
pub struct MyContext<'info> {
    #[account(
        mut,
        has_one = authority,
        constraint = account.value > 0
    )]
    pub account: Account<'info, MyAccount>,
    pub authority: Signer<'info>,
}
```

## Binary Size Optimization

In addition to CU optimization, keep binary size small:

1. Minimize dependencies
2. Remove dead code
3. Avoid complex generic types
4. Use `#[inline(never)]` for large functions you don't need inlined

## Resources

- [CU Optimization Guide](../docs/CU_OPTIMIZATION.md)
- [Anchor Documentation](https://book.anchor-lang.com/)
- [Solana Program Optimization](https://solana.com/docs/programs/debugging#optimization)

## Pro Tips

1. **Start Simple**: Begin with the minimal-program template
2. **Measure First**: Submit and check actual CU consumption
3. **Iterate**: Make one optimization at a time
4. **Learn from Failures**: Check error messages carefully
5. **Use the Agent**: Let it handle the boilerplate
