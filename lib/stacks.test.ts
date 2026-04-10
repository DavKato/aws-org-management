import * as cdk from "aws-cdk-lib";
import { Template } from "aws-cdk-lib/assertions";
import { describe, expect, it, vi } from "vitest";

vi.mock("./config", () => ({
	CONFIG: {
		region: "ap-northeast-1",
		managementAccountId: "123456789012",
		ssoInstanceArn: "arn:aws:sso:::instance/ssoins-test123456789",
		orgRootId: "r-test",
		existingAccounts: {
			private: { id: "999999999999", name: "private" },
		},
		organizationalUnits: ["Workloads"],
		workloadAccounts: [
			{
				name: "general-dev",
				ou: "Workloads",
				email: "test+aws-general-dev@example.com",
			},
			{
				name: "general-prod",
				ou: "Workloads",
				email: "test+aws-general-prod@example.com",
			},
		],
		ssoUsers: [
			{
				displayName: "Test User",
				userName: "testuser",
				principalId: "test-principal-id",
			},
		],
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
		ssoSessionName: "personal",
		defaultSsoRoleName: "AdministratorAccess",
	},
}));

import { OrganizationStack } from "./organization-stack";
import { SsoStack } from "./sso-stack";

describe("OrganizationStack", () => {
	it("synthesizes expected CloudFormation template", () => {
		const app = new cdk.App();
		const stack = new OrganizationStack(app, "TestOrganizationStack");
		expect(Template.fromStack(stack).toJSON()).toMatchSnapshot();
	});
});

describe("SsoStack", () => {
	it("synthesizes expected CloudFormation template", () => {
		const app = new cdk.App();
		const stack = new SsoStack(app, "TestSsoStack", {
			workloadAccounts: [
				{ name: "general-dev", accountId: "111111111111", ou: "Workloads" },
				{ name: "general-prod", accountId: "222222222222", ou: "Workloads" },
			],
		});
		expect(Template.fromStack(stack).toJSON()).toMatchSnapshot();
	});
});
