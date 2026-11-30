import React, { useState, useEffect } from 'react';
import { Flag, X, Loader2, ShieldAlert } from 'lucide-react';
import api from '@/api/axios';
import { toast } from '@/components/ui/Toaster';
import { cn } from '@/lib/utils';

const REPORT_REASONS = [
  { value: 'spam', label: 'Spam or self-promotion', desc: 'Unsolicited ads, phishing, or repetitive promotional links' },
  { value: 'inappropriate', label: 'Inappropriate or off-topic', desc: 'NSFW, abusive language, or unrelated content' },
  { value: 'harassment', label: 'Harassment or hate speech', desc: 'Targeted personal attacks or hostile behavior' },
  { value: 'duplicate', label: 'Duplicate thread', desc: 'Already asked and answered elsewhere in the hub' },
  { value: 'other', label: 'Other issue', desc: 'Something else moderators should inspect' },
];

export function ReportModal({ isOpen, onClose, targetType = 'Question', targetId, targetTitle }) {
  const [reason, setReason] = useState('spam');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setReason('spam');
      setDetails('');
    }
  }, [isOpen, targetId]);

  if (!isOpen || !targetId) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      await api.post('/flags', {
        targetType,
        targetId,
        reason,
        details: details.trim(),
      });
      toast.success('Report submitted for moderator review');
      onClose?.();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in-50 duration-150"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onClose} />

      <div className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200/70">
              <Flag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-slate-900">
                Report {targetType}
              </h3>
              {targetTitle && (
                <p className="text-[11px] text-slate-500 truncate max-w-[260px]">
                  {targetTitle}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Select a reason
            </label>
            <div className="space-y-1.5">
              {REPORT_REASONS.map((item) => (
                <label
                  key={item.value}
                  className={cn(
                    'flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition',
                    reason === item.value
                      ? 'border-rose-300 bg-rose-50/50 text-slate-900'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  )}
                >
                  <input
                    type="radio"
                    name="report-reason"
                    value={item.value}
                    checked={reason === item.value}
                    onChange={(e) => setReason(e.target.value)}
                    className="mt-0.5 accent-rose-600"
                  />
                  <div>
                    <div className="font-semibold">{item.label}</div>
                    <div className="text-[11px] text-slate-500">{item.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Additional context <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Provide extra details for reviewers..."
              maxLength={400}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-rose-400 focus:ring-2 focus:ring-rose-500/15 resize-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
              <ShieldAlert className="w-3.5 h-3.5" />
              Saved to moderation queue
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 transition cursor-pointer"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Submit Report</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
