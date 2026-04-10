/**
 * Bootstrap CDK in a member account by assuming OrganizationAccountAccessRole
 * from the management account.
 *
 * Usage: pnpm bootstrap-account <account-id> [region]
 *
 * Prerequisites:
 *   - You must be authenticated as the management account
 *   - The target account must have the OrganizationAccountAccessRole (default)
 */
import { execSync } from "node:child_process";
import { CONFIG } from "../lib/config";

function run(cmd: string, env?: Record<string, string>) {
	execSync(cmd, {
		stdio: "inherit",
		env: { ...process.env, ...env },
	});
}

function runJson(cmd: string): unknown {
	const output = execSync(cmd, { encoding: "utf-8" });
	return JSON.parse(output);
}

const accountId = process.argv[2];
const region = process.argv[3] ?? CONFIG.region;

if (!accountId) {
	console.error("Usage: pnpm bootstrap-account <account-id> [region]");
	process.exit(1);
}

console.log(`==> Bootstrapping CDK in account ${accountId} (${region})`);
console.log(
	`    Trust policy: management account ${CONFIG.managementAccountId}`,
);

// Assume role into the target account
const roleArn = `arn:aws:iam::${accountId}:role/OrganizationAccountAccessRole`;
const creds = runJson(
	`aws sts assume-role --role-arn "${roleArn}" --role-session-name "cdk-bootstrap" --query "Credentials" --output json`,
) as { AccessKeyId: string; SecretAccessKey: string; SessionToken: string };

// Bootstrap with assumed credentials
run(
	`npx cdk bootstrap "aws://${accountId}/${region}" ` +
		`--trust "${CONFIG.managementAccountId}" ` +
		`--cloudformation-execution-policies "arn:aws:iam::aws:policy/AdministratorAccess"`,
	{
		AWS_ACCESS_KEY_ID: creds.AccessKeyId,
		AWS_SECRET_ACCESS_KEY: creds.SecretAccessKey,
		AWS_SESSION_TOKEN: creds.SessionToken,
	},
);

console.log(`==> Done. Account ${accountId} is ready for CDK deployments.`);
