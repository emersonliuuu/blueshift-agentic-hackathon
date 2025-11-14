// Minimal CU-optimized Anchor Program Example
// This demonstrates the absolute minimum CU footprint

use anchor_lang::prelude::*;

declare_id!("22222222222222222222222222222222222222222222");

#[program]
pub mod minimal_program {
    use super::*;

    // Minimal instruction - just validates accounts
    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        // No logging to save CUs
        // Direct field assignment
        ctx.accounts.data.value = 0;
        Ok(())
    }

    pub fn update(ctx: Context<Update>, new_value: u64) -> Result<()> {
        ctx.accounts.data.value = new_value;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = user,
        space = 8 + 8 // discriminator + u64
    )]
    pub data: Account<'info, Data>,
    #[account(mut)]
    pub user: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Update<'info> {
    #[account(mut)]
    pub data: Account<'info, Data>,
}

#[account]
pub struct Data {
    pub value: u64,
}
