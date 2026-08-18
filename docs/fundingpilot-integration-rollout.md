# FundingPilot Integration Rollout

## Purpose

FundingPilot is designed as a Q-Empire client product. It can automate discovery, matching, document preparation, draft creation, approved outreach, status monitoring, and evidence capture. It must not claim a submission, email delivery, booking, payment, or funding award without a provider response or verifiable evidence.

## Current Product Foundation

The current implementation has Manus authentication, S3-backed document storage, structured AI extraction for text-based PDFs, Stripe subscription checkout, a Calendly booking embed, client-isolated data, an owner-only admin CRM, consent records, and a visible automation activity timeline.

## 19-Service Integration Blueprint

Each service must move through `not_configured` → `connected_read_only` → `authorized_tested` → `live_verified`. A connector listing alone is never proof that the service is active.

| # | Service | FundingPilot role | Launch gate |
|---:|---|---|---|
| 1 | Manus Auth | Client identity and admin role separation | Production authentication verified. |
| 2 | S3 object storage | Encrypted document vault | Client ownership and retrieval checks pass. |
| 3 | Built-in LLM | Structured extraction, research, matching, and drafts | JSON schema and review workflow verified. |
| 4 | Stripe | Subscriptions and entitlements | Stripe sandbox claimed and webhook tested. |
| 5 | Calendly | Funding strategy consultations | Live event URL and booking confirmation verified. |
| 6 | HubSpot | Client lifecycle and deal CRM | Account permission and contact/deal mappings approved. |
| 7 | Airtable | Operational mirror and team work queues | Minimal data schema and field permissions approved. |
| 8 | PandaDoc | Agreements and authorization records | Approved template plus signature-status retrieval verified. |
| 9 | Jotform | Supplemental funding intake | Field map and client consent verified. |
| 10 | Gmail | Approved outreach delivery and reply triage | Consent-safe sender, opt-out process, and test delivery evidence verified. |
| 11 | Google Calendar | Confirmed call and action reminders | Client permission and calendar event mapping verified. |
| 12 | Explorium | Investor and business enrichment | Source, matching rules, and permitted data use verified. |
| 13 | Parallel Search | Public funding opportunity research | Source URLs, eligibility checks, and stale-data handling verified. |
| 14 | Semrush | Market and competitive research support | Research-only scope confirmed. |
| 15 | Dropbox | Client-selected document export | Explicit folder permission and export audit trail verified. |
| 16 | Notion | Internal playbooks and delivery operations | Workspace permission and client-data boundary verified. |
| 17 | Buffer | Q-Empire product marketing workflow | Approved destination channel and test publication ID verified. |
| 18 | Canva | FundingPilot collateral and creative | Approved brand template and design export verified. |
| 19 | TikTok for Business | Optional acquisition measurement and campaigns | Approved budget, account, and campaign scope verified. |

## Automation Boundary

`discovered → matched → draft_ready → client_review → authorized → submitted_or_sent → delivery_verified → response_received → closed`

The application may run the first four stages autonomously. For grants, credit, loans, investor terms, contracts, and third-party portals, the client must approve material facts and permissions before an external action. CAPTCHA bypass, credential reuse outside approved scope, invented financial information, unsigned agreements, and unverified delivery claims are prohibited.

## Follow-Up Scheduling

Follow-ups must use the platform Heartbeat callback workflow after the deployed site is available. No in-process timer, `setInterval`, or `node-cron` implementation is permitted. Store the returned Heartbeat `taskUid` on the campaign/batch record, resolve every callback by that ID, use `/api/scheduled/*` callbacks only, and make sends idempotent. Production deployment plus a verified sender are prerequisites for creating any sending schedule.

## Open-Source Document Parsing Path

The application currently uses `pdf-parse` plus a structured model call for lightweight, text-based PDFs. This is appropriate for the deployed Node/autoscale environment. For complex, scanned, table-heavy, or Office-format files, evaluate [MinerU](https://github.com/opendatalab/mineru) in a separately provisioned worker environment; its documented stack supports multiple office and image formats but has compute and storage requirements that do not fit the current Node-only autoscale deployment. PDF-Extract-Kit is not selected for commercial deployment because its repository is licensed AGPL-3.0. [1] [2]

## qempireai.com Integration Handoff

The live website uses a public navigation with **Services**, **Pricing**, **Lead Autopilot**, and **Integrations**. When the production source project is available, add a **FundingPilot** nav item immediately after **Lead Autopilot**, register `/funding-pilot`, and render a product page within the existing site shell. The page should use the site’s shared header/footer and link authenticated clients to the FundingPilot workspace. Do not replace the main Q-Empire website navigation with the FundingPilot app sidebar.

## References

[1] [MinerU repository](https://github.com/opendatalab/mineru)

[2] [PDF-Extract-Kit repository and license](https://github.com/opendatalab/PDF-Extract-Kit)
