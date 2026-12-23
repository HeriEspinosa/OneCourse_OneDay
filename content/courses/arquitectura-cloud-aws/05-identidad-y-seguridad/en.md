---
title: Identity, encryption and threat detection on AWS
slug: identity-and-security
objective: Apply least privilege with IAM, temporary credentials, KMS encryption, and threat detection with GuardDuty and Security Hub.
minutes: 50
---

## The real-world situation

Daniela leads security at an online fashion store. One Sunday at 7:00, an automatic email arrives from AWS: an access key from the production account appears in a public repository. A developer had left it in a configuration file when publishing a test library. The key belongs to an IAM user with the `AdministratorAccess` policy, created two years ago for a script nobody remembers.

Over the next 40 minutes, someone has launched GPU instances in six regions to mine cryptocurrency, and the day's estimated bill exceeds 14,000 USD. Daniela has to contain the incident, find out what else was done with that key and, above all, redesign identity management so a leak like this can never again grant full access to the account.

## The concept

AWS applies the **shared responsibility model**: AWS protects the physical infrastructure and the services; you are responsible for who gets access, with which permissions, which data you encrypt, and how you detect abuse.

**Identities without permanent credentials.** People sign in through **IAM Identity Center**, federated with the company's identity provider, with MFA and permission sets assigned by job function. Workloads use **roles**: instance profiles on EC2, task roles on ECS, execution roles on Lambda and EKS Pod Identity on Kubernetes. Pipelines use OIDC. In none of these cases are there long-lived access keys. The root account is protected with MFA, has no keys, and is used only for exceptional tasks.

**How a permission is evaluated.** A request is allowed only if some policy authorizes it and nothing denies it. An **explicit deny** always wins. Above identity policies sit the organization's **SCPs** and **permission boundaries**, which set a ceiling on permissions even when a policy grants more. **IAM Access Analyzer** detects external access and unused permissions, and generates policies from real activity recorded in CloudTrail.

**Encryption and secrets.** **KMS** manages keys that services use for envelope encryption: data is encrypted with a data key that is itself encrypted with the KMS key. With customer managed keys you control the key policy and rotation, and every use is audited. Application secrets live in **Secrets Manager**, with automatic rotation, never in environment variables written into the code.

**Detection.** **CloudTrail** records every API call; a centralized, immutable organization trail is the basis of any investigation. **GuardDuty** detects anomalous behavior, such as credentials used from unusual locations or cryptocurrency mining. **Security Hub** aggregates findings and evaluates configuration against standards, and **AWS Config** records each resource's configuration history.

| Layer | Service | Question it answers |
|---|---|---|
| Human identity | IAM Identity Center | Who are you and what is your role? |
| Workload identity | IAM roles | What can this process do? |
| Limits | SCPs and permission boundaries | What can nobody do here? |
| Data | KMS and Secrets Manager | Who can read this? |
| Detection | CloudTrail, GuardDuty, Security Hub and Config | What happened and what is anomalous? |

## Worked example

Daniela starts with containment. The leaked key is deactivated, an explicit deny-all policy is attached to the user, and active sessions are revoked. Next comes a CloudTrail search for every call made with that key ID: besides the instances, the attacker created a new IAM user with its own keys and opened a security group. Both are deleted, the 38 instances across six regions are terminated, and a case is opened with AWS Support to review the charges.

With the incident contained, the redesign begins. People move to IAM Identity Center with MFA and permission sets by job function. The forgotten script turns out to be a nightly job that copied reports to S3: it becomes an ECS task with a role that can only write to one prefix of one bucket. Access Analyzer finds 11 more IAM users with keys unused in the last 90 days, which are removed.

Finally, organization guardrails are added: an SCP that denies every region except the two the company uses (the attacker's instances would have failed), and another that prevents creating IAM users with access keys in production accounts. GuardDuty and Security Hub are enabled in every account, with high-severity alerts sent to the on-call channel. In the next drill, a test key published on purpose triggers a GuardDuty alert within 15 minutes and cannot be used outside the allowed regions.

## Common mistakes and anti-patterns

| Anti-pattern | Risk | Professional alternative |
|---|---|---|
| IAM users with long-lived keys | A leak grants permanent access | Identity Center for people and roles for workloads |
| `AdministratorAccess` for scripts and services | A flaw in one component compromises the whole account | Least-privilege policies generated from real activity |
| A root account without MFA or with keys | Full account control if it leaks | MFA, no keys and exceptional use only |
| Secrets in environment variables written into the code | They leak into repositories and logs | Secrets Manager with rotation |
| CloudTrail disabled or in a single account | Incidents cannot be investigated | A centralized, immutable organization trail |
| No region limits | An attacker creates resources where nobody looks | SCPs that deny unused regions |

## Professional judgment

Design assuming some credential will leak. The useful question is not "how do I prevent every leak?" but "how much damage can a leaked credential do here, and how quickly will I detect it?". Temporary credentials, minimal permissions, organization limits and automatic detection shrink both answers.

Build permissions from what each identity actually does, not from what it might someday need. Access Analyzer and CloudTrail give you that data; review it regularly and remove what is unused.

Rehearse the response. A leaked-credential runbook, tested with test keys, turns a panicked Sunday into a sequence of known steps: deactivate, investigate, remove what was created, and close the way in.

## Checklist

- [ ] People sign in with Identity Center and MFA; there are no IAM users with keys for humans.
- [ ] Workloads and pipelines use roles and temporary credentials.
- [ ] The root account has MFA and no access keys.
- [ ] An organization CloudTrail, GuardDuty and Security Hub are active in every account.
- [ ] SCPs restrict regions, and a rehearsed runbook exists for leaked credentials.

:::callout[Key idea]{type="key"}
Replace permanent keys with roles and temporary credentials, grant only the permissions that are used, set organization limits with SCPs, and detect abuse with CloudTrail, GuardDuty and Security Hub. Design assuming some credential will leak.
:::
