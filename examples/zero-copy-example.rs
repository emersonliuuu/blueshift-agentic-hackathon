// Zero-Copy Account Example
// Use this pattern for large data structures to minimize CU usage

use anchor_lang::prelude::*;

declare_id!("22222222222222222222222222222222222222222222");

#[program]
pub mod zero_copy_example {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let data = &mut ctx.accounts.data.load_init()?;
        data.authority = ctx.accounts.authority.key();
        data.counter = 0;
        Ok(())
    }

    pub fn update_value(ctx: Context<Update>, index: usize, value: u64) -> Result<()> {
        require!(index < 100, ErrorCode::IndexOutOfBounds);

        let data = &mut ctx.accounts.data.load_mut()?;
        data.values[index] = value;
        data.counter = data.counter.saturating_add(1);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + std::mem::size_of::<LargeData>()
    )]
    pub data: AccountLoader<'info, LargeData>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Update<'info> {
    #[account(
        mut,
        has_one = authority
    )]
    pub data: AccountLoader<'info, LargeData>,
    pub authority: Signer<'info>,
}

// Zero-copy account - accessed directly in memory without deserialization
#[account(zero_copy)]
pub struct LargeData {
    pub authority: Pubkey,
    pub counter: u64,
    pub values: [u64; 100], // 800 bytes - would be expensive to deserialize
}

#[error_code]
pub enum ErrorCode {
    #[msg("Index out of bounds")]
    IndexOutOfBounds,
}
