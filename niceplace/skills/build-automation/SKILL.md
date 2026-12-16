---
name: build-automation
description: "Build, test and run the creator's automations on Niceplace (Marketing › Automatizaciones): workflows that start from a sale, a subscription, a course event, a new contact or another platform's call, with steps in Niceplace and in her email, CRM and messaging tools, plus sub workflows, variables, connections and runs. Anything that moves money waits for her approval. Use whenever she asks for an automation, a workflow, a sequence, a webhook or what an automation did."
---

Call `get_automation_kit` first: it adds her plan's limits and this month's use to this guide. Answer her in her language.

# Niceplace automations (workflows)

A **workflow** runs steps when something happens in the creator's business (a purchase, an enrolment, a lead, another platform calling its address). It is what she sees in her admin at Marketing › Automatizaciones, with the same rules: these tools call the same services as her screens.

## Model
- A workflow has a **draft definition** and, once published, **immutable versions**. Status: `draft` → `active` (publish_workflow) ⇄ `paused` (pause_workflow / resume_workflow), `archived`. Publishing again creates a new version; runs already going finish with the version they started with. The draft stays editable after publishing: changes reach live runs only on the next publish.
- Definition: `{ "schemaVersion": 1, "trigger": { "type", "filter", "paymentMethods"?, "webhook"? } | null, "steps": Step[] }`. Steps form a tree: `condition` has `yes` / `no` step lists, `switch` has `cases[].steps` plus `otherwise`; paths never merge back.
- **Ids**: workflow, run, variable and connection ids come from the tools (15 characters). **Step ids you choose** when adding a step: short, unique in the workflow, stable (letters, digits and underscores, ≤ 32 chars, e.g. "tag_buyer": an expression reads it as `steps.tag_buyer`; JSONata reads a bare dash as minus, so an id with a dash must be quoted with backticks inside the expression); a switch case also has an id you choose. Never reuse a removed step's id for another step.
- Names: every answer carries names next to ids; show her names, never ids.

## Changing a draft: the closed operations (apply_workflow_operations)
Send them in order, in one call when they belong together (all or nothing):
- `{ "op": "set_trigger", "trigger": { "type": "purchase.completed", "filter": null } }`
- `{ "op": "add_step", "step": <Step>, "at": { "branch": <Branch>, "index": 0 } }` — index = position in that list (its length appends).
- `{ "op": "update_step", "stepId": "x", "step": <the whole step, same id and kind> }` — for a split, its path lists are kept from the draft.
- `{ "op": "move_step", "stepId": "x", "to": { "branch": <Branch>, "index": n } }`
- `{ "op": "remove_step", "stepId": "x" }` — a split goes with all its paths.
- `{ "op": "wrap_in_split", "step": <condition or switch>, "at": {...} }` — the steps after `at` in that list move into its first path.
- Branch: `{ "path": "root" }`, `{ "path": "yes" | "no", "stepId": "<condition>" }`, `{ "path": "case", "stepId": "<switch>", "caseId": "<case>" }`, `{ "path": "otherwise", "stepId": "<switch>" }`.
Every step's shape, and the empty step each kind starts as, is in get_step_catalog.

## Expressions
Text fields are text with `{{ JSONata }}` segments; outside the braces the text is literal: `"Hola {{ trigger.contact.firstname }}"`, `"{{ trigger.data.amount * 2 }}"`, `"{{ $uppercase(steps.normalize.email) }}"`. A **data pill** is a path in braces.
- `trigger`: the event envelope `{ id, type, occurredAt, contact: { id, email, firstname, lastname, phone, tags, custom_fields: { <fieldId>: value } }, data: {...} }`. A contact's custom field is `{{ trigger.contact.custom_fields.<fieldId> }}`, typed by the field (a «Sí / No» field is true/false).
- `steps.<stepId>`: a previous step's output. HTTP call → `{ status, headers, body, durationMs }` (a JSON body comes parsed: `steps.call.body.id`); transform → the object of its fields; sub workflow → `{ inputs, output }`.
- `vars.<NAME>`: her plain variables. A **secret** variable never enters an expression: it is written as a bare `{{NAME}}` and only works inside an HTTP step's path, query, headers and body, and in a connection's fields.
- Inside a sub workflow: `inputs.<name>` instead of `trigger`.
Before writing a path, call get_step_data for that step: it lists every pill it can use, with the sample values. A step's response fields appear once the step was tested (test_workflow_step).

## Conditions
`condition.condition` = `{ "operator": "and" | "or", "conditions": [...] }`. A condition is either:
- **data**: `{ "source": "data", "id": "<your id>", "left": "<expression>", "operator": "...", "value": ... }`. Operators per kind of value in get_step_catalog (`conditions`). On a contact custom field (`left` is exactly `{{ trigger.contact.custom_fields.<fieldId> }}`) use the field's operators from list_automation_options(kind contact_field); a list field compares with `{ "id": <option value>, "label": <option label> }` (an array of them for isAnyOf). On a trigger field that holds her ids (course_id, product_ids…, see get_trigger_catalog `reference`) the value is the picked option(s) `{ "id", "label" }` from list_automation_options, never typed text.
- **contact**: `{ "source": "contact", "id", "fieldId", "operator", "value"? ... }` — a condition of «Segmentos» over the contact (tags, lists, purchases, courses…); its fields and operators come from get_contact_condition_catalog.
Valueless operators (isEmpty, hasAnyValue, isTrue, isFalse) take no value.

## Accounts and courses
- `create_account` `{ "sendWelcome": true | false }`: gives the run's contact an account on her site (to enter the campus); `sendWelcome` sends the welcome email (they sign in with their email and a 6-digit code; there are no passwords). A contact who already has one is left as is and gets no email. Output `{ created, user_id, welcome_sent }` (`welcome_sent` only when it creates). In «Probar» with a real contact it really creates the account and sends the email. Fails with `contact_email_missing` when the contact has no email.
- `enroll_course` `{ "courseId", "notify"?: true | false }`: needs a contact with an account, else it fails with `contact_has_no_account`. `notify` (missing = false) emails the course's access link when the course is new to the person (not when they already had it). Output `{ course_id, enrolled, notified }`.
- When the contact may have no account yet: a `condition` with the contact condition `{ "source": "contact", "id": "<your id>", "fieldId": "contact.hasUser", "operator": "isTrue" }` («Tiene usuario»); on `no` put `create_account` then `enroll_course`, on `yes` `enroll_course` alone. `create_account` before `enroll_course` without the condition does the same.

## Steps that call other platforms
- `http_request`: needs a connection («API a medida», list_api_connections / save_api_connection); `path` is appended to the connection's base URL; `onFailure` `{ "policy": "stop" | "continue" }` or `{ "policy": "retry", "maxAttempts": 2-10 }`. Calls go only to public https addresses; Niceplace's own addresses are refused except another Niceplace site's webhook address (`https://<site>/api/hooks/<id>`, never one of this site's own): to hand a buyer to another Niceplace site, save a connection whose base URL is that address with auth `bearer` and the webhook's token as its secret, and send `{ email, first_name, last_name }` from the contact. A chain of workflows (webhook calls and the events they cause) allows 2 calls between Niceplace sites; the 3rd is refused (`too_many_hops`).
- `provider_action`: an action of a connected email platform (get_provider_catalog lists platforms, actions and their fields; list_provider_options reads her lists, tags… live).
- `webhook_response`: only in a workflow whose trigger is `webhook.received`; what the calling platform gets back.

## Sub workflows
A group of consecutive steps of one path saved with a name and declared inputs, used as one `sub_workflow` step. create_sub_workflow_from_steps turns steps of a workflow into one (it publishes its first version when valid); use it in another workflow by adding a `sub_workflow` step with its id and `inputs` mapping each declared input to an expression. publish_sub_workflow changes every workflow that uses it (their next runs). inline_sub_workflow puts its steps back in a workflow («Desarmar aquí»).

## Testing and runs
- test_workflow_step runs one HTTP, transform or platform step against the samples (a real call to the other platform) and keeps its output as the step's sample.
- start_workflow_test runs the whole draft once (mode test) with a real past event (list_test_events) or the catalog sample; waits are skipped; **payment steps never move money in a test** (reported as dry_run). Read it with get_run.
- list_runs / get_run show each step's input and output as stored (secrets masked). retry_run starts a new run from a step of an ended run; the steps before it are reused, not repeated.

## Money
Payment steps (payment_link_create, installment_link_resend, payment_plan_cancel, payment_refund, subscription_*) move money. In tests they are dry runs. A refund step validates only with `confirmation: { "acknowledged": true, "maxAmount", "currency" }`, which is the creator's own decision: set it only after asking her, with refund_confirmed_by_creator: true. Publishing, resuming or retrying a workflow that moves money always waits for her approval in her admin (awaiting_approval).

## Webhook trigger (another platform calls the workflow)
Trigger `{ "type": "webhook.received", "filter": null, "webhook": { "methods": ["POST"], "contact": null | { "email": "{{ trigger.data.body.email }}", "firstname"?: "{{ trigger.data.body.firstname }}", "lastname"?: "{{ trigger.data.body.lastname }}" } } }`: the contact with that email is found or created (with those names) and is the run's contact. ensure_workflow_webhook gives its URL and, the first time, its token (shown once; regenerate_workflow_webhook_token replaces it). The caller sends the token as `Authorization: Bearer <token>` or `?token=`. A repeated `Idempotency-Key` (24 h) starts no new run and gets the first call's answer (409 `idempotency_key_in_use` while the first is still being handled). listen_workflow_webhook keeps the next call as the trigger's sample (get_workflow_webhook reads it); `trigger.data` = `{ method, headers, query, body_format, body, files }`.

## Errors
Refusals are `{ "error": { "code", "step_id"?, "operation_index"?, "hint"? } }` with closed codes; validate_workflow and publish_workflow answer `issues: [{ code, stepId, field, detail }]`. Fix and try again; never work around a plan limit.
