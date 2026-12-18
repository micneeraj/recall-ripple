# Privacy policy for Recall Ripple

Last updated: 18 December 2026

Recall Ripple is a Jira app made by Neeraj Kumar. It is a demonstration. This page says, in plain words, what the app stores and where.

## What the app stores

In Forge storage:

- **Decision records:** the case name, the Jira issue key, and the saved text of the old and the new notice (public FDA text, or text a person pastes in).
- **Assessments:** the verdict, the old and new quotes, a short explanation, and who made it (the Rovo agent). When a person approves or rejects, it also keeps that person's **Atlassian account ID and display name**, the time, and the written reason they typed.
- **Audit trail entries:** the time, the display name of who acted (a person, the Rovo agent, or the app's own checks), what happened, the source link and its hash, the verdict, and any detail such as the reason. **The audit trail stores display names. It does not store account IDs.** (In the code, if Jira gives no display name, the account ID would be used in its place; in our runs a name was always present.) Each entry also holds a hash of the entry before it.
- **Test run logs, only in blind test mode:** what Rovo sent with each call. This includes the **Atlassian account ID of the person who ran it**, and the site and organisation IDs.

In Jira, through the Jira API, in the name of the person using the app: the decision issues, the "Impact Reassessment Needed" issues, the links between them, and their status. Jira keeps these like any other issue.

Please do not type personal data into the reason box or into pasted notices. The app does not need it.

## Where it is kept

In Forge hosted storage and in Jira. Both are hosted by Atlassian. The app has no database or server of its own.

## What the app does not do

- It does not send data outside Atlassian. The app code makes no calls to other servers.
- It uses no third party services and no analytics.
- It does not send data to the developer or to anyone else.

The Rovo agent is part of Atlassian's own service. Rovo processes the notice text and the decision text under Atlassian's terms and policies, not under this page.

## Deleting data

The app has no delete code of its own and no uninstall hook. What happens depends on Atlassian:

- **Forge storage:** when the app is uninstalled, the Forge platform removes it. Atlassian says the data is first soft deleted, kept for a retention period (28 days from the uninstall, in its current documentation), and then destroyed. See [Data lifecycle for Forge hosted storage](https://developer.atlassian.com/platform/forge/storage-reference/hosted-storage-data-lifecycle/).
- **Jira issues:** the issues the app created stay in Jira after uninstall. A Jira admin can delete them like any other issue.

## The demo data

The cases are reconstructed from public FDA notices for demonstration. They are not any real company's records.

## Contact

Questions or requests: https://github.com/micneeraj/recall-ripple/issues
