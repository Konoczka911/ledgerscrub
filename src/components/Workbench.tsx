import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileJson,
  FileSpreadsheet,
  Lock,
  Plus,
  RotateCcw,
  Search,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { DEFAULT_CATEGORIZATION_RULES } from '../data/defaultRules';
import { SAMPLE_PRESETS, type SamplePresetId } from '../data/sampleDatasets';
import { formatDecimal } from '../lib/engine/amountParser';
import {
  EXPORT_FORMATS,
  exportReconciliationJson,
  exportTransactions,
  triggerFileDownload,
} from '../lib/engine/exporters';
import { processCsvFiles } from '../lib/engine/normalizer';
import type {
  CategorizationRule,
  ColumnMapping,
  DateParsePreference,
  ExportFormatId,
  RawCsvFile,
  SavedPreset,
  TransformOptions,
} from '../lib/engine/types';
import {
  FREE_ROW_LIMIT,
  canUseFeature,
  isProFormat,
  type EntitlementState,
} from '../lib/entitlements';
import {
  clearWorkspaceSnapshot,
  loadCustomRules,
  loadSavedPresets,
  loadWorkspaceSnapshot,
  saveCustomRules,
  saveSavedPresets,
  saveWorkspaceSnapshot,
} from '../lib/storage';

interface WorkbenchProps {
  entitlement: EntitlementState;
  onOpenUpgrade: (reason?: string) => void;
  initialPresetId?: SamplePresetId;
  initialFormat?: ExportFormatId;
  initialDatePreference?: DateParsePreference;
  enableAutoSave?: boolean;
}

type PreviewTab = 'all' | 'valid' | 'fees' | 'duplicates' | 'warnings' | 'csv';

const MAPPING_FIELDS: Array<{ key: keyof ColumnMapping; label: string }> = [
  { key: 'date', label: 'Date Column' },
  { key: 'description', label: 'Description Column' },
  { key: 'payee', label: 'Payee / Merchant' },
  { key: 'amount', label: 'Signed Amount' },
  { key: 'debit', label: 'Debit / Outflow' },
  { key: 'credit', label: 'Credit / Inflow' },
  { key: 'fee', label: 'Processor Fee' },
  { key: 'reference', label: 'Reference / ID' },
  { key: 'currency', label: 'Currency' },
  { key: 'status', label: 'Status' },
];

interface WorkspaceUndoState {
  files: RawCsvFile[];
  format: ExportFormatId;
  options: TransformOptions;
  mappingOverride: Partial<ColumnMapping>;
}

function buildDefaultOptions(
  rules: CategorizationRule[],
  datePreference: DateParsePreference = 'auto',
): TransformOptions {
  return {
    datePreference,
    invertSigns: false,
    cleanBankNoise: true,
    deduplicate: true,
    skipPending: true,
    splitFees: false,
    autoCategorize: true,
    sortOrder: 'desc',
    rules,
  };
}

export function Workbench({
  entitlement,
  onOpenUpgrade,
  initialPresetId = 'stripe-balance',
  initialFormat = 'quickbooks-3col',
  initialDatePreference = 'auto',
  enableAutoSave = true,
}: WorkbenchProps) {
  const isPro = canUseFeature(entitlement, 'unlimited_rows');

  const [savedRules, setSavedRules] = useState<CategorizationRule[]>(() =>
    loadCustomRules(DEFAULT_CATEGORIZATION_RULES),
  );
  const [savedPresets, setSavedPresets] = useState<SavedPreset[]>(() => loadSavedPresets());

  const initialSnapshot = useMemo(() => {
    if (!enableAutoSave) return null;
    return loadWorkspaceSnapshot();
  }, [enableAutoSave]);

  const [files, setFiles] = useState<RawCsvFile[]>(() => initialSnapshot?.files ?? []);
  const [format, setFormat] = useState<ExportFormatId>(() => {
    const candidate = initialSnapshot?.format ?? initialFormat;
    if (isProFormat(candidate) && !isPro) {
      return 'quickbooks-3col';
    }
    return candidate;
  });
  const [options, setOptions] = useState<TransformOptions>(
    () =>
      initialSnapshot?.options ?? buildDefaultOptions(savedRules, initialDatePreference),
  );
  const [mappingOverride, setMappingOverride] = useState<Partial<ColumnMapping>>(
    () => initialSnapshot?.mappingOverride ?? {},
  );

  const [undoStack, setUndoStack] = useState<WorkspaceUndoState[]>([]);
  const [selectedSampleId, setSelectedSampleId] = useState<SamplePresetId>(initialPresetId);
  const [activeTab, setActiveTab] = useState<PreviewTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [showMapping, setShowMapping] = useState(false);
  const [showRulesVault, setShowRulesVault] = useState(false);
  const [newRulePattern, setNewRulePattern] = useState('');
  const [newRuleCategory, setNewRuleCategory] = useState('');
  const [newPresetName, setNewPresetName] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [copiedCsv, setCopiedCsv] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const rulesImportRef = useRef<HTMLInputElement | null>(null);

  // Sync preset when navigating across SEO converter pages
  useEffect(() => {
    setSelectedSampleId(initialPresetId);
    if (!enableAutoSave) {
      setFiles([]);
      setMappingOverride({});
      setOptions(buildDefaultOptions(savedRules, initialDatePreference));
      setFormat(isProFormat(initialFormat) && !isPro ? 'quickbooks-3col' : initialFormat);
    }
  }, [initialPresetId, initialFormat, initialDatePreference, enableAutoSave, isPro, savedRules]);

  // Persist workspace locally when enabled
  useEffect(() => {
    if (!enableAutoSave) return;
    saveWorkspaceSnapshot({
      files,
      format,
      options,
      mappingOverride,
    });
  }, [enableAutoSave, files, format, options, mappingOverride]);

  const pushUndo = () => {
    setUndoStack((prev) => [
      ...prev.slice(-14),
      { files, format, options, mappingOverride },
    ]);
  };

  const handleUndo = () => {
    const previous = undoStack[undoStack.length - 1];
    if (!previous) return;
    setUndoStack((prev) => prev.slice(0, -1));
    setFiles(previous.files);
    setFormat(previous.format);
    setOptions(previous.options);
    setMappingOverride(previous.mappingOverride);
    setStatusNotice('Reverted the last workbench change.');
  };

  const handleReset = () => {
    pushUndo();
    setFiles([]);
    setMappingOverride({});
    setOptions(buildDefaultOptions(savedRules, initialDatePreference));
    setFormat(isProFormat(initialFormat) && !isPro ? 'quickbooks-3col' : initialFormat);
    setActiveTab('all');
    setStatusNotice('Workspace cleared.');
    if (enableAutoSave) {
      clearWorkspaceSnapshot();
    }
  };

  const result = useMemo(
    () => processCsvFiles(files, options, mappingOverride),
    [files, options, mappingOverride],
  );

  const effectiveExportFormat: ExportFormatId =
    isProFormat(format) && !isPro ? 'quickbooks-3col' : format;

  const handleLoadExample = (presetId: SamplePresetId = selectedSampleId) => {
    const preset = SAMPLE_PRESETS[presetId];
    if (!preset) return;

    pushUndo();
    setFiles(preset.files.map((f) => ({ ...f })));
    setMappingOverride({});
    setActiveTab('all');
    setStatusNotice(`Loaded realistic dataset: ${preset.label}`);
  };

  const ingestUploadedFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const incoming: RawCsvFile[] = [];
    for (const file of Array.from(fileList)) {
      const text = await file.text();
      incoming.push({
        id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        content: text,
        sizeBytes: file.size,
      });
    }

    if ((incoming.length > 1 || files.length >= 1) && !canUseFeature(entitlement, 'batch_merge')) {
      if (incoming.length > 1) {
        onOpenUpgrade(
          'Merging multiple CSV statements at once is a Pro feature. Activate Demo Pro to test multi-file batch merge & deduplication.',
        );
        return;
      }
      // Replace single file smoothly in Free mode
      pushUndo();
      setFiles(incoming);
      setMappingOverride({});
      setStatusNotice(`Loaded ${incoming[0].name} (Free mode replaces single file; Pro merges multiple files).`);
      return;
    }

    pushUndo();
    setFiles((prev) => [...prev, ...incoming]);
    setMappingOverride({});
    setStatusNotice(
      incoming.length === 1
        ? `Added ${incoming[0].name}`
        : `Merged ${incoming.length} CSV files`,
    );
  };

  const handleLoadPaste = () => {
    const trimmed = pasteText.trim();
    if (!trimmed) {
      setStatusNotice('Paste CSV text before importing.');
      return;
    }
    pushUndo();
    const pastedFile: RawCsvFile = {
      id: `pasted-${Date.now()}`,
      name: 'pasted-statement.csv',
      content: trimmed,
      sizeBytes: trimmed.length,
    };
    if (files.length >= 1 && canUseFeature(entitlement, 'batch_merge')) {
      setFiles((prev) => [...prev, pastedFile]);
    } else {
      setFiles([pastedFile]);
    }
    setMappingOverride({});
    setPasteText('');
    setShowPasteBox(false);
    setStatusNotice('Parsed pasted CSV content locally.');
  };

  const handleRemoveFile = (fileId: string) => {
    pushUndo();
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const handleSelectFormat = (targetFormat: ExportFormatId) => {
    if (isProFormat(targetFormat) && !canUseFeature(entitlement, 'pro_formats')) {
      const spec = EXPORT_FORMATS.find((f) => f.id === targetFormat);
      onOpenUpgrade(
        `${spec?.name ?? targetFormat} export is unlocked in Pro ($19 one-time). Activate Demo Pro to test this format right now.`,
      );
      return;
    }
    pushUndo();
    setFormat(targetFormat);
  };

  const handleToggleOption = (
    key: 'invertSigns' | 'cleanBankNoise' | 'deduplicate' | 'skipPending' | 'splitFees' | 'autoCategorize',
  ) => {
    if (key === 'splitFees' && !canUseFeature(entitlement, 'fee_splitting')) {
      onOpenUpgrade(
        'Automatic processor fee splitting is a Pro feature. Activate Demo Pro to extract fee expense rows automatically.',
      );
      return;
    }
    if (key === 'autoCategorize' && !canUseFeature(entitlement, 'auto_categorize')) {
      onOpenUpgrade(
        'Custom auto-categorization rules require Pro. Activate Demo Pro to customize and toggle rules.',
      );
      return;
    }
    pushUndo();
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDownloadCsv = () => {
    if (result.transactions.length === 0) return;
    const maxRows = canUseFeature(entitlement, 'unlimited_rows') ? undefined : FREE_ROW_LIMIT;
    const exported = exportTransactions(result, effectiveExportFormat, { maxRows });
    triggerFileDownload(exported.csv, exported.filename, 'text/csv;charset=utf-8');
    setStatusNotice(
      exported.truncated
        ? `Downloaded ${exported.exportedRows} of ${exported.totalRows} rows (Free tier limit). Activate Demo Pro for all ${exported.totalRows} rows.`
        : `Downloaded ${exported.filename} (${exported.exportedRows} rows).`,
    );
  };

  const handleCopyCsv = async () => {
    if (result.transactions.length === 0) return;
    const maxRows = canUseFeature(entitlement, 'unlimited_rows') ? undefined : FREE_ROW_LIMIT;
    const exported = exportTransactions(result, effectiveExportFormat, { maxRows });
    try {
      await navigator.clipboard.writeText(exported.csv);
      setCopiedCsv(true);
      setTimeout(() => setCopiedCsv(false), 1800);
    } catch {
      setStatusNotice('Clipboard access blocked by browser; use Download CSV instead.');
    }
  };

  const handleDownloadAuditJson = () => {
    if (result.transactions.length === 0) return;
    if (!canUseFeature(entitlement, 'audit_json')) {
      onOpenUpgrade(
        'Reconciliation Audit JSON export is a Pro feature. Activate Demo Pro to download structured audit reports.',
      );
      return;
    }
    const json = exportReconciliationJson(result);
    const filename = `ledgerscrub-audit-${result.detected.profile}-${new Date().toISOString().slice(0, 10)}.json`;
    triggerFileDownload(json, filename, 'application/json;charset=utf-8');
    setStatusNotice(`Downloaded ${filename}.`);
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canUseFeature(entitlement, 'auto_categorize')) {
      onOpenUpgrade('Editing custom categorization rules requires Pro. Activate Demo Pro to customize rules.');
      return;
    }
    if (!newRulePattern.trim() || !newRuleCategory.trim()) return;
    const nextRules: CategorizationRule[] = [
      {
        id: `custom-${Date.now()}`,
        pattern: newRulePattern.trim(),
        category: newRuleCategory.trim(),
        matchType: 'contains',
      },
      ...options.rules,
    ];
    setSavedRules(nextRules);
    saveCustomRules(nextRules);
    setOptions((prev) => ({ ...prev, rules: nextRules }));
    setNewRulePattern('');
    setNewRuleCategory('');
  };

  const handleDeleteRule = (id: string) => {
    if (!canUseFeature(entitlement, 'auto_categorize')) {
      onOpenUpgrade('Editing custom categorization rules requires Pro.');
      return;
    }
    const nextRules = options.rules.filter((r) => r.id !== id);
    setSavedRules(nextRules);
    saveCustomRules(nextRules);
    setOptions((prev) => ({ ...prev, rules: nextRules }));
  };

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canUseFeature(entitlement, 'saved_presets')) {
      onOpenUpgrade('Saving reusable mapping & rule presets requires Pro. Activate Demo Pro to test the Preset Vault.');
      return;
    }
    if (!newPresetName.trim()) return;
    const nextPreset: SavedPreset = {
      id: `preset-${Date.now()}`,
      name: newPresetName.trim(),
      createdAt: new Date().toISOString(),
      format: effectiveExportFormat,
      options,
      mappingOverride,
    };
    const updated = [nextPreset, ...savedPresets];
    setSavedPresets(updated);
    saveSavedPresets(updated);
    setNewPresetName('');
    setStatusNotice(`Saved preset "${nextPreset.name}" locally.`);
  };

  const handleLoadPreset = (preset: SavedPreset) => {
    pushUndo();
    setFormat(isProFormat(preset.format) && !isPro ? 'quickbooks-3col' : preset.format);
    setOptions(preset.options);
    setMappingOverride(preset.mappingOverride);
    setStatusNotice(`Applied saved preset "${preset.name}".`);
  };

  const handleExportRulesJson = () => {
    triggerFileDownload(
      JSON.stringify(options.rules, null, 2),
      'ledgerscrub-rules.json',
      'application/json;charset=utf-8',
    );
  };

  const handleImportRulesJson = async (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as CategorizationRule[];
      if (!Array.isArray(parsed)) throw new Error('Invalid rules JSON');
      setSavedRules(parsed);
      saveCustomRules(parsed);
      setOptions((prev) => ({ ...prev, rules: parsed }));
      setStatusNotice(`Imported ${parsed.length} categorization rules.`);
    } catch {
      setStatusNotice('Could not parse rules JSON file.');
    }
  };

  const visibleTransactions = useMemo(() => {
    let base = result.transactions;
    if (activeTab === 'fees') {
      base = result.transactions.filter((tx) => tx.isFeeSplit || tx.feeCents > 0);
    } else if (activeTab === 'duplicates') {
      base = result.allAnnotatedTransactions.filter((tx) => tx.isDuplicate);
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;

    return base.filter(
      (tx) =>
        tx.description.toLowerCase().includes(q) ||
        tx.payee.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        tx.reference.toLowerCase().includes(q),
    );
  }, [activeTab, result, searchQuery]);

  const rawCsvPreview = useMemo(() => {
    if (files.length === 0 || result.transactions.length === 0) return null;
    const maxRows = isPro ? undefined : FREE_ROW_LIMIT;
    return exportTransactions(result, effectiveExportFormat, { maxRows });
  }, [files.length, result, effectiveExportFormat, isPro]);

  const isTruncatedForFree = !isPro && result.transactions.length > FREE_ROW_LIMIT;

  return (
    <section
      id="workbench"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
      aria-label="CSV Cleaning Workbench"
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="load-example-btn"
            onClick={() => handleLoadExample(selectedSampleId)}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
          >
            <Sparkles className="h-4 w-4" />
            Load Realistic Example
          </button>

          <select
            aria-label="Choose realistic sample dataset"
            value={selectedSampleId}
            onChange={(e) => {
              const id = e.target.value as SamplePresetId;
              setSelectedSampleId(id);
              handleLoadExample(id);
            }}
            className="max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:outline-none sm:text-sm"
          >
            {Object.values(SAMPLE_PRESETS).map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPasteBox((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Paste CSV
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={files.length === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-6">
        {/* Dropzone & Loaded Files */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void ingestUploadedFiles(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center justify-between gap-4 rounded-xl border-2 border-dashed p-4 transition sm:flex-row sm:px-5 ${
            isDragging
              ? 'border-emerald-500 bg-emerald-50/70'
              : 'border-slate-300 bg-slate-50/50 hover:border-slate-400'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Drop your bank, Stripe, Wise, PayPal, or Revolut CSV here
              </p>
              <p className="text-xs text-slate-600">
                <Shield className="mr-1 inline h-3.5 w-3.5 text-emerald-600" />
                Processed 100% locally in browser memory · Supports `,` `;` tab `|` delimiters &amp;
                multi-file merge {isPro ? '(Unlocked)' : '(Pro)'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.tsv,.txt"
              multiple
              className="hidden"
              onChange={(e) => {
                void ingestUploadedFiles(e.target.files);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-100"
            >
              Choose CSV File{isPro ? 's' : ''}
            </button>
          </div>
        </div>

        {/* Optional Paste Box */}
        {showPasteBox && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label htmlFor="csv-paste-area" className="block text-xs font-semibold text-slate-700">
              Paste raw CSV or spreadsheet rows
            </label>
            <textarea
              id="csv-paste-area"
              rows={5}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Date,Description,Amount&#10;11/04/2026,AWS Cloud Services,-49.50"
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPasteBox(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLoadPaste}
                className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Parse Pasted CSV
              </button>
            </div>
          </div>
        )}

        {/* Active File Badges + Detected Schema */}
        {files.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                data-testid="detected-profile-badge"
                className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white"
              >
                Detected: {result.detected.label}
              </span>
              {files.map((file) => (
                <span
                  key={file.id}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {file.name}
                  <button
                    type="button"
                    onClick={() => handleRemoveFile(file.id)}
                    aria-label={`Remove ${file.name}`}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            {statusNotice && <span className="text-xs font-medium text-emerald-700">{statusNotice}</span>}
          </div>
        )}

        {files.length === 0 && statusNotice && (
          <div className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-700">{statusNotice}</div>
        )}

        {/* Target Output Format Selector */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              1. Target Accounting Format
            </span>
            <span className="text-xs text-slate-500">
              {isPro ? 'Pro Active: All 5 formats unlocked' : 'Free includes QB 3-Col & Clean ISO'}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {EXPORT_FORMATS.map((spec) => {
              const locked = spec.tier === 'pro' && !isPro;
              const selected = effectiveExportFormat === spec.id;
              return (
                <button
                  key={spec.id}
                  type="button"
                  data-testid={`format-btn-${spec.id}`}
                  onClick={() => handleSelectFormat(spec.id)}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                    selected
                      ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{spec.shortLabel}</span>
                    {spec.tier === 'pro' ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          locked
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {locked && <Lock className="h-2.5 w-2.5" />}
                        Pro
                      </span>
                    ) : (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 uppercase">
                        Free
                      </span>
                    )}
                  </div>
                  <span className="mt-1 text-xs leading-snug text-slate-600">{spec.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Transform & Cleaning Controls */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              2. Normalization &amp; Fee Rules
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                Input Dates:
                <select
                  value={options.datePreference}
                  onChange={(e) => {
                    pushUndo();
                    setOptions((prev) => ({
                      ...prev,
                      datePreference: e.target.value as DateParsePreference,
                    }));
                  }}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800"
                >
                  <option value="auto">Auto-Detect</option>
                  <option value="us">US (MM/DD/YYYY)</option>
                  <option value="eu">EU (DD/MM/YYYY)</option>
                  <option value="iso">ISO (YYYY-MM-DD)</option>
                </select>
              </label>

              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                Sort:
                <select
                  value={options.sortOrder}
                  onChange={(e) => {
                    pushUndo();
                    setOptions((prev) => ({
                      ...prev,
                      sortOrder: e.target.value as 'desc' | 'asc',
                    }));
                  }}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800"
                >
                  <option value="desc">Newest First</option>
                  <option value="asc">Oldest First</option>
                </select>
              </label>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2.5">
            {(
              [
                { key: 'cleanBankNoise', label: 'Clean Bank Noise', proOnly: false },
                { key: 'deduplicate', label: 'Remove Duplicates', proOnly: false },
                { key: 'skipPending', label: 'Skip Pending/Failed', proOnly: false },
                { key: 'invertSigns', label: 'Invert +/- Signs', proOnly: false },
                { key: 'splitFees', label: 'Split Processor Fees', proOnly: true },
                { key: 'autoCategorize', label: 'Auto-Categorize', proOnly: true },
              ] as const
            ).map(({ key, label, proOnly }) => {
              const locked =
                proOnly &&
                !canUseFeature(
                  entitlement,
                  key === 'splitFees' ? 'fee_splitting' : 'auto_categorize',
                );
              const checked = options[key];
              return (
                <button
                  key={key}
                  type="button"
                  data-testid={`toggle-${key}`}
                  onClick={() => handleToggleOption(key)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    checked && !locked
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span
                    className={`flex h-3.5 w-3.5 items-center justify-center rounded border ${
                      checked && !locked
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-400 bg-white'
                    }`}
                  >
                    {checked && !locked && <Check className="h-2.5 w-2.5" />}
                  </span>
                  {label}
                  {proOnly && (
                    <span className="rounded bg-amber-100 px-1 py-0.2 text-[10px] font-bold text-amber-800 uppercase">
                      {locked ? 'Pro' : 'Pro ✓'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Advanced Accordions */}
          <div className="mt-3 flex flex-wrap gap-3 border-t border-slate-200 pt-3">
            <button
              type="button"
              onClick={() => setShowMapping((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Column Mapping Override
              {showMapping ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowRulesVault((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Categorization Rules &amp; Saved Presets ({savedPresets.length})
              {showRulesVault ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {showMapping && (
            <div className="mt-3 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-3 lg:grid-cols-5">
              {MAPPING_FIELDS.map(({ key, label }) => {
                const value = mappingOverride[key] ?? result.detected.mapping[key];
                return (
                  <label key={key} className="block text-xs">
                    <span className="font-medium text-slate-600">{label}</span>
                    <select
                      value={value}
                      onChange={(e) => {
                        pushUndo();
                        setMappingOverride((prev) => ({
                          ...prev,
                          [key]: Number(e.target.value),
                        }));
                      }}
                      className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900"
                    >
                      <option value={-1}>— Not Mapped —</option>
                      {result.headers.map((header, idx) => (
                        <option key={`${header}-${idx}`} value={idx}>
                          {header || `Column ${idx + 1}`}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              })}
            </div>
          )}

          {showRulesVault && (
            <div className="mt-3 grid gap-4 rounded-lg border border-slate-200 bg-white p-4 lg:grid-cols-2">
              {/* Rules Manager */}
              <div>
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 uppercase">
                    Auto-Categorization Rules
                  </h4>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportRulesJson}
                      className="text-xs font-medium text-emerald-700 hover:underline"
                    >
                      Export JSON
                    </button>
                    <input
                      ref={rulesImportRef}
                      type="file"
                      accept=".json"
                      className="hidden"
                      onChange={(e) => {
                        void handleImportRulesJson(e.target.files);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => rulesImportRef.current?.click()}
                      className="text-xs font-medium text-slate-600 hover:underline"
                    >
                      Import JSON
                    </button>
                  </div>
                </div>

                <form onSubmit={handleAddRule} className="mt-2 flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={newRulePattern}
                    onChange={(e) => setNewRulePattern(e.target.value)}
                    placeholder="Keyword (e.g. DigitalOcean)"
                    className="min-w-0 flex-1 rounded border border-slate-300 px-2.5 py-1 text-xs"
                  />
                  <input
                    type="text"
                    value={newRuleCategory}
                    onChange={(e) => setNewRuleCategory(e.target.value)}
                    placeholder="Category (e.g. Hosting)"
                    className="min-w-0 flex-1 rounded border border-slate-300 px-2.5 py-1 text-xs"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </form>

                <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-xs">
                  {options.rules.map((rule) => (
                    <li
                      key={rule.id}
                      className="flex items-center justify-between rounded bg-slate-50 px-2.5 py-1"
                    >
                      <span className="truncate">
                        <code className="font-mono text-slate-700">{rule.pattern}</code>{' '}
                        <span className="text-slate-400">→</span>{' '}
                        <strong className="text-slate-900">{rule.category}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteRule(rule.id)}
                        aria-label={`Delete rule ${rule.pattern}`}
                        className="ml-2 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Saved Presets Vault */}
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase">Saved Presets Vault</h4>
                <form onSubmit={handleSavePreset} className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={newPresetName}
                    onChange={(e) => setNewPresetName(e.target.value)}
                    placeholder="Preset name (e.g. Acme Monthly Xero)"
                    className="min-w-0 flex-1 rounded border border-slate-300 px-2.5 py-1 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Save Preset
                  </button>
                </form>

                {savedPresets.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">
                    No saved presets yet. Configure your columns and rules, then save them locally for
                    one-click monthly bookkeeping.
                  </p>
                ) : (
                  <ul className="mt-2 max-h-40 space-y-1.5 overflow-y-auto text-xs">
                    {savedPresets.map((preset) => (
                      <li
                        key={preset.id}
                        className="flex items-center justify-between rounded border border-slate-200 px-2.5 py-1.5"
                      >
                        <div>
                          <span className="font-semibold text-slate-900">{preset.name}</span>
                          <span className="ml-2 text-slate-500">{preset.format}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleLoadPreset(preset)}
                            className="font-semibold text-emerald-700 hover:underline"
                          >
                            Apply
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const next = savedPresets.filter((p) => p.id !== preset.id);
                              setSavedPresets(next);
                              saveSavedPresets(next);
                            }}
                            aria-label={`Delete preset ${preset.name}`}
                            className="text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Reconciliation Summary KPIs */}
        {files.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Ready Rows</div>
                <div
                  data-testid="kpi-valid-count"
                  className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums"
                >
                  {result.summary.validTransactions}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">
                  Gross Inflows
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-emerald-700 tabular-nums">
                  {formatDecimal(result.summary.grossInflowsCents)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Outflows</div>
                <div className="mt-1 font-mono text-lg font-bold text-rose-700 tabular-nums">
                  -{formatDecimal(result.summary.totalOutflowsCents)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">
                  Fees Detected
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {formatDecimal(result.summary.totalFeesCents)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">
                  Duplicates Caught
                </div>
                <div
                  data-testid="kpi-duplicates-count"
                  className="mt-1 font-mono text-lg font-bold text-amber-700 tabular-nums"
                >
                  {result.summary.duplicatesFound}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">
                  Net Cash Flow
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {formatDecimal(result.summary.netCashFlowCents)}
                </div>
              </div>
            </div>

            {/* Free Tier Row Cap Banner */}
            {isTruncatedForFree && (
              <div
                data-testid="free-limit-banner"
                className="flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center"
              >
                <div className="text-sm text-amber-950">
                  <strong>Free tier previewing all {result.transactions.length} clean rows:</strong>{' '}
                  CSV export includes the first <strong>{FREE_ROW_LIMIT}</strong> rows. Activate Demo
                  Pro to export all {result.transactions.length} rows with zero limits.
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenUpgrade(
                      `Your dataset has ${result.transactions.length} clean transactions. Free exports up to ${FREE_ROW_LIMIT} rows — activate Demo Pro to export all ${result.transactions.length} rows.`,
                    )
                  }
                  className="shrink-0 rounded-lg bg-amber-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-950"
                >
                  Unlock All {result.transactions.length} Rows
                </button>
              </div>
            )}

            {/* Preview Filter Tabs + Live Search */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'all', label: `All (${result.transactions.length})` },
                      { id: 'valid', label: `Clean (${result.transactions.length})` },
                      {
                        id: 'fees',
                        label: `Fees (${
                          result.transactions.filter((t) => t.isFeeSplit || t.feeCents > 0).length
                        })`,
                      },
                      {
                        id: 'duplicates',
                        label: `Duplicates (${result.summary.duplicatesFound})`,
                      },
                      {
                        id: 'warnings',
                        label: `Warnings (${result.issues.length})`,
                      },
                      {
                        id: 'csv',
                        label: 'CSV Output',
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      data-testid={tab.id === 'csv' ? 'tab-csv-output' : `tab-${tab.id}`}
                      onClick={() => setActiveTab(tab.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        activeTab === tab.id
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {Object.entries(result.summary.currencyBreakdown).map(([currency, count]) => (
                    <span
                      key={currency}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700"
                    >
                      {currency}: {count}
                    </span>
                  ))}
                  {result.summary.dateRange.start && (
                    <span className="font-mono text-xs text-slate-500">
                      Range: {result.summary.dateRange.start} → {result.summary.dateRange.end}
                    </span>
                  )}
                </div>
              </div>

              {activeTab !== 'warnings' && activeTab !== 'csv' && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="relative min-w-0 flex-1 sm:max-w-sm">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      data-testid="tx-search-input"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter by description, payee, category, or ref..."
                      className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pr-8 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        aria-label="Clear search filter"
                        onClick={() => setSearchQuery('')}
                        className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  {searchQuery && (
                    <span data-testid="tx-search-count" className="text-xs font-medium text-slate-600">
                      Showing {visibleTransactions.length} matching rows
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Table, Warnings List, or Exact CSV Output Preview */}
            {activeTab === 'csv' ? (
              <div className="rounded-xl border border-slate-200 bg-slate-950 p-4 text-slate-100">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2 text-xs text-slate-300">
                  <span>
                    Exact {EXPORT_FORMATS.find((f) => f.id === effectiveExportFormat)?.name} payload
                    ({rawCsvPreview?.exportedRows ?? 0} data rows
                    {rawCsvPreview?.truncated ? `, capped at Free limit ${FREE_ROW_LIMIT}` : ''})
                  </span>
                  <span className="font-mono text-emerald-400">{rawCsvPreview?.filename}</span>
                </div>
                <pre
                  data-testid="csv-output-preview"
                  className="max-h-80 overflow-auto font-mono text-xs leading-relaxed text-slate-200"
                >
                  {rawCsvPreview?.csv ?? 'No rows ready for export.'}
                </pre>
              </div>
            ) : activeTab === 'warnings' ? (
              result.issues.length === 0 ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-6 text-center text-sm text-emerald-800">
                  Zero parsing warnings! Every active row normalized cleanly.
                </div>
              ) : (
                <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                  {result.issues.map((issue, idx) => (
                    <div
                      key={`${issue.sourceFile}-${issue.sourceRow}-${idx}`}
                      className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-white p-3 text-xs"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900">
                          {issue.sourceFile} · Row {issue.sourceRow}: {issue.reason}
                        </div>
                        <div className="mt-1 truncate font-mono text-slate-500">
                          {issue.rawSnippet}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase">
                    <tr>
                      <th className="px-3 py-2.5">ISO Date</th>
                      <th className="px-3 py-2.5">Description</th>
                      <th className="px-3 py-2.5">Payee</th>
                      <th className="px-3 py-2.5">Category</th>
                      <th className="px-3 py-2.5">Ref</th>
                      <th className="px-3 py-2.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {visibleTransactions.slice(0, 100).map((tx, idx) => {
                      const excludedByFreeCap = !isPro && activeTab === 'all' && idx >= FREE_ROW_LIMIT;
                      return (
                        <tr
                          key={tx.id}
                          className={
                            excludedByFreeCap
                              ? 'bg-amber-50/40 text-slate-500'
                              : tx.isFeeSplit
                                ? 'bg-slate-50/70'
                                : 'hover:bg-slate-50'
                          }
                        >
                          <td className="px-3 py-2 font-mono whitespace-nowrap text-slate-700">
                            {tx.isoDate}
                          </td>
                          <td className="max-w-xs truncate px-3 py-2 font-medium text-slate-900">
                            {tx.description}
                            {tx.isDuplicate && (
                              <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                Duplicate
                              </span>
                            )}
                            {tx.isFeeSplit && (
                              <span className="ml-2 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                Split Fee
                              </span>
                            )}
                            {excludedByFreeCap && (
                              <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                Pro Row
                              </span>
                            )}
                          </td>
                          <td className="max-w-[160px] truncate px-3 py-2 text-slate-600">
                            {tx.payee}
                          </td>
                          <td className="px-3 py-2 whitespace-nowrap">
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                              {tx.category}
                            </span>
                          </td>
                          <td className="px-3 py-2 font-mono whitespace-nowrap text-slate-500">
                            {tx.reference || '—'}
                          </td>
                          <td
                            className={`px-3 py-2 text-right font-mono font-semibold whitespace-nowrap tabular-nums ${
                              tx.amountCents >= 0 ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {formatDecimal(tx.amountCents)} {tx.currency}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {visibleTransactions.length > 100 && (
                  <div className="border-t border-slate-200 bg-slate-50 px-3 py-2 text-center text-xs text-slate-500">
                    Showing first 100 of {visibleTransactions.length} rows in preview table (all{' '}
                    {isPro ? visibleTransactions.length : Math.min(FREE_ROW_LIMIT, visibleTransactions.length)}{' '}
                    included on export).
                  </div>
                )}
              </div>
            )}

            {/* Export Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-900 p-4 text-white">
              <div>
                <div className="text-sm font-semibold">
                  Ready to Export:{' '}
                  {EXPORT_FORMATS.find((f) => f.id === effectiveExportFormat)?.name}
                </div>
                <div className="text-xs text-slate-300">
                  {isTruncatedForFree
                    ? `Exporting ${FREE_ROW_LIMIT} of ${result.transactions.length} rows (Free limit)`
                    : `Exporting all ${result.transactions.length} clean transactions`}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="copy-csv-btn"
                  onClick={() => void handleCopyCsv()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
                >
                  {copiedCsv ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  {copiedCsv ? 'Copied!' : 'Copy CSV'}
                </button>

                <button
                  type="button"
                  data-testid="export-audit-json-btn"
                  onClick={handleDownloadAuditJson}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
                >
                  <FileJson className="h-4 w-4" />
                  Audit JSON {!isPro && '(Pro)'}
                </button>

                <button
                  type="button"
                  data-testid="download-csv-btn"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
                >
                  <Download className="h-4 w-4" />
                  Download CSV
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              No CSV loaded yet. Click <strong>Load Realistic Example</strong> above or drop a
              bank/Stripe/Wise/PayPal CSV to inspect normalized output immediately.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
