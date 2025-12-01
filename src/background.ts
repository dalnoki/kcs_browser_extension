const generalRules = [
  "Always use present tense",
  "Favor active voice over passive voice (I do my homework vs My homework is done)",
  "Keep sentences short (~23 words)",
  "Use imperative mood when giving instructions (think command, not request)",
  "Avoid wiggle words ( eg. nearly all, significantly)",
  "Acronyms should be capitalized unless it is common to not do so (example: SDK vs. IdP vs. gRPC)",
  "Bullet points are best used in 3s, however the Applies To and Symptom section should always be bulleted.",
  "When referencing Sentry's plans - try always to use the terminology latest and legacy. Legacy should refer to anything that is not the latest.",
]

const titleRules = [
  "Customer-facing articles should be in the form of a question (i.e “How do I upload source maps?”, “When should I delete events?”) OR in the form of a “how-to” guide (i.e. `How to Opt-out of publicity clause`)",
  "Internal guides should start with `Internal Guide: ...`",
  "Articles about specific SDKs that don't have a section should start with `[<SDK-name>] some title`",
 ]
 
 const issueRules = [
  "If the title is a question the issue should be a statement",
  "Issue should be written from the customers perspective",
  "When crafting an issue statement, try to use synonyms for the same concept (minified vs. obfuscated) where customers use phrases interchangeably even though our product docs do not or they are not technically strict synonyms.",
  "The purpose of the issue statement is to catch as many keywords as possible related to the problem statement to ensure that the result appears first for a specific issue."
 ]

 const appliesToRules = ["If the article can only apply to SaaS Sentry say `customer` otherwise say user."]

 const symptomRules = [
  "Most articles don't need a symptom unless it's very different or hard to relate back to the issue statement. Example: a source map upload fails with 403 response - but the symptom is unsymbolicated stack traces."
 ]

 const resolutionRules = [
  "If resolution includes ordered steps they should be numbered.",
  "If the article includes more than one possible resolution they should be ordered by likelihood of effectiveness.",
  "Certain resolutions require folks contact support. Never tell people to write to support@sentry.io point instead to the request submission page on the help center: https://sentry.zendesk.com/hc/en-us/requests/new",
  "Resolutions should be sufficient to solve. Additional info may not always be required (example: additional explanatory info about a features purpose).",
  ""
 ]

 const sectionRules = [
  "Sections are intentionally broad. SDK articles that apply only to one Language should be in that language's section."
 ]

 const linksAndAttachmentsRules = [
  "Always link to docs, never quote from docs",
  "Try to avoid linking to resources that are not in Sentry's control (work with the publisher on this)",
  "Always inline screenshots, never add them as attachments"
 ]

 const ruleGroups = [
  generalRules,
  titleRules,
  issueRules,
  appliesToRules,
  symptomRules,
  resolutionRules,
  sectionRules,
  linksAndAttachmentsRules,
];

const output = ruleGroups
  .flatMap(group => group.map(rule => `${rule} - evaluation`))
  .join('\n');

// Simple callable function for React apps/pages (popup, options, etc.)
export async function checkText(title: string, content: string): Promise<string> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  
  if (!apiKey) {
    throw new Error("OpenAI API key not found. Please set VITE_OPENAI_API_KEY in your .env file.");
  }

  const prompt = `You are a writing-rule checker for Sentry support articles.

  Evaluate the following text against these rules:
  
  ${generalRules.join("\n")}
  ${titleRules.join("\n")}
  ${issueRules.join("\n")}
  ${appliesToRules.join("\n")}
  ${symptomRules.join("\n")}
  ${resolutionRules.join("\n")}
  ${sectionRules.join("\n")}
  ${linksAndAttachmentsRules.join("\n")}
  
  Provide:
  - A plain paragraph describing any violations
  - For each violation, include the corrected version of the sentence
  - Do NOT use bullet points, lists, or headings.
  
  Title:
  ${title}
  
  Content:
  ${content}
  `;
  const requestBody = {
    model: "gpt-4.1-mini",
    input: prompt,
  };

  const res = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  if (!res.ok) {
    const err = await res.text().catch(() => "");
    throw new Error(`OpenAI error ${res.status}: ${err || res.statusText}`);
  }

  const data = await res.json();

  const result = data.output[0].content[0].text as string;
  
  if (!result) {
    throw new Error("Invalid API response: missing output_text");
  }

  return result as string;
}
