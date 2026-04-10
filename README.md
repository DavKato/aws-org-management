# AWS Organization Management

CDK app that manages the AWS Organization structure, accounts, and SSO access.

## What This Manages

- **Organizational Units** — created under the org root
- **Member accounts** — created and placed in OUs
- **SSO Permission Sets** — AdministratorAccess, ReadOnlyAccess
- **SSO Assignments** — maps users to accounts with permission sets

## What This Does NOT Manage (manual one-time setup)

- The Organization itself (already exists)
- Identity Center instance (enable in console, one-time)
- Identity Center users (create in console, then reference in config)
- CDK bootstrap in new accounts (use the helper script)

## Prerequisites

- AWS CLI v2 with SSO configured
- Node.js 18+
- CDK CLI (`npm install -g aws-cdk`)
- A management account that is cdk bootstrapped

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

3. **Install dependencies:**

    ```bash
    pnpm install
    ```

4. **Deploy the Organization stack** (creates OUs and accounts):

    ```bash
    pnpm run deploy:org
    ```

    Note the account IDs in the output.

5. **Deploy the SSO stack** (creates permission sets and assignments):

    ```bash
    pnpm run deploy:sso
    ```

6. **Bootstrap CDK in each new account:**

    ```bash
    pnpm bootstrap-account <general-dev-account-id>
    pnpm bootstrap-account <general-prod-account-id>
    ```

7. **Generate local AWS config:**

    ```bash
    pnpm generate-config
    ```

8. **Log in via SSO:**

    ```bash
    aws sso login --profile management
    ```

## Adding a New Project Account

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

## Useful Commands

| Command               | Description                      |
| --------------------- | -------------------------------- |
| `pnpm run deploy:org` | Deploy Organization stack only   |
| `pnpm run deploy:sso` | Deploy SSO stack only            |
| `pnpm run deploy:all` | Deploy everything                |
| `pnpm cdk diff`       | Preview changes before deploying |
| `pnpm cdk synth`      | Emit CloudFormation templates    |
