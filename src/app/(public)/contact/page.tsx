import type { Metadata } from 'next';
import { Mail, MapPin, Phone, MessageSquare } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Contact Us | Timhirt Academy',
  description: 'Get in touch with the Timhirt Academy admissions and academic support team.',
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[var(--sand)] py-16 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-10">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg)] border border-[var(--sand-2)] text-xs font-semibold text-[var(--brand)]">
            <MessageSquare className="w-3.5 h-3.5" />
            Support & Inquiries
          </div>
          <h1 className="font-heading text-3xl font-semibold text-[var(--brand)]">
            Contact Support & Faculty
          </h1>
          <p className="text-xs text-[var(--mut)] max-w-md mx-auto">
            Have questions about coursework, enrollment, or corporate training partnerships? We are here to assist.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-6 text-center space-y-2 shadow-subtle">
            <div className="w-10 h-10 rounded-full bg-[var(--brand-50)] text-[var(--brand)] flex items-center justify-center mx-auto">
              <Mail className="w-5 h-5" />
            </div>
            <h3 className="font-heading font-semibold text-sm text-[var(--brand)]">Email Inquiries</h3>
            <p className="text-xs text-[var(--mut)]">General & Support</p>
            <p className="font-mono text-xs text-[var(--ink)] font-semibold pt-1">
              support@academy.com
            </p>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-6 text-center space-y-2 shadow-subtle">
            <div className="w-10 h-10 rounded-full bg-[var(--brand-50)] text-[var(--brand)] flex items-center justify-center mx-auto">
              <Phone className="w-5 h-5" />
            </div>
            <h3 className="font-heading font-semibold text-sm text-[var(--brand)]">Phone & Telegram</h3>
            <p className="text-xs text-[var(--mut)]">Mon-Fri, 9am - 6pm EAT</p>
            <p className="font-mono text-xs text-[var(--ink)] font-semibold pt-1">
              +251 91 100 2233
            </p>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-6 text-center space-y-2 shadow-subtle">
            <div className="w-10 h-10 rounded-full bg-[var(--brand-50)] text-[var(--brand)] flex items-center justify-center mx-auto">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="font-heading font-semibold text-sm text-[var(--brand)]">Campus Office</h3>
            <p className="text-xs text-[var(--mut)]">Addis Ababa, Ethiopia</p>
            <p className="text-xs text-[var(--ink)] font-medium pt-1">
              Bole Sub-City, Innovation Hub
            </p>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-8 shadow-featured space-y-4">
          <h2 className="font-heading text-lg font-semibold text-[var(--brand)]">
            Send an Academic Inquiry
          </h2>
          <form className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)]">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Abebe Tadesse"
                  className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-[4px] px-3 py-2 text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)]">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="abebe@example.com"
                  className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-[4px] px-3 py-2 text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-[var(--ink)]">Subject</label>
              <input
                type="text"
                required
                placeholder="Course syllabus inquiry / payment assistance"
                className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-[4px] px-3 py-2 text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-[var(--ink)]">Message</label>
              <textarea
                rows={4}
                required
                placeholder="How can we assist you today?"
                className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-[4px] px-3 py-2 text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)] resize-none"
              />
            </div>

            <button
              type="submit"
              className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white font-semibold px-5 py-2.5 rounded-[4px] transition-colors"
            >
              Submit Inquiry
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
