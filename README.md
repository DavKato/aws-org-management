# AWS Organization Management

A CDK reference implementation for managing a personal AWS Organization: organizational units, member accounts, and IAM Identity Center (SSO) access. Designed for a single operator or small team running a personal AWS org.

Fork or copy this repo and adapt `lib/config.ts` and `lib/config.local.ts` to match your own setup.

## What This Manages

- **Organizational Units** — created under the org root
- **Member accounts** — created and placed in OUs
- **SSO Permission Sets** — AdministratorAccess, ReadOnlyAccess
- **SSO Assignments** — maps users to accounts with permission sets

## What This Does NOT Manage

- The Organization itself (must already exist)
- Identity Center instance (enable in console, one-time)
- Identity Center users (create in console, then reference in config)
- CDK bootstrap in new accounts (use the helper script)
- Account-level resources (each workload account manages its own infrastructure)

## Prerequisites

- AWS CLI v2
- Node.js 18+
- pnpm (`npm install -g pnpm`)
- An existing AWS Organization with the management account bootstrapped for CDK

## Local Configuration

Sensitive values (account IDs, SSO ARNs, email address, user principal IDs) are
not committed to the repository. You must create a local config file before running
any CDK commands:

```bash
cp lib/config.local.example.ts lib/config.local.ts
```

Then edit `lib/config.local.ts` and replace every placeholder with your real values.
This file is git-ignored and should never be committed.

## First-Time Setup

1. **Fill in your local config** (see [Local Configuration](#local-configuration) above).

2. **Fill in the org root ID** in `lib/config.local.ts`:

    ```bash
    aws organizations list-roots --query "Roots[0].Id" --output text
    ```

3. **Adapt `lib/config.ts` to your setup:**

    - Change `region` to your AWS region.
    - Replace the entries in `workloadAccounts` with your own accounts and OUs.
    - Rename `ssoSessionName` if you prefer something other than `"personal"`.

4. **Install dependencies:**

    ```bash
    pnpm install
    ```

5. **Deploy the Organization stack** (creates OUs and accounts):

    ```bash
    pnpm run deploy:org
    ```

    Note the account IDs in the output.

6. **Deploy the SSO stack** (creates permission sets and assignments):

    ```bash
    pnpm run deploy:sso
    ```

7. **Bootstrap CDK in each new account** (repeat for each account from step 5):

    ```bash
    pnpm bootstrap-account <account-id>
    ```

8. **Generate local AWS config:**

    ```bash
    pnpm generate-config
    ```

9. **Log in via SSO:**

    ```bash
    aws sso login --profile management
    ```

## Adding a New Account

1. Add the account to `workloadAccounts` in `lib/config.ts`:

    ```typescript
    {
      name: "myservice-dev",
      ou: "Workloads",
    },
    ```

    The account's root email is derived automatically from `baseEmail` in
    `lib/config.local.ts` as `baseEmail+aws-myservice-dev@domain`.

2. Deploy:

    ```bash
    pnpm run deploy:all
    ```

3. Bootstrap CDK in the new account:

    ```bash
    pnpm bootstrap-account <new-account-id>
    ```

4. Regenerate AWS config:

    ```bash
    pnpm generate-config
    ```

## Adding a New User

1. Create the user in Identity Center console (with MFA).
2. Copy the User ID (principal ID).
3. Add to `ssoUsers` in `lib/config.local.ts`.
4. Run `pnpm run deploy:sso`.

## Design Notes

**All users get access to all accounts by default.** Every user in `ssoUsers` is assigned to every account in `workloadAccounts` with `AdministratorAccess`. Override per-account by setting the `permissionSets` field on an account entry in `lib/config.ts`.

**Account root emails use sub-addressing.** Each account's root email is derived as `user+aws-{account-name}@domain`. This requires your email provider to support sub-addressing (Gmail does; some corporate providers do not).

**Accounts cannot be deleted via CDK.** AWS Organizations does not support account deletion through CloudFormation. Removing an account from `workloadAccounts` will only move it out of its OU — the account itself must be closed manually.

**Identity Center users must be created manually.** AWS does not support creating IAM Identity Center users via CloudFormation. Create users in the console, then reference their principal IDs in `config.local.ts`.

**No Service Control Policies.** SCPs are not implemented. All accounts inherit whatever SCPs exist in your organization by default.

**Single region.** All resources are deployed to the region set in `lib/config.ts`. Multi-region is not supported.

## License

[MIT](LICENSE)
