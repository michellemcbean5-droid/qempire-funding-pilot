import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import FundingLayout from "@/components/FundingLayout";
import { toast } from "sonner";
import {
  Building2, DollarSign, FileText, Upload, Trash2,
  CheckCircle2, ChevronRight, ChevronLeft, Sparkles, Loader2
} from "lucide-react";

const INDUSTRIES = [
  "Technology", "Healthcare", "Finance", "Retail", "Manufacturing",
  "Real Estate", "Education", "Food & Beverage", "Construction",
  "Transportation", "Agriculture", "Entertainment", "Non-Profit", "Other"
];

const BUSINESS_TYPES = [
  "LLC", "Corporation (C-Corp)", "Corporation (S-Corp)", "Sole Proprietorship",
  "Partnership", "Non-Profit 501(c)(3)", "Cooperative", "Other"
];

const EMPLOYEE_COUNTS = ["1-5", "6-10", "11-25", "26-50", "51-100", "101-250", "251-500", "500+"];
const REVENUE_RANGES = ["Pre-Revenue", "$1 - $50K", "$50K - $250K", "$250K - $1M", "$1M - $5M", "$5M+"];
const FUNDING_NEEDS = ["$10K - $50K", "$50K - $250K", "$250K - $1M", "$1M - $5M", "$5M+"];
const CREDIT_SCORES = ["Below 580", "580-669", "670-739", "740-799", "800+", "Unknown"];
const FUNDING_TYPES = ["Grants", "SBA Loans", "Business Loans", "VC Investment", "Angel Investment", "Accelerator Programs"];
const DOC_TYPES = [
  { value: "business_plan", label: "Business Plan" },
  { value: "tax_return", label: "Tax Return" },
  { value: "financial_statement", label: "Financial Statement" },
  { value: "bank_statement", label: "Bank Statement" },
  { value: "articles_of_incorporation", label: "Articles of Incorporation" },
  { value: "pitch_deck", label: "Pitch Deck" },
  { value: "other", label: "Other" },
] as const;

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [selectedDocType, setSelectedDocType] = useState<typeof DOC_TYPES[number]["value"]>("business_plan");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: profile, refetch: refetchProfile } = trpc.business.getProfile.useQuery();
  const { data: documents, refetch: refetchDocs } = trpc.business.getDocuments.useQuery();

  const [form, setForm] = useState({
    companyName: profile?.companyName ?? "",
    industry: profile?.industry ?? "",
    businessType: profile?.businessType ?? "",
    description: profile?.description ?? "",
    website: profile?.website ?? "",
    yearFounded: profile?.yearFounded ?? new Date().getFullYear(),
    employeeCount: profile?.employeeCount ?? "",
    annualRevenue: profile?.annualRevenue ?? "",
    location: profile?.location ?? "",
    ein: profile?.ein ?? "",
    fundingNeed: profile?.fundingNeed ?? "",
    fundingPurpose: profile?.fundingPurpose ?? "",
    fundingTypes: (profile?.fundingTypes as string[]) ?? [],
    creditScore: profile?.creditScore ?? "",
  });

  const upsertProfile = trpc.business.upsertProfile.useMutation({
    onSuccess: () => { refetchProfile(); toast.success("Profile saved!"); },
    onError: (e) => toast.error(e.message),
  });

  const uploadDoc = trpc.business.uploadDocument.useMutation({
    onSuccess: () => { refetchDocs(); toast.success("Document uploaded!"); },
    onError: (e) => toast.error(e.message),
  });

  const deleteDoc = trpc.business.deleteDocument.useMutation({
    onSuccess: () => { refetchDocs(); toast.success("Document removed."); },
  });

  const generateSummary = trpc.business.generateSummary.useMutation({
    onSuccess: (data) => toast.success("AI summary generated!", { description: data.summary.slice(0, 100) + "..." }),
    onError: (e) => toast.error(e.message),
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error("File must be under 10MB."); return; }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      uploadDoc.mutate({
        fileName: file.name,
        fileData: base64,
        mimeType: file.type,
        fileSize: file.size,
        docType: selectedDocType,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const toggleFundingType = (type: string) => {
    setForm(f => ({
      ...f,
      fundingTypes: f.fundingTypes.includes(type)
        ? f.fundingTypes.filter(t => t !== type)
        : [...f.fundingTypes, type],
    }));
  };

  const handleSave = (isOnboarded = false) => {
    upsertProfile.mutate({ ...form, isOnboarded });
  };

  const steps = [
    { num: 1, label: "Company Info", icon: <Building2 className="w-4 h-4" /> },
    { num: 2, label: "Funding Needs", icon: <DollarSign className="w-4 h-4" /> },
    { num: 3, label: "Documents", icon: <FileText className="w-4 h-4" /> },
  ];

  return (
    <FundingLayout title="Business Onboarding">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🧜🏾‍♀️</span>
            <div>
              <h1 className="text-2xl font-bold gradient-text-ocean">Build Your Funding Profile</h1>
              <p className="text-[#F0F0FF]/60 text-sm">The more we know, the better we match you to funding.</p>
            </div>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={s.num} className="flex items-center gap-2">
              <button
                onClick={() => setStep(s.num)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  step === s.num
                    ? "bg-[#4169E1] text-white"
                    : step > s.num
                    ? "bg-[#4169E1]/20 text-[#00FFFF] border border-[#4169E1]/30"
                    : "bg-[#0D0D2B] text-[#F0F0FF]/40 border border-[#4169E1]/15"
                }`}
              >
                {step > s.num ? <CheckCircle2 className="w-4 h-4" /> : s.icon}
                <span className="hidden sm:inline">{s.label}</span>
              </button>
              {i < steps.length - 1 && <ChevronRight className="w-4 h-4 text-[#4169E1]/40" />}
            </div>
          ))}
        </div>

        {/* Step 1: Company Info */}
        {step === 1 && (
          <div className="cyber-card p-6 space-y-5 animate-fade-in-up">
            <h2 className="font-bold text-lg text-[#00FFFF] mb-4">Company Information</h2>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-1.5 uppercase tracking-wider">Company Name *</label>
                <input className="cyber-input" placeholder="Acme Corp" value={form.companyName} onChange={e => setForm(f => ({ ...f, companyName: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-1.5 uppercase tracking-wider">Website</label>
                <input className="cyber-input" placeholder="https://yourcompany.com" value={form.website} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-1.5 uppercase tracking-wider">Industry</label>
                <select className="cyber-input" value={form.industry} onChange={e => setForm(f => ({ ...f, industry: e.target.value }))}>
                  <option value="">Select Industry</option>
                  {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-1.5 uppercase tracking-wider">Business Type</label>
                <select className="cyber-input" value={form.businessType} onChange={e => setForm(f => ({ ...f, businessType: e.target.value }))}>
                  <option value="">Select Type</option>
                  {BUSINESS_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-1.5 uppercase tracking-wider">Year Founded</label>
                <input type="number" className="cyber-input" placeholder="2020" value={form.yearFounded} onChange={e => setForm(f => ({ ...f, yearFounded: parseInt(e.target.value) }))} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-1.5 uppercase tracking-wider">Location</label>
                <input className="cyber-input" placeholder="City, State" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-1.5 uppercase tracking-wider">Employees</label>
                <select className="cyber-input" value={form.employeeCount} onChange={e => setForm(f => ({ ...f, employeeCount: e.target.value }))}>
                  <option value="">Select Range</option>
                  {EMPLOYEE_COUNTS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-1.5 uppercase tracking-wider">Annual Revenue</label>
                <select className="cyber-input" value={form.annualRevenue} onChange={e => setForm(f => ({ ...f, annualRevenue: e.target.value }))}>
                  <option value="">Select Range</option>
                  {REVENUE_RANGES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-1.5 uppercase tracking-wider">EIN (optional)</label>
                <input className="cyber-input" placeholder="XX-XXXXXXX" value={form.ein} onChange={e => setForm(f => ({ ...f, ein: e.target.value }))} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-1.5 uppercase tracking-wider">Business Description *</label>
              <textarea className="cyber-input min-h-[100px] resize-none" placeholder="Describe your business, what you do, and your mission..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>

            <div className="flex justify-end">
              <button onClick={() => { handleSave(); setStep(2); }} className="btn-cyber flex items-center gap-2">
                Next: Funding Needs <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Funding Needs */}
        {step === 2 && (
          <div className="cyber-card p-6 space-y-5 animate-fade-in-up">
            <h2 className="font-bold text-lg text-[#00FFFF] mb-4">Funding Requirements</h2>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-1.5 uppercase tracking-wider">Funding Amount Needed</label>
                <select className="cyber-input" value={form.fundingNeed} onChange={e => setForm(f => ({ ...f, fundingNeed: e.target.value }))}>
                  <option value="">Select Range</option>
                  {FUNDING_NEEDS.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-1.5 uppercase tracking-wider">Credit Score Range</label>
                <select className="cyber-input" value={form.creditScore} onChange={e => setForm(f => ({ ...f, creditScore: e.target.value }))}>
                  <option value="">Select Range</option>
                  {CREDIT_SCORES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-2 uppercase tracking-wider">Funding Types Sought</label>
              <div className="flex flex-wrap gap-2">
                {FUNDING_TYPES.map(type => (
                  <button
                    key={type}
                    onClick={() => toggleFundingType(type)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                      form.fundingTypes.includes(type)
                        ? "bg-[#4169E1]/30 border-[#4169E1] text-[#00FFFF]"
                        : "bg-[#0D0D2B] border-[#4169E1]/20 text-[#F0F0FF]/60 hover:border-[#4169E1]/50"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-1.5 uppercase tracking-wider">What will you use the funding for?</label>
              <textarea className="cyber-input min-h-[100px] resize-none" placeholder="Describe how you plan to use the funding (equipment, hiring, marketing, expansion, etc.)" value={form.fundingPurpose} onChange={e => setForm(f => ({ ...f, fundingPurpose: e.target.value }))} />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button onClick={() => setStep(1)} className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#4169E1]/30 text-[#F0F0FF]/60 hover:text-[#F0F0FF] transition-colors">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={() => { handleSave(); setStep(3); }} className="btn-cyber flex items-center gap-2">
                Next: Documents <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Documents */}
        {step === 3 && (
          <div className="space-y-5 animate-fade-in-up">
            <div className="cyber-card p-6">
              <h2 className="font-bold text-lg text-[#00FFFF] mb-4">Upload Business Documents</h2>
              <p className="text-[#F0F0FF]/60 text-sm mb-5">Upload your credentials to strengthen funding applications. All files are encrypted and secure.</p>

              <div className="flex gap-3 mb-4">
                <select
                  className="cyber-input flex-1"
                  value={selectedDocType}
                  onChange={e => setSelectedDocType(e.target.value as typeof selectedDocType)}
                >
                  {DOC_TYPES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadDoc.isPending}
                  className="btn-cyber flex items-center gap-2 whitespace-nowrap"
                >
                  {uploadDoc.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  Upload File
                </button>
                <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg" />
              </div>

              {/* Document List */}
              {documents && documents.length > 0 ? (
                <div className="space-y-2">
                  {documents.map(doc => (
                    <div key={doc.id} className="flex items-center gap-3 p-3 rounded-lg bg-[#0A0A1A] border border-[#4169E1]/15">
                      <FileText className="w-5 h-5 text-[#4169E1] flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-[#F0F0FF] truncate">{doc.fileName}</div>
                        <div className="text-xs text-[#F0F0FF]/40">{doc.docType?.replace(/_/g, " ")} · {doc.fileSize ? `${(doc.fileSize / 1024).toFixed(1)} KB` : ""}</div>
                      </div>
                      <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="text-xs text-[#00FFFF] hover:underline">View</a>
                      <button onClick={() => deleteDoc.mutate({ id: doc.id })} className="text-[#F0F0FF]/30 hover:text-red-400 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-[#F0F0FF]/40 border border-dashed border-[#4169E1]/20 rounded-lg">
                  <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No documents uploaded yet</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <button onClick={() => setStep(2)} className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#4169E1]/30 text-[#F0F0FF]/60 hover:text-[#F0F0FF] transition-colors">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>

              <div className="flex gap-3">
                <button
                  onClick={() => generateSummary.mutate()}
                  disabled={generateSummary.isPending}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#BF00FF]/40 text-[#BF00FF] hover:bg-[#BF00FF]/10 transition-all text-sm font-medium"
                >
                  {generateSummary.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  AI Summary
                </button>
                <button
                  onClick={() => handleSave(true)}
                  disabled={upsertProfile.isPending}
                  className="btn-cyber flex items-center gap-2"
                >
                  {upsertProfile.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Complete Onboarding
                </button>
              </div>
            </div>

            {profile?.isOnboarded && (
              <div className="cyber-card-aqua p-4 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#00FFFF] flex-shrink-0" />
                <div>
                  <div className="text-[#00FFFF] font-semibold text-sm">Onboarding Complete!</div>
                  <div className="text-[#F0F0FF]/60 text-xs">Your profile is ready. Head to Discover Funding to find your matches.</div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </FundingLayout>
  );
}
