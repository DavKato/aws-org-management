import * as cdk from "aws-cdk-lib";
import * as sso from "aws-cdk-lib/aws-sso";
import { Construct } from "constructs";
import { CONFIG } from "./config";
import { WorkloadAccountOutput } from "./organization-stack";

interface SsoStackProps extends cdk.StackProps {
  workloadAccounts: WorkloadAccountOutput[];
}

export class SsoStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: SsoStackProps) {
    super(scope, id, props);

    // --- Permission Sets ---
    const permissionSets = new Map<string, sso.CfnPermissionSet>();

    for (const [name, config] of Object.entries(CONFIG.permissionSets)) {
      const ps = new sso.CfnPermissionSet(this, `PermissionSet-${name}`, {
        instanceArn: CONFIG.ssoInstanceArn,
        name,
        description: config.description,
        managedPolicies: config.managedPolicies,
        sessionDuration: `PT${config.sessionDurationHours}H`,
      });
      permissionSets.set(name, ps);
    }

    // --- Assignments ---
    // By default every user gets AdministratorAccess on every account.
    // Override per-account via the `permissionSets` field in config.

    for (const user of CONFIG.ssoUsers) {
      for (const account of props.workloadAccounts) {
        const accountPermSets =
          CONFIG.workloadAccounts.find((a) => a.name === account.name)?.permissionSets ?? [
            "AdministratorAccess",
          ];

        for (const psName of accountPermSets) {
          const ps = permissionSets.get(psName);
          if (!ps) {
            throw new Error(
              `Permission set "${psName}" referenced by account "${account.name}" is not defined.`
            );
          }

          new sso.CfnAssignment(
            this,
            `Assignment-${user.userName}-${account.name}-${psName}`,
            {
              instanceArn: CONFIG.ssoInstanceArn,
              permissionSetArn: ps.attrPermissionSetArn,
              principalId: user.principalId,
              principalType: "USER",
              targetId: account.accountId,
              targetType: "AWS_ACCOUNT",
            }
          );
        }
      }

      // Also assign to existing accounts (like Private)
      for (const [key, existingAccount] of Object.entries(CONFIG.existingAccounts)) {
        const ps = permissionSets.get("AdministratorAccess")!;

        new sso.CfnAssignment(
          this,
          `Assignment-${user.userName}-${key}-AdministratorAccess`,
          {
            instanceArn: CONFIG.ssoInstanceArn,
            permissionSetArn: ps.attrPermissionSetArn,
            principalId: user.principalId,
            principalType: "USER",
            targetId: existingAccount.id,
            targetType: "AWS_ACCOUNT",
          }
        );
      }
    }
  }
}
