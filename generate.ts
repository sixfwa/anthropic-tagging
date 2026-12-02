import { generateText } from 'ai';
import type { GatewayProviderOptions } from '@ai-sdk/gateway';

// Prompt suggested claude-sonnet-5; the AI Gateway models page lists claude-sonnet-5.5 as the latest Sonnet.
const MODEL = 'anthropic/claude-sonnet-5.5';
const APPS = ['app:support-bot', 'app:data-analyst'];
const MODES = ['cached', 'uncached'] as const;
const QUESTIONS = [
  'Summarize rule 12 in one sentence.',
  'What does rule 250 say?',
  'Which rule mentions rule 399?',
];
const RUN_ID = String(Date.now());

// ~400 filler lines ≈ 8k tokens, above the 4,096-token cache minimum for every Claude model.
const filler = Array.from(
  { length: 400 },
  (_, i) => `Policy rule ${i + 1}: Escalate unresolved tickets after review, log every action, and never share customer data.`,
).join('\n');

for (const mode of MODES) {
  for (const app of APPS) {
    // Run ID + mode + app lead the prompt so each run/mode/app gets a fresh cache prefix (request 1 writes).
    const system = `Run ${RUN_ID} ${mode} - You are ${app}. Answer briefly using the policy below.\n\n${filler}`;
    for (const [i, prompt] of QUESTIONS.entries()) {
      const result = await generateText({
        model: MODEL,
        system,
        prompt,
        maxOutputTokens: 50,
        // App tag sent as a header: a proxy layer could add this to tag traffic without changing app code.
        headers: { 'ai-reporting-tags': app },
        providerOptions: {
          gateway: {
            tags: ['env:demo', `mode:${mode}`, `run:${RUN_ID}`],
            user: 'demo-user-1',
            ...(mode === 'cached' ? { caching: 'auto' as const } : {}),
          } satisfies GatewayProviderOptions,
        },
      });
      const { inputTokens, inputTokenDetails } = result.usage;
      console.log(
        `${mode.padEnd(9)} ${app.padEnd(18)} req ${i + 1}  input=${inputTokens}  cacheWrite=${inputTokenDetails.cacheWriteTokens ?? 0}  cacheRead=${inputTokenDetails.cacheReadTokens ?? 0}`,
      );
    }
  }
}

console.log(`\nRun ID: ${RUN_ID}\nReport (after a few minutes): npm run report -- ${RUN_ID}`);
