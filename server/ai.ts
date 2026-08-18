import { invokeLLM } from "./_core/llm";
import type { BusinessProfile } from "../drizzle/schema";
import pdf from "pdf-parse/lib/pdf-parse.js";

const QEMPIRE_SYSTEM_PROMPT = `You are FundingPilot AI, the intelligent core of Q-Empire Automation Division. Your voice is empowering, intelligent, nurturing, visionary, and confident. You help business owners unlock funding opportunities — grants, loans, and VC investment — by crafting compelling, personalized content that resonates with funders. Always respond with structured JSON exactly as specified.`;

function extractContent(response: Awaited<ReturnType<typeof invokeLLM>>): string {
  const content = response.choices[0]?.message?.content;
  if (!content) return "{}";
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    const textPart = content.find((p: { type: string }) => p.type === "text");
    if (textPart && "text" in textPart) return (textPart as { text: string }).text;
  }
  return "{}";
}

function safeParseJSON<T>(raw: string, fallback: T): T {
  try {
    const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}

// ─── Funding Discovery ─────────────────────────────────────────────────────────
export interface DiscoveredOpportunity {
  name: string;
  organization: string;
  type: "grant" | "loan" | "vc_investor" | "angel" | "accelerator";
  description: string;
  amount: string;
  deadline: string;
  requirements: string;
  website: string;
  contactEmail: string;
  contactName: string;
  matchScore: number;
  matchReason: string;
  industry: string;
}

export async function discoverFundingOpportunities(
  profile: BusinessProfile,
  count = 20
): Promise<DiscoveredOpportunity[]> {
  const response = await invokeLLM({
    messages: [
      { role: "system", content: QEMPIRE_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Research and generate ${count} realistic funding opportunities for this business:

Company: ${profile.companyName}
Industry: ${profile.industry}
Business Type: ${profile.businessType}
Description: ${profile.description}
Annual Revenue: ${profile.annualRevenue}
Employee Count: ${profile.employeeCount}
Location: ${profile.location}
Funding Need: ${profile.fundingNeed}
Funding Purpose: ${profile.fundingPurpose}
Funding Types Sought: ${(profile.fundingTypes as string[])?.join(", ")}
Credit Score Range: ${profile.creditScore}
Year Founded: ${profile.yearFounded}

Generate a diverse mix of grants, loans, VC investors, angel investors, and accelerators that genuinely match this business profile. Include real-world organizations and programs where possible. Score each match from 0-100 based on alignment.

Return ONLY a valid JSON array with this exact structure:
[
  {
    "name": "Program/Fund Name",
    "organization": "Organization Name",
    "type": "grant|loan|vc_investor|angel|accelerator",
    "description": "What this funding offers",
    "amount": "$X,XXX - $XX,XXX",
    "deadline": "Rolling / Month Year",
    "requirements": "Key eligibility requirements",
    "website": "https://example.com",
    "contactEmail": "contact@example.com",
    "contactName": "Contact Person or Department",
    "matchScore": 85,
    "matchReason": "Why this is a strong match for this business",
    "industry": "${profile.industry}"
  }
]`,
      },
    ],
  });

  const raw = extractContent(response);
  return safeParseJSON<DiscoveredOpportunity[]>(raw, []);
}

// ─── Application Content Generation ───────────────────────────────────────────
export interface ApplicationContent {
  applicationContent: string;
  coverLetter: string;
  estimatedValue: number;
}

export async function generateApplicationContent(
  profile: BusinessProfile,
  opportunity: { name: string; organization: string; type: string; description: string; requirements: string; amount: string }
): Promise<ApplicationContent> {
  const response = await invokeLLM({
    messages: [
      { role: "system", content: QEMPIRE_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Generate a complete, compelling funding application for this opportunity:

BUSINESS PROFILE:
Company: ${profile.companyName}
Industry: ${profile.industry}
Description: ${profile.description}
Annual Revenue: ${profile.annualRevenue}
Employee Count: ${profile.employeeCount}
Location: ${profile.location}
Funding Need: ${profile.fundingNeed}
Funding Purpose: ${profile.fundingPurpose}
Year Founded: ${profile.yearFounded}

FUNDING OPPORTUNITY:
Name: ${opportunity.name}
Organization: ${opportunity.organization}
Type: ${opportunity.type}
Description: ${opportunity.description}
Requirements: ${opportunity.requirements}
Amount: ${opportunity.amount}

Generate a professional, tailored application. The tone must be empowering, confident, and visionary — reflecting a business ready to scale.

Return ONLY valid JSON:
{
  "applicationContent": "Full application narrative (500-800 words) tailored to this specific opportunity",
  "coverLetter": "Professional cover letter (200-300 words) addressing the funder directly",
  "estimatedValue": 50000
}`,
      },
    ],
  });

  const raw = extractContent(response);
  return safeParseJSON<ApplicationContent>(raw, {
    applicationContent: "Application content generation in progress.",
    coverLetter: "Cover letter generation in progress.",
    estimatedValue: 0,
  });
}

// ─── Email Outreach Generation ─────────────────────────────────────────────────
export interface OutreachEmailContent {
  subject: string;
  body: string;
}

export async function generateOutreachEmail(
  profile: BusinessProfile,
  opportunity: { name: string; organization: string; type: string; contactName: string },
  followUpStep = 1
): Promise<OutreachEmailContent> {
  const stepContext =
    followUpStep === 1
      ? "This is the initial outreach email."
      : `This is follow-up #${followUpStep - 1}. Reference that you previously reached out and haven't heard back. Be polite, persistent, and add new value.`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: QEMPIRE_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Write a personalized outreach email from ${profile.companyName} to a ${opportunity.type} funder.

BUSINESS: ${profile.companyName} — ${profile.description}
FUNDER: ${opportunity.organization} (${opportunity.name})
CONTACT: ${opportunity.contactName || "Funding Team"}
CONTEXT: ${stepContext}

The email must be:
- Personalized to the specific funder type (${opportunity.type})
- Concise (150-250 words)
- Compelling and professional
- End with a clear call to action

Return ONLY valid JSON:
{
  "subject": "Email subject line",
  "body": "Full email body with greeting, value proposition, ask, and signature from ${profile.companyName}"
}`,
      },
    ],
  });

  const raw = extractContent(response);
  return safeParseJSON<OutreachEmailContent>(raw, {
    subject: `Funding Inquiry — ${profile.companyName}`,
    body: `Dear ${opportunity.contactName || "Funding Team"},\n\nWe are reaching out regarding ${opportunity.name}...\n\nBest regards,\n${profile.companyName}`,
  });
}

// ─── Business Profile AI Summary ───────────────────────────────────────────────
export async function generateBusinessSummary(profile: BusinessProfile): Promise<string> {
  const response = await invokeLLM({
    messages: [
      { role: "system", content: QEMPIRE_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Write a compelling 2-paragraph investor-ready business summary for:
Company: ${profile.companyName}
Industry: ${profile.industry}
Description: ${profile.description}
Revenue: ${profile.annualRevenue}
Employees: ${profile.employeeCount}
Founded: ${profile.yearFounded}
Funding Need: ${profile.fundingNeed} for ${profile.fundingPurpose}

Return plain text only, no JSON.`,
      },
    ],
  });

  const content = extractContent(response);
  return content;
}

// ─── Credential Document Extraction ─────────────────────────────────────────────
export interface CredentialExtraction {
  status: "ready" | "unsupported" | "failed";
  fields: {
    companyName: string | null;
    industry: string | null;
    businessType: string | null;
    description: string | null;
    website: string | null;
    yearFounded: number | null;
    employeeCount: string | null;
    annualRevenue: string | null;
    location: string | null;
    fundingNeed: string | null;
    fundingPurpose: string | null;
    einPresent: string | null;
  };
  confidence: number;
  notes: string;
}

const EMPTY_CREDENTIAL_EXTRACTION: CredentialExtraction = {
  status: "failed",
  fields: {
    companyName: null,
    industry: null,
    businessType: null,
    description: null,
    website: null,
    yearFounded: null,
    employeeCount: null,
    annualRevenue: null,
    location: null,
    fundingNeed: null,
    fundingPurpose: null,
    einPresent: null,
  },
  confidence: 0,
  notes: "No credential fields were extracted.",
};

function redactSensitiveText(text: string) {
  return text
    .replace(/\b\d{3}-\d{2}-\d{4}\b/g, "[REDACTED_SSN]")
    .replace(/\b\d{2}-\d{7}\b/g, "[REDACTED_TAX_ID]")
    .replace(/\b(?:\d[ -]*?){13,19}\b/g, "[REDACTED_ACCOUNT_NUMBER]");
}

export async function extractBusinessCredentialsFromPdf(
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string | null
): Promise<CredentialExtraction> {
  if (mimeType !== "application/pdf") {
    return {
      ...EMPTY_CREDENTIAL_EXTRACTION,
      status: "unsupported",
      notes: "AI extraction currently supports text-based PDF documents. You can still review and enter details manually.",
    };
  }

  try {
    const parsed = await pdf(fileBuffer);
    const safeText = redactSensitiveText(parsed.text).replace(/\s+/g, " ").trim().slice(0, 18000);
    if (safeText.length < 40) {
      return {
        ...EMPTY_CREDENTIAL_EXTRACTION,
        status: "unsupported",
        notes: "This PDF does not contain enough selectable text to extract safely. Enter the details manually or upload a text-based PDF.",
      };
    }

    const response = await invokeLLM({
      model: "gpt-5-mini",
      messages: [
        {
          role: "system",
          content: `${QEMPIRE_SYSTEM_PROMPT} Extract only business information explicitly present in the supplied text. Do not infer, invent, or output personal identifiers, account numbers, complete tax IDs, SSNs, or raw financial transaction detail. Use null for missing fields.`,
        },
        {
          role: "user",
          content: `Extract business credentials from this client-authorized PDF. File name: ${fileName}\n\nDocument text:\n${safeText}`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "business_credential_extraction",
          strict: true,
          schema: {
            type: "object",
            properties: {
              fields: {
                type: "object",
                properties: {
                  companyName: { type: ["string", "null"] },
                  industry: { type: ["string", "null"] },
                  businessType: { type: ["string", "null"] },
                  description: { type: ["string", "null"] },
                  website: { type: ["string", "null"] },
                  yearFounded: { type: ["integer", "null"] },
                  employeeCount: { type: ["string", "null"] },
                  annualRevenue: { type: ["string", "null"] },
                  location: { type: ["string", "null"] },
                  fundingNeed: { type: ["string", "null"] },
                  fundingPurpose: { type: ["string", "null"] },
                  einPresent: { type: ["string", "null"] },
                },
                required: ["companyName", "industry", "businessType", "description", "website", "yearFounded", "employeeCount", "annualRevenue", "location", "fundingNeed", "fundingPurpose", "einPresent"],
                additionalProperties: false,
              },
              confidence: { type: "integer", minimum: 0, maximum: 100 },
              notes: { type: "string" },
            },
            required: ["fields", "confidence", "notes"],
            additionalProperties: false,
          },
        },
      },
    });

    const extracted = safeParseJSON<Omit<CredentialExtraction, "status">>(extractContent(response), {
      fields: EMPTY_CREDENTIAL_EXTRACTION.fields,
      confidence: 0,
      notes: "The extraction result could not be validated.",
    });

    return { status: "ready", ...extracted };
  } catch (error) {
    console.error("[Credential Extraction] PDF extraction failed:", error);
    return {
      ...EMPTY_CREDENTIAL_EXTRACTION,
      status: "failed",
      notes: "We could not process this document. Please try again or enter the information manually.",
    };
  }
}
