import { useState } from "react";
import { jsPDF } from "jspdf";

const AI_BASE = import.meta.env.VITE_AI_BASE_URL || "/ai";

const steps = [
  { id: 1, title: "Campaign Basics" },
  { id: 2, title: "Goals & Audience" },
  { id: 3, title: "Budget & Tone" },
  { id: 4, title: "Review & Generate" },
];

const initialForm = {
  clientName: "",
  industry: "",
  website: "",
  objective: "",
  audience: "",
  budget: "",
  tone: "Professional",
};

export default function AIBuilder() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const canContinue = () => {
    if (step === 1) {
      return formData.clientName && formData.industry && formData.website;
    }
    if (step === 2) {
      return formData.objective && formData.audience;
    }
    if (step === 3) {
      return formData.budget && formData.tone;
    }
    return true;
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (step < steps.length) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${AI_BASE}/generate/copy`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "AI service error");
      } else {
        setResult(data);
      }
    } catch (err) {
      setError("Unable to connect to AI service.");
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = async () => {
    if (!result) return;

    setExporting(true);
    try {
      const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 40;
      const maxWidth = pageWidth - margin * 2;
      const lineHeight = 18;
      let cursorY = margin;

      const addText = (text, fontSize = 12, fontStyle = "normal") => {
        pdf.setFontSize(fontSize);
        pdf.setFont(undefined, fontStyle);
        const lines = pdf.splitTextToSize(text, maxWidth);
        lines.forEach((line) => {
          if (cursorY + lineHeight > pageHeight - margin) {
            pdf.addPage();
            cursorY = margin;
          }
          pdf.text(line, margin, cursorY);
          cursorY += lineHeight;
        });
      };

      const addSection = (title, text) => {
        pdf.setFontSize(14);
        pdf.setFont(undefined, "bold");
        if (cursorY + lineHeight > pageHeight - margin) {
          pdf.addPage();
          cursorY = margin;
        }
        pdf.text(title, margin, cursorY);
        cursorY += lineHeight + 4;

        pdf.setFontSize(11);
        pdf.setFont(undefined, "normal");
        addText(text, 11);
        cursorY += 4;
      };

      pdf.setFontSize(20);
      pdf.setFont(undefined, "bold");
      pdf.text("Campaign Brief", margin, cursorY);
      cursorY += lineHeight + 10;

      pdf.setFontSize(11);
      pdf.setFont(undefined, "normal");
      addText(`Generated for: ${formData.clientName || "Client"}`);
      addText(`Industry: ${formData.industry || "N/A"}`);
      addText(`Website: ${formData.website || "N/A"}`);
      cursorY += 6;

      addSection("Campaign title", result.title || "N/A");
      addSection("Tone guide", result.toneGuide || "N/A");
      addSection("Visual concept", result.visualConcept || "N/A");

      pdf.setFontSize(14);
      pdf.setFont(undefined, "bold");
      if (cursorY + lineHeight > pageHeight - margin) {
        pdf.addPage();
        cursorY = margin;
      }
      pdf.text("Headlines", margin, cursorY);
      cursorY += lineHeight + 4;

      pdf.setFontSize(11);
      pdf.setFont(undefined, "normal");
      (result.headlines || []).forEach((headline, index) => {
        addText(`${index + 1}. ${headline}`);
      });
      if (!result.headlines?.length) {
        addText("No headlines available.");
      }
      cursorY += 6;

      pdf.setFontSize(14);
      pdf.setFont(undefined, "bold");
      if (cursorY + lineHeight > pageHeight - margin) {
        pdf.addPage();
        cursorY = margin;
      }
      pdf.text("Recommended channels", margin, cursorY);
      cursorY += lineHeight + 4;

      pdf.setFontSize(11);
      pdf.setFont(undefined, "normal");
      (result.channels || []).forEach((channel) => {
        addText(`${channel.channel || "Channel"} — ${channel.allocation || "Allocation"}`);
      });
      if (!result.channels?.length) {
        addText("No channels available.");
      }

      pdf.save("campaign-brief.pdf");
    } catch (err) {
      console.error(err);
      setError("Unable to export PDF. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-white p-6 shadow-sm shadow-slate-200">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-950">AI Campaign Builder</h2>
            <p className="mt-2 text-sm text-slate-500">Create a campaign brief with guided AI assistance.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {steps.map((item) => (
              <span
                key={item.id}
                className={`rounded-full px-4 py-2 text-xs font-semibold ${
                  step === item.id ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                {item.title}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6">
          {step === 1 && (
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Client name</span>
                <input
                  value={formData.clientName}
                  onChange={(e) => handleChange("clientName", e.target.value)}
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-400"
                  placeholder="Example: Apex Films"
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Industry</span>
                <input
                  value={formData.industry}
                  onChange={(e) => handleChange("industry", e.target.value)}
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-400"
                  placeholder="Example: Entertainment"
                />
              </label>
              <label className="col-span-full space-y-2">
                <span className="text-sm font-medium text-slate-700">Website</span>
                <input
                  value={formData.website}
                  onChange={(e) => handleChange("website", e.target.value)}
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-400"
                  placeholder="https://example.com"
                />
              </label>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Campaign objective</span>
                <textarea
                  value={formData.objective}
                  onChange={(e) => handleChange("objective", e.target.value)}
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-400"
                  rows={4}
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Target audience</span>
                <textarea
                  value={formData.audience}
                  onChange={(e) => handleChange("audience", e.target.value)}
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-400"
                  rows={4}
                />
              </label>
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Budget</span>
                <input
                  value={formData.budget}
                  onChange={(e) => handleChange("budget", e.target.value)}
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-400"
                  placeholder="Example: $10,000"
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Tone</span>
                <select
                  value={formData.tone}
                  onChange={(e) => handleChange("tone", e.target.value)}
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-400"
                >
                  <option>Professional</option>
                  <option>Bold</option>
                  <option>Friendly</option>
                  <option>Luxury</option>
                </select>
              </label>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="text-lg font-semibold text-slate-950">Review your inputs</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {Object.entries(formData).map(([key, value]) => (
                    <div key={key} className="rounded-3xl bg-white p-4 shadow-sm shadow-slate-100">
                      <p className="text-xs uppercase tracking-wide text-slate-400">{key.replace(/([A-Z])/g, " $1")}</p>
                      <p className="mt-2 text-sm text-slate-700">{value || "—"}</p>
                    </div>
                  ))}
                </div>
              </div>
              {error && <div className="rounded-3xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            {step > 1 && (
              <button
                onClick={handleBack}
                className="rounded-3xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Back
              </button>
            )}
            {step < steps.length && (
              <button
                onClick={handleNext}
                disabled={!canContinue()}
                className="rounded-3xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                Next
              </button>
            )}
          </div>

          {step === steps.length && (
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="rounded-3xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {loading ? "Generating…" : "Generate Brief"}
            </button>
          )}
        </div>
      </div>

      {result && (
        <div id="ai-result-card" className="rounded-3xl bg-white p-6 shadow-sm shadow-slate-200">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-slate-950">AI Campaign Brief</h2>
              <p className="mt-2 text-sm text-slate-500">Generated from your campaign inputs.</p>
            </div>
            <button
              onClick={downloadPdf}
              disabled={exporting}
              className={`rounded-3xl px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-slate-900/10 transition ${exporting ? "bg-slate-500 cursor-not-allowed" : "bg-slate-950 hover:bg-slate-900"}`}
            >
              {exporting ? "Downloading…" : "Download PDF"}
            </button>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl bg-slate-50 p-5">
              <h3 className="text-lg font-semibold text-slate-950">Campaign title</h3>
              <p className="mt-3 text-slate-700">{result.title}</p>
            </div>

            <div className="rounded-3xl bg-slate-50 p-5">
              <h3 className="text-lg font-semibold text-slate-950">Tone guide</h3>
              <p className="mt-3 text-slate-700">{result.toneGuide}</p>
            </div>
          </div>

          <div className="mt-6 grid gap-6">
            <div className="rounded-3xl bg-slate-50 p-5">
              <h3 className="text-lg font-semibold text-slate-950">Headlines</h3>
              <ul className="mt-4 space-y-3 text-slate-700">
                {result.headlines?.map((headline, index) => (
                  <li key={index} className="rounded-3xl bg-white p-4 shadow-sm shadow-slate-100">
                    <span className="font-medium text-slate-900">Headline {index + 1}:</span> {headline}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl bg-slate-50 p-5">
              <h3 className="text-lg font-semibold text-slate-950">Recommended channels</h3>
              <div className="mt-4 space-y-3 text-slate-700">
                {result.channels?.map((channel, index) => (
                  <div key={index} className="rounded-3xl bg-white p-4 shadow-sm shadow-slate-100">
                    <div className="flex items-center justify-between text-sm text-slate-500">
                      <span>{channel.channel}</span>
                      <span className="font-semibold text-slate-900">{channel.allocation}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-3xl bg-slate-50 p-5">
            <h3 className="text-lg font-semibold text-slate-950">Visual concept</h3>
            <p className="mt-3 text-slate-700">{result.visualConcept}</p>
          </div>
        </div>
      )}
    </div>
  );
}
