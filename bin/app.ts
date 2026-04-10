#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
import { CONFIG } from "../lib/config";
import { OrganizationStack } from "../lib/organization-stack";
import { SsoStack } from "../lib/sso-stack";

const app = new cdk.App();

const env = {
	account: CONFIG.managementAccountId,
	region: CONFIG.region,
};

const orgStack = new OrganizationStack(app, "OrganizationStack", { env });

new SsoStack(app, "SsoStack", {
	env,
	workloadAccounts: orgStack.workloadAccounts,
});
