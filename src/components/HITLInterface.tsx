import 'react-pdf-highlighter/dist/style.css';
import React, { useState } from 'react';
import { PdfLoader, PdfHighlighter, Highlight } from 'react-pdf-highlighter';
import { useNavigate } from 'react-router-dom';

// A sample dummy pdf URL to use as fallback
const DUMMY_PDF_URL = "https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf";

export default function HITLInterface() {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Load PDF to Viewer
      const fileUrl = URL.createObjectURL(file);
      setPdfUrl(fileUrl);
      
      // Send to FastAPI (Express mock)
      setLoading(true);
      const formData = new FormData();
      formData.append("file", file);
      
      try {
        const res = await fetch("/api/extract", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        setExtractedData(data);
      } catch (err) {
        console.error("Extraction failed", err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleApprove = (directive: any) => {
    // In a real app, this goes to PostgreSQL DB.
    // For now we use localStorage to pass to Dashboard.
    const existing = JSON.parse(localStorage.getItem("approvedData") || "[]");
    localStorage.setItem("approvedData", JSON.stringify([...existing, directive]));
    
    // Remove from UI
    setExtractedData({
      ...extractedData,
      directives: extractedData.directives.filter((d: any) => d.id !== directive.id)
    });
  };

  const handleReject = (directive: any) => {
    setExtractedData({
      ...extractedData,
      directives: extractedData.directives.filter((d: any) => d.id !== directive.id)
    });
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#F8FAFC] text-slate-900 font-sans overflow-hidden">
      {/* Header Navigation */}
      <nav className="flex items-center justify-between h-16 px-6 bg-white border-b border-slate-200 shrink-0">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-indigo-900 px-3 py-1.5 rounded">
            <span className="text-white font-bold tracking-tight text-lg">NYAYA-SETU</span>
          </div>
          <span className="text-slate-400 text-sm">v1.0.4</span>
        </div>
        <div className="flex items-center space-x-6">
          <label className="flex items-center bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded text-indigo-700 text-xs font-bold uppercase tracking-wider cursor-pointer hover:bg-indigo-100 transition">
             Upload Judgment
             <input type="file" accept="application/pdf" className="hidden" onChange={handleFileUpload} />
          </label>
          <div className="flex items-center bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            <span className="text-emerald-700 text-xs font-semibold uppercase tracking-wider flex items-center">
              <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span>
              🛡️ 100% Human-Verified Data Pipeline
            </span>
          </div>
          <div className="flex items-center space-x-3 border-l pl-6 border-slate-200">
            <div className="text-right cursor-pointer" onClick={() => navigate("/dashboard")}>
              <p className="text-xs font-bold hover:text-indigo-600 transition">Admin Panel</p>
              <p className="text-[10px] text-slate-500">Dept. of Revenue</p>
            </div>
            <div className="w-8 h-8 bg-slate-200 rounded-full"></div>
          </div>
        </div>
      </nav>

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Pane: PDF Viewer */}
        <div className="w-1/2 flex flex-col bg-slate-100 border-r border-slate-200 relative h-full">
          {!pdfUrl ? (
            <div className="flex h-full items-center justify-center text-gray-400">
              <p>Upload a PDF to view.</p>
            </div>
          ) : (
            <PdfLoader url={pdfUrl} beforeLoad={<div className="p-4 text-center">Loading Judgment...</div>}>
              {(pdfDocument) => (
                <PdfHighlighter
                  pdfDocument={pdfDocument}
                  enableAreaSelection={(event) => event.altKey}
                  onScrollChange={() => {}}
                  pdfScaleValue="page-width"
                  scrollRef={() => {}}
                  onSelectionFinished={() => null}
                  highlightTransform={(highlight, index, setTip, hideTip, viewportToScaled, screenshot, isScrolledTo) => {
                    return (
                       <div 
                         key={index} 
                         className="absolute bg-yellow-300 opacity-40 box-border border-b-2 border-yellow-500" 
                         style={{
                           left: highlight.position.boundingRect.x1,
                           top: highlight.position.boundingRect.y1,
                           width: highlight.position.boundingRect.width,
                           height: highlight.position.boundingRect.height,
                         }}
                       />
                    )
                  }}
                  highlights={extractedData?.directives ? extractedData.directives.map((d: any) => ({
                    id: d.id,
                    position: { 
                      boundingRect: d.bounding_box, 
                      rects: [d.bounding_box], 
                      pageNumber: d.source_page 
                    },
                    content: { text: d.text },
                    comment: { text: d.category }
                  })) : []}
                />
              )}
            </PdfLoader>
          )}
        </div>

        {/* Right Pane: HITL Interface */}
        <div className="w-1/2 flex flex-col bg-white overflow-y-auto">
          {loading ? (
            <div className="flex space-x-2 items-center justify-center p-6 text-indigo-600 font-medium">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600"></div>
              <p>AI is processing Document & Limitations...</p>
            </div>
          ) : extractedData ? (
            <>
              <div className="p-6 space-y-6 flex-1">
                {/* Case Overview Section */}
                <header className="border-b pb-4">
                  <h2 className="text-xl font-bold tracking-tight text-slate-800">HITL Verification Workbench</h2>
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Case Number</p>
                      <p className="text-sm font-semibold">{extractedData.case_number}</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Order Date</p>
                      <p className="text-sm font-semibold">{extractedData.date_of_order}</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Appeal Window</p>
                      <p className="text-sm font-semibold text-indigo-600">{extractedData.appeal_window_days} Days</p>
                    </div>
                  </div>
                </header>
              
                {extractedData.directives.length === 0 && (
                  <p className="text-emerald-700 font-medium p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                    All directives processed!
                  </p>
                )}

                {extractedData.directives.map((dir: any) => (
                  <div key={dir.id} className={`border-2 ${dir.confidence < 0.70 ? 'border-rose-300 bg-rose-50' : 'border-slate-200 bg-white'} rounded-xl overflow-hidden shadow-sm`}>
                    {dir.confidence < 0.70 && (
                      <div className="bg-rose-500 px-4 py-2 flex items-center justify-between">
                        <span className="text-white text-xs font-bold uppercase tracking-wider flex items-center">
                          ⚠️ Low Confidence Match ({Math.round(dir.confidence * 100)}%)
                        </span>
                        <span className="bg-white/20 text-white text-[10px] px-2 py-0.5 rounded">ID: {dir.id}</span>
                      </div>
                    )}
                    
                    <div className="p-5 space-y-4">
                      <div>
                        <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">
                          Extracted Directive Text (Page {dir.source_page})
                        </label>
                        <textarea className={`w-full text-sm bg-white border ${dir.confidence < 0.70 ? 'border-rose-200' : 'border-slate-200'} rounded p-3 min-h-[80px] shadow-inner resize-y focus:outline-none`} defaultValue={dir.text} />
                      </div>

                      <div className="flex space-x-4">
                        <div className="flex-1">
                          <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Calculated Deadline</label>
                          <div className={`flex items-center bg-white border ${dir.confidence ? 'border-rose-200' : 'border-slate-200'} rounded p-2`}>
                            <input type="date" className="text-sm font-semibold w-full bg-transparent focus:outline-none" defaultValue={dir.deadline_explicit || dir.deadline_inferred} />
                            {dir.is_inferred && <span className="ml-2 text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded whitespace-nowrap">INFERRED</span>}
                          </div>
                        </div>
                        <div className="flex-1">
                          <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Category</label>
                          <select className={`w-full text-sm bg-white border ${dir.confidence < 0.70 ? 'border-rose-200' : 'border-slate-200'} rounded p-2 focus:outline-none`} defaultValue={dir.category}>
                            <option value="COMPLIANCE_REQUIRED">Compliance</option>
                            <option value="PAYMENT_DUE">Payment Due</option>
                            <option value="STATUS_REPORT_DUE">Status Report</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 pt-2">
                        <button onClick={() => handleApprove({ ...dir, case_number: extractedData.case_number, case_title: `${extractedData.parties.petitioner} vs ${extractedData.parties.respondent}` })} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold py-2.5 rounded-lg transition-colors shadow-sm">
                          ✅ Approve Record
                        </button>
                        <button className="flex-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-bold py-2.5 rounded-lg transition-colors shadow-sm">
                          ✏️ Manual Edit
                        </button>
                        <button onClick={() => handleReject(dir)} className="bg-rose-100 hover:bg-rose-200 text-rose-700 p-2.5 rounded-lg shadow-sm transition-colors">
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Global Action Bar */}
              <div className="mt-auto border-t border-slate-200 p-6 bg-slate-50 flex items-center justify-between shrink-0">
                <div>
                  <p className="text-xs text-slate-500">Verification Progress</p>
                  <div className="w-48 h-1.5 bg-slate-200 rounded-full mt-1 overflow-hidden">
                    <div className="w-1/3 h-full bg-indigo-600" style={{width: extractedData.directives.length === 0 ? '100%' : '50%'}}></div>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button className="bg-slate-800 hover:bg-slate-900 transition-colors text-white px-6 py-2 rounded-lg font-bold text-sm shadow-sm">Submit Batch</button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex h-full items-center justify-center p-8 text-center flex-col">
              <div className="w-32 h-32 bg-slate-50 rounded-full flex items-center justify-center border-4 border-slate-100 shadow-inner mb-6">
                <svg className="h-12 w-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-xl font-bold tracking-tight text-slate-800">Workspace Empty</p>
              <p className="text-sm text-slate-500 mt-2 max-w-sm">Upload a Judgment PDF to begin the automated extraction and limitation verification process.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
