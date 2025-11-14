// PDA Optimization Example
// Shows how to efficiently use PDAs without wasting CUs on derivation

use anchor_lang::prelude::*;

declare_id!("22222222222222222222222222222222222222222222");

#[program]
pub mod pda_optimization {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>, bump: u8) -> Result<()> {
        let vault = &mut ctx.accounts.vault;
        vault.authority = ctx.accounts.authority.key();
        vault.bump = bump;
        vault.balance = 0;
        Ok(())
    }

    pub fn deposit(ctx: Context<Deposit>, amount: u64) -> Result<()> {
        // No PDA derivation needed - Anchor handles it with constraints
        ctx.accounts.vault.balance = ctx.accounts.vault.balance.saturating_add(amount);
        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(bump: u8)]
pub struct Initialize<'info> {
    // Let Anchor derive and verify the PDA
    #[account(
        init,
        payer = authority,
        space = 8 + 32 + 1 + 8,
        seeds = [b"vault", authority.key().as_ref()],
        bump
    )]
    pub vault: Account<'info, Vault>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Deposit<'info> {
    // Anchor verifies PDA automatically - saves CUs vs manual derivation
    #[account(
        mut,
        seeds = [b"vault", authority.key().as_ref()],
        bump = vault.bump,
        has_one = authority
    )]
    pub vault: Account<'info, Vault>,
    pub authority: Signer<'info>,
}

#[account]
pub struct Vault {
    pub authority: Pubkey,
    pub bump: u8,
    pub balance: u64,
}

// ANTI-PATTERN - Don't do this:
// pub fn bad_deposit(ctx: Context<BadDeposit>, amount: u64) -> Result<()> {
//     // Deriving PDA manually wastes ~1500 CUs!
//     let (expected_vault, _) = Pubkey::find_program_address(
//         &[b"vault", ctx.accounts.authority.key().as_ref()],
//         &crate::ID
//     );
//     require!(expected_vault == ctx.accounts.vault.key(), ErrorCode::InvalidVault);
//     // ... rest of logic
// }
