import { existsSync } from "node:fs";

export interface WorkloadAccountConfig {
	/** Short name used in resource naming, e.g. "general-dev" */
	name: string;
	/** Which OU to place this account in */
	ou: string;
	/** SSO permission sets to assign to all users. Defaults to ["AdministratorAccess"] */
	permissionSets?: string[];
}

export interface SsoUserConfig {
	/** Display name */
	displayName: string;
	/** Username in Identity Center */
	userName: string;
	/**
	 * Principal ID from Identity Center (the user ID).
	 * You must create the user manually first, then paste the ID here.
	 */
	principalId: string;
}

interface LocalConfig {
	managementAccountId: string;
	ssoInstanceArn: string;
	/** Base email used to derive per-account root emails as base+aws-{account-name}@domain */
	baseEmail: string;
	/** Org root ID — find with: aws organizations list-roots --query "Roots[0].Id" --output text */
	orgRootId: string;
	existingAccounts?: Record<string, { id: string; name: string }>;
	ssoUsers: SsoUserConfig[];
}

// Load local config with a helpful error if the file is missing.
if (!existsSync(new URL("./config.local.ts", import.meta.url))) {
	throw new Error(
		"Missing lib/config.local.ts.\n" +
			"Copy lib/config.local.example.ts → lib/config.local.ts and fill in your values.",
	);
}

const { LOCAL_CONFIG: localConfig } = (await import("./config.local")) as {
	LOCAL_CONFIG: LocalConfig;
};

export const CONFIG = {
	/** AWS region for the organization and Identity Center */
	region: "ap-northeast-1",

	/** Management account ID (from config.local.ts) */
	managementAccountId: localConfig.managementAccountId,

	/** Identity Center instance ARN (from config.local.ts) */
	ssoInstanceArn: localConfig.ssoInstanceArn,

	/** Org root ID (from config.local.ts) */
	orgRootId: localConfig.orgRootId,

	/** Existing accounts that are NOT managed by this stack (from config.local.ts) */
	existingAccounts: localConfig.existingAccounts ?? {},

	/** Organizational Units to create */
	organizationalUnits: ["Workloads"],

	/**
	 * Accounts to create and manage.
	 * Each account will be created, placed in its OU, and assigned SSO access.
	 * Emails are derived automatically from baseEmail in config.local.ts.
	 */
	workloadAccounts: (
		[
			{
				name: "general-dev",
				ou: "Workloads",
			},
			{
				name: "general-prod",
				ou: "Workloads",
			},
		] as WorkloadAccountConfig[]
	).map((account) => ({
		...account,
		email: deriveAccountEmail(localConfig.baseEmail, account.name),
	})),

	/**
	 * SSO users (from config.local.ts).
	 * Create them manually in Identity Center, then reference in config.local.ts.
	 */
	ssoUsers: localConfig.ssoUsers,

	/** Permission sets to create in Identity Center */
	permissionSets: {
		AdministratorAccess: {
			description: "Full administrator access",
			managedPolicies: ["arn:aws:iam::aws:policy/AdministratorAccess"],
			sessionDurationHours: 8,
		},
		ReadOnlyAccess: {
			description: "Read-only access for auditing",
			managedPolicies: ["arn:aws:iam::aws:policy/ReadOnlyAccess"],
			sessionDurationHours: 8,
		},
	},

	/** SSO session name used in ~/.aws/config */
	ssoSessionName: "personal",

	/** Default SSO role name for CLI profiles */
	defaultSsoRoleName: "AdministratorAccess",
};

/** Derives a per-account root email from the base email using sub-addressing. */
export function deriveAccountEmail(
	baseEmail: string,
	accountName: string,
): string {
	const [local, domain] = baseEmail.split("@");
	return `${local}+aws-${accountName}@${domain}`;
}
