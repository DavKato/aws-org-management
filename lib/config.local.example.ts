/**
 * Local configuration — copy this file to config.local.ts and fill in real values.
 *
 *   cp lib/config.local.example.ts lib/config.local.ts
 *
 * config.local.ts is git-ignored and must never be committed.
 */

export const LOCAL_CONFIG = {
	/** AWS management account ID */
	managementAccountId: "YOUR_MANAGEMENT_ACCOUNT_ID",

	/** Identity Center instance ARN */
	ssoInstanceArn: "arn:aws:sso:::instance/YOUR_SSO_INSTANCE_ID",

	/** Org root ID — find with: aws organizations list-roots --query "Roots[0].Id" --output text */
	orgRootId: "r-REPLACE_ME",

	/**
	 * Base email address used to derive per-account root emails.
	 * Each account's email will be: user+aws-{account-name}@domain.com
	 * e.g. "you@gmail.com" → "you+aws-general-dev@gmail.com"
	 */
	baseEmail: "you@example.com",

	/** Existing accounts that are NOT managed by this stack (optional) */
	existingAccounts: {
		private: {
			id: "YOUR_PRIVATE_ACCOUNT_ID",
			name: "Private",
		},
	},

	/**
	 * SSO users. Create them manually in Identity Center, then reference here.
	 * Find the principalId in the Identity Center console under Users.
	 */
	ssoUsers: [
		{
			displayName: "Your Name",
			userName: "your-username",
			principalId: "YOUR_PRINCIPAL_ID",
		},
	],
};
