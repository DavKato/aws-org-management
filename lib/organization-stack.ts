import * as cdk from "aws-cdk-lib";
import * as organizations from "aws-cdk-lib/aws-organizations";
import { Construct } from "constructs";
import { CONFIG } from "./config";

export interface WorkloadAccountOutput {
	name: string;
	accountId: string;
	ou: string;
}

export class OrganizationStack extends cdk.Stack {
	public readonly workloadAccounts: WorkloadAccountOutput[];

	constructor(scope: Construct, id: string, props?: cdk.StackProps) {
		super(scope, id, props);

		// --- Organizational Units ---
		const rootId = CONFIG.orgRootId;

		const ous = new Map<string, organizations.CfnOrganizationalUnit>();

		for (const ouName of CONFIG.organizationalUnits) {
			const ou = new organizations.CfnOrganizationalUnit(
				this,
				`OU-${ouName}`,
				{
					name: ouName,
					parentId: rootId,
				},
			);
			ous.set(ouName, ou);
		}

		// --- Accounts ---
		this.workloadAccounts = [];

		for (const accountConfig of CONFIG.workloadAccounts) {
			const ou = ous.get(accountConfig.ou);
			if (!ou) {
				throw new Error(
					`Account "${accountConfig.name}" references OU "${accountConfig.ou}" which is not defined in organizationalUnits.`,
				);
			}

			const account = new organizations.CfnAccount(
				this,
				`Account-${accountConfig.name}`,
				{
					accountName: accountConfig.name,
					email: accountConfig.email,
					parentIds: [ou.ref],
					// RoleName defaults to "OrganizationAccountAccessRole" which is what CDK bootstrap expects
				},
			);

			// Ensure accounts are created after their OU
			account.addDependency(ou);

			this.workloadAccounts.push({
				name: accountConfig.name,
				accountId: account.attrAccountId,
				ou: accountConfig.ou,
			});

			// Output the account ID so we can use it in scripts
			new cdk.CfnOutput(this, `AccountId-${accountConfig.name}`, {
				value: account.attrAccountId,
				description: `Account ID for ${accountConfig.name}`,
				exportName: `AccountId-${accountConfig.name}`,
			});
		}
	}
}
