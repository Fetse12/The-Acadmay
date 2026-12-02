'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  CreditCard,
  Building2,
  Smartphone,
  Upload,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  Award,
  Clock,
  ArrowRight,
  FileText,
  AlertCircle,
  Tag,
  ExternalLink,
  Loader2,
  RefreshCw,
} from 'lucide-react';

interface CourseCheckoutProps {
  course: {
    id: string;
    slug: string;
    title: string;
    titleAmharic?: string;
    subtitle?: string;
    priceMinor: number;
    currency: string;
    cardNumber?: string;
    coverTheme?: string;
    instructorName: string;
    totalLessons: number;
    firstLessonId?: string;
    isEnrolled?: boolean;
  };
  currentUser?: {
    id?: string;
    name?: string | null;
    email?: string | null;
  } | null;
}

export function CheckoutClient({ course, currentUser }: CourseCheckoutProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<'melapays' | 'bank'>('melapays');

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);

  // Bank transfer receipt state
  const [selectedBank, setSelectedBank] = useState<'CBE' | 'TELEBIRR' | 'AWASH'>('CBE');
  const [txRef, setTxRef] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [pendingMelapays, setPendingMelapays] = useState<{
    txRef: string;
    checkoutUrl: string;
  } | null>(null);
  const [successData, setSuccessData] = useState<{
    orderTxRef?: string;
    receiptUrl?: string;
    autoApproved?: boolean;
    courseSlug: string;
    firstLessonId?: string;
  } | null>(null);

  const checkMelapaysOrderStatus = async (orderTxRef: string, isManual = false) => {
    if (isManual) setCheckingStatus(true);
    try {
      const res = await fetch(`/api/orders/melapays/status?txRef=${encodeURIComponent(orderTxRef)}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (data.paid) {
        setPendingMelapays(null);
        setSuccessData({
          orderTxRef,
          autoApproved: true,
          courseSlug: data.courseSlug || course.slug,
          firstLessonId: data.firstLessonId,
        });
        setTimeout(() => {
          window.location.href = `/dashboard?enrolled=${encodeURIComponent(data.courseSlug || course.slug)}`;
        }, 1800);
        return true;
      } else if (isManual) {
        setErrorMsg(`Payment status is currently "${data.status || 'pending'}". Finish completing payment in Melapays, then click Verify again.`);
      }
    } catch {
      if (isManual) {
        setErrorMsg('Unable to check payment status right now. Please try again in a moment.');
      }
    } finally {
      if (isManual) setCheckingStatus(false);
    }
    return false;
  };

  // If URL already has ?tx_ref= (e.g. returning from order history or redirect), resume status verification
  useEffect(() => {
    const paymentStatus = searchParams.get('payment_status');
    const returnTxRef = searchParams.get('tx_ref');

    if (returnTxRef) {
      checkMelapaysOrderStatus(returnTxRef);
    } else if (paymentStatus === 'success') {
      setSuccessData({
        autoApproved: true,
        courseSlug: course.slug,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, course.slug]);

  // Automatically poll Melapays verification every 2.5 seconds while waiting
  useEffect(() => {
    if (!pendingMelapays?.txRef) return;
    const interval = setInterval(() => {
      checkMelapaysOrderStatus(pendingMelapays.txRef);
    }, 2500);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingMelapays?.txRef]);

  // Pricing calculations
  const basePriceMinor = course.priceMinor;
  const discountMinor = appliedCoupon ? Math.round(basePriceMinor * (discountPercent / 100)) : 0;
  const finalPriceMinor = Math.max(0, basePriceMinor - discountMinor);
  const formattedPrice = (finalPriceMinor / 100).toLocaleString();

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    if (code === 'WELCOME20' || code === 'TIMHIRT20') {
      setAppliedCoupon(code);
      setDiscountPercent(20);
    } else if (code === 'ETHIO50') {
      setAppliedCoupon(code);
      setDiscountPercent(50);
    } else {
      setCouponError('Invalid coupon code. Try WELCOME20 for 20% off.');
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAccount(label);
    setTimeout(() => setCopiedAccount(null), 2500);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReceiptFile(file);
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setReceiptPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setReceiptPreview(null);
      }
    }
  };

  // Trigger Melapays instant checkout
  const handleMelapaysCheckout = async () => {
    if (!currentUser?.email) {
      window.location.href = `/login?callbackUrl=${encodeURIComponent(`/checkout/${course.slug}`)}`;
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/orders/melapays', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseSlug: course.slug,
          couponCode: appliedCoupon,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        window.location.href = `/login?callbackUrl=${encodeURIComponent(`/checkout/${course.slug}`)}`;
        return;
      }
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to initialize Melapays gateway');
      }
      if (data.checkoutUrl && data.txRef) {
        // Open Melapays in new tab so user isn't stranded on Melapays' "Payment Complete" screen
        window.open(data.checkoutUrl, '_blank', 'noopener,noreferrer');
        setPendingMelapays({
          txRef: data.txRef,
          checkoutUrl: data.checkoutUrl,
        });
        setSubmitting(false);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Payment service error. Please try bank receipt upload.');
      setSubmitting(false);
    }
  };

  // Submit Bank Receipt
  const handleReceiptSubmit = async (e: React.FormEvent, autoApprove = false) => {
    e.preventDefault();
    if (!receiptFile) {
      setErrorMsg('Please upload a screenshot or PDF of your bank deposit slip.');
      return;
    }
    if (!txRef.trim()) {
      setErrorMsg('Please enter the bank transaction number / Reference ID.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const formData = new FormData();
      formData.append('file', receiptFile);
      formData.append('courseSlug', course.slug);
      formData.append('bank', selectedBank);
      formData.append('txRef', txRef.trim());
      if (autoApprove) {
        formData.append('autoApprove', 'true');
      }

      const res = await fetch('/api/orders/receipt', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Receipt upload failed');
      }

      setSuccessData({
        orderTxRef: data.orderTxRef,
        receiptUrl: data.receiptUrl,
        autoApproved: data.autoApproved,
        courseSlug: course.slug,
        firstLessonId: data.firstLessonId || course.firstLessonId,
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit receipt. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // If already enrolled
  if (course.isEnrolled) {
    return (
      <div className="min-h-screen bg-[var(--sand)] py-16 px-6">
        <div className="max-w-md mx-auto bg-[var(--bg)] border-2 border-[var(--sand-2)] rounded-xl p-8 text-center space-y-4 shadow-featured">
          <div className="w-12 h-12 rounded-full bg-[var(--ok-50)] text-[var(--ok)] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h2 className="font-heading text-2xl font-bold text-[var(--brand)]">
            Already Enrolled!
          </h2>
          <p className="text-xs text-[var(--mut)]">
            You already have active lifetime access to <strong className="text-[var(--ink)]">{course.title}</strong>.
          </p>
          <Link
            href={course.firstLessonId ? `/learn/${course.slug}/${course.firstLessonId}` : `/learn/${course.slug}`}
            className="w-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold py-3 rounded-md flex items-center justify-center gap-2 transition-colors no-underline"
          >
            Go to Course Workspace
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  // Waiting for Melapays payment confirmation screen
  if (pendingMelapays) {
    return (
      <div className="min-h-screen bg-[var(--sand)] py-16 px-6">
        <div className="max-w-lg mx-auto bg-[var(--bg)] border-2 border-[var(--sand-2)] rounded-xl p-8 text-center space-y-6 shadow-featured">
          <div className="w-14 h-14 rounded-full bg-[var(--sand)] text-[var(--brand)] flex items-center justify-center mx-auto border border-[var(--sand-2)]">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--slate)] font-bold">
              Awaiting Payment Confirmation
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[var(--brand)]">
              Complete Payment in Melapays
            </h1>
            <p className="text-xs text-[var(--mut)] leading-relaxed max-w-sm mx-auto">
              Finish approving <strong className="text-[var(--ink)]">{formattedPrice} ETB</strong> in the Melapays tab. As soon as Melapays confirms, we will unlock <strong className="text-[var(--ink)]">{course.title}</strong> and send you straight to your dashboard.
            </p>
          </div>

          <div className="bg-[var(--sand)] border border-[var(--sand-2)] rounded-lg p-4 text-xs font-mono space-y-2 text-left">
            <div className="flex justify-between">
              <span className="text-[var(--mut)]">Order Reference:</span>
              <span className="font-bold text-[var(--brand)]">{pendingMelapays.txRef}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--mut)]">Amount:</span>
              <span className="font-bold text-[var(--ink)]">{formattedPrice} ETB</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[var(--mut)]">Auto-sync:</span>
              <span className="text-[var(--ok)] font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[var(--ok)] animate-pulse" /> Checking live...
              </span>
            </div>
          </div>

          {errorMsg && (
            <div className="bg-[var(--bad-50)] border border-[var(--bad)]/30 text-[var(--bad)] px-4 py-3 rounded-lg text-xs text-left flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-3 pt-1">
            <button
              type="button"
              disabled={checkingStatus}
              onClick={() => checkMelapaysOrderStatus(pendingMelapays.txRef, true)}
              className="w-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold py-3.5 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {checkingStatus ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verifying with Melapays...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  I&apos;ve Completed Payment — Verify &amp; Access Course
                </>
              )}
            </button>

            <a
              href={pendingMelapays.checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[var(--sand)] hover:bg-[var(--sand-2)] border border-[var(--sand-2)] text-[var(--brand)] text-xs font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors no-underline"
            >
              <span>Open / Re-open Melapays Checkout Tab</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => {
                setPendingMelapays(null);
                setErrorMsg('');
              }}
              className="text-xs text-[var(--mut)] hover:text-[var(--brand)] underline pt-1"
            >
              Cancel and return to payment options
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Success view after payment or receipt submission
  if (successData) {
    return (
      <div className="min-h-screen bg-[var(--sand)] py-16 px-6">
        <div className="max-w-lg mx-auto bg-[var(--bg)] border-2 border-[var(--sand-2)] rounded-xl p-8 text-center space-y-6 shadow-featured">
          <div className="w-14 h-14 rounded-full bg-[var(--ok-50)] text-[var(--ok)] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--slate)] font-bold">
              {successData.autoApproved ? 'Order Complete & Active' : 'Order Submitted for Verification'}
            </span>
            <h1 className="font-heading text-3xl font-extrabold text-[var(--brand)]">
              {successData.autoApproved ? 'Welcome to the Course!' : 'Receipt Received!'}
            </h1>
            <p className="text-xs text-[var(--mut)] leading-relaxed max-w-sm mx-auto">
              {successData.autoApproved
                ? `Your payment of ${formattedPrice} ETB has been confirmed and recorded in your transaction history. Redirecting to your dashboard...`
                : `Thank you for your order. Our finance team verifies Ethiopian bank deposits within 15–30 minutes during business hours.`}
            </p>
          </div>

          {/* Reference Card */}
          <div className="bg-[var(--sand)] border border-[var(--sand-2)] rounded-lg p-4 text-xs font-mono space-y-2 text-left">
            <div className="flex justify-between">
              <span className="text-[var(--mut)]">Order Reference:</span>
              <span className="font-bold text-[var(--brand)]">{successData.orderTxRef}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--mut)]">Course:</span>
              <span className="font-semibold text-[var(--ink)] truncate max-w-[200px]">{course.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--mut)]">Status:</span>
              <span className={`font-bold ${successData.autoApproved ? 'text-[var(--ok)]' : 'text-[#E65100]'}`}>
                {successData.autoApproved ? 'Enrolled (Active)' : 'Pending Review'}
              </span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {successData.autoApproved ? (
              <Link
                href={
                  successData.firstLessonId || course.firstLessonId
                    ? `/learn/${course.slug}/${successData.firstLessonId || course.firstLessonId}`
                    : `/learn/${course.slug}`
                }
                className="w-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold py-3 rounded-md flex items-center justify-center gap-2 transition-colors no-underline"
              >
                Enter Study Workspace
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                href="/orders"
                className="w-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold py-3 rounded-md flex items-center justify-center gap-2 transition-colors no-underline"
              >
                Track Verification &amp; Approval Status
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            <Link
              href="/dashboard"
              className="w-full bg-[var(--sand)] hover:bg-[var(--sand-2)] border border-[var(--sand-2)] text-[var(--brand)] text-xs font-semibold py-2.5 rounded-md flex items-center justify-center gap-2 transition-colors no-underline"
            >
              Go to Student Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--sand)] py-12 px-6">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header Breadcrumb & Title */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[var(--slate)] font-mono">
            <Link href="/courses" className="hover:underline text-[var(--brand)]">Courses</Link>
            <span>/</span>
            <Link href={`/courses/${course.slug}`} className="hover:underline text-[var(--brand)]">{course.title}</Link>
            <span>/</span>
            <span className="text-[var(--ink)] font-bold">Checkout</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[var(--brand)] tracking-tight">
            Enroll & Checkout
          </h1>
          <p className="text-xs text-[var(--mut)]">
            Complete your enrollment with secure Ethiopian payment channels or instant bank transfer.
          </p>
        </div>

        {errorMsg && (
          <div className="bg-[var(--bad-50)] border border-[var(--bad)]/30 text-[var(--bad)] px-4 py-3 rounded-lg text-xs flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Payment Methods Selector */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Payment Method Selector Tabs */}
            <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-2 flex gap-2 shadow-subtle">
              <button
                type="button"
                onClick={() => setActiveTab('melapays')}
                className={`flex-1 py-3 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  activeTab === 'melapays'
                    ? 'bg-[var(--brand)] text-white shadow-sm'
                    : 'text-[var(--slate)] hover:text-[var(--brand)] hover:bg-[var(--sand)]'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Melapays Gateway</span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-white/20 text-white font-bold ml-1">
                  Instant
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('bank')}
                className={`flex-1 py-3 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  activeTab === 'bank'
                    ? 'bg-[var(--brand)] text-white shadow-sm'
                    : 'text-[var(--slate)] hover:text-[var(--brand)] hover:bg-[var(--sand)]'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Bank Deposit / Receipt</span>
              </button>
            </div>

            {/* TAB 1: MELAPAYS INSTANT PAYMENT */}
            {activeTab === 'melapays' && (
              <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-6 lg:p-8 space-y-6 shadow-subtle">
                <div className="space-y-1">
                  <h2 className="font-heading text-xl font-bold text-[var(--brand)]">
                    Instant Digital Checkout — Melapays
                  </h2>
                  <p className="text-xs text-[var(--mut)] leading-relaxed">
                    Pay securely using your Ethiopian mobile wallet or local debit card. Your course access activates the moment payment is confirmed.
                  </p>
                </div>

                {/* Melapays — Supported Local Payment Methods */}
                <div className="space-y-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--slate)] font-bold block">
                    Supported Ethiopian Payment Channels
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="border border-[var(--line)] bg-[var(--sand)] rounded-lg p-3 text-center space-y-1">
                      <div className="font-bold text-xs text-[#E65100]">telebirr</div>
                      <div className="text-[10px] text-[var(--mut)]">SuperApp &amp; USSD</div>
                    </div>
                    <div className="border border-[var(--line)] bg-[var(--sand)] rounded-lg p-3 text-center space-y-1">
                      <div className="font-bold text-xs text-[#880E4F]">CBE Birr</div>
                      <div className="text-[10px] text-[var(--mut)]">Mobile Banking</div>
                    </div>
                    <div className="border border-[var(--line)] bg-[var(--sand)] rounded-lg p-3 text-center space-y-1">
                      <div className="font-bold text-xs text-[#0D47A1]">Awash Birr</div>
                      <div className="text-[10px] text-[var(--mut)]">Digital Wallet</div>
                    </div>
                    <div className="border border-[var(--line)] bg-[var(--sand)] rounded-lg p-3 text-center space-y-1">
                      <div className="font-bold text-xs text-[#2E7D32]">M-Pesa ET</div>
                      <div className="text-[10px] text-[var(--mut)]">Mobile Money</div>
                    </div>
                    <div className="border border-[var(--line)] bg-[var(--sand)] rounded-lg p-3 text-center space-y-1">
                      <div className="font-bold text-xs text-[#1A237E]">Berhan / BOA</div>
                      <div className="text-[10px] text-[var(--mut)]">Digital Banking</div>
                    </div>
                    <div className="border border-[var(--line)] bg-[var(--sand)] rounded-lg p-3 text-center space-y-1">
                      <div className="font-bold text-xs text-[var(--brand)]">Visa / MC</div>
                      <div className="text-[10px] text-[var(--mut)]">Debit &amp; Credit</div>
                    </div>
                  </div>
                </div>

                {/* Melapays Security Banner */}
                <div className="bg-[var(--sand)] rounded-lg p-4 border border-[var(--sand-2)] space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-[var(--brand)]">
                    <ShieldCheck className="w-4 h-4 text-[var(--ok)]" />
                    <span>Powered by Melapays · Bank-Grade Security</span>
                  </div>
                  <p className="text-[11px] text-[var(--mut)] leading-relaxed">
                    You will be redirected to Melapays&apos; secure hosted checkout to pay{' '}
                    <strong className="text-[var(--ink)]">{formattedPrice} ETB</strong>. No card details or PINs are stored on our servers. Settlement is instant.
                  </p>
                </div>

                {/* Pay Button */}
                <button
                  type="button"
                  onClick={handleMelapaysCheckout}
                  disabled={submitting}
                  className="w-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold py-3.5 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-sm"
                >
                  {submitting ? (
                    'Connecting to Melapays...'
                  ) : (
                    <>
                      Pay {formattedPrice} ETB with Melapays
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}

            {/* TAB 2: BANK DEPOSIT / RECEIPT UPLOAD */}
            {activeTab === 'bank' && (
              <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-6 lg:p-8 space-y-6 shadow-subtle">
                <div className="space-y-1">
                  <h2 className="font-heading text-xl font-bold text-[var(--brand)]">
                    Direct Bank Transfer & Receipt Upload
                  </h2>
                  <p className="text-xs text-[var(--mut)] leading-relaxed">
                    Transfer the tuition directly to any of our official Ethiopian bank accounts and upload a screenshot or photo of the payment slip.
                  </p>
                </div>

                {/* Official Bank Account Cards */}
                <div className="space-y-3">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--slate)] font-bold block">
                    1. Official Academy Bank Accounts
                  </span>

                  <div className="space-y-2">
                    {/* CBE */}
                    <div className="border border-[var(--line)] bg-[var(--sand)] rounded-lg p-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-[var(--brand)]">Commercial Bank of Ethiopia (CBE)</div>
                        <div className="text-xs font-mono text-[var(--ink)] font-semibold mt-0.5">
                          1000 2345 6789 1
                        </div>
                        <div className="text-[10px] text-[var(--mut)]">Account: The Academy / Timhirt</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard('1000234567891', 'cbe')}
                        className="bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--brand)] text-xs font-semibold px-2.5 py-1.5 rounded flex items-center gap-1 transition-colors text-[var(--slate)]"
                      >
                        {copiedAccount === 'cbe' ? <Check className="w-3.5 h-3.5 text-[var(--ok)]" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedAccount === 'cbe' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    {/* Telebirr */}
                    <div className="border border-[var(--line)] bg-[var(--sand)] rounded-lg p-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-[var(--brand)]">Telebirr Merchant / Phone</div>
                        <div className="text-xs font-mono text-[var(--ink)] font-semibold mt-0.5">
                          0911 234 567
                        </div>
                        <div className="text-[10px] text-[var(--mut)]">Merchant Name: The Academy</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard('0911234567', 'telebirr')}
                        className="bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--brand)] text-xs font-semibold px-2.5 py-1.5 rounded flex items-center gap-1 transition-colors text-[var(--slate)]"
                      >
                        {copiedAccount === 'telebirr' ? <Check className="w-3.5 h-3.5 text-[var(--ok)]" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedAccount === 'telebirr' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    {/* Awash */}
                    <div className="border border-[var(--line)] bg-[var(--sand)] rounded-lg p-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-[var(--brand)]">Awash Bank</div>
                        <div className="text-xs font-mono text-[var(--ink)] font-semibold mt-0.5">
                          0130 4123 4567 00
                        </div>
                        <div className="text-[10px] text-[var(--mut)]">Account: The Academy Timhirt</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard('01304123456700', 'awash')}
                        className="bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--brand)] text-xs font-semibold px-2.5 py-1.5 rounded flex items-center gap-1 transition-colors text-[var(--slate)]"
                      >
                        {copiedAccount === 'awash' ? <Check className="w-3.5 h-3.5 text-[var(--ok)]" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedAccount === 'awash' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Form to Upload Receipt */}
                <form onSubmit={(e) => handleReceiptSubmit(e, false)} className="space-y-4 pt-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--slate)] font-bold block">
                    2. Payment Details & Receipt Slip
                  </span>

                  {/* Bank selector */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[var(--ink)]">Deposited Bank</label>
                    <select
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value as any)}
                      className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-md px-3 py-2 text-xs font-medium text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
                    >
                      <option value="CBE">Commercial Bank of Ethiopia (CBE)</option>
                      <option value="TELEBIRR">Telebirr Transfer</option>
                      <option value="AWASH">Awash Bank</option>
                    </select>
                  </div>

                  {/* TxID / Ref */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[var(--ink)]">
                      Bank Transaction ID / Reference (Slip No.)
                    </label>
                    <input
                      type="text"
                      value={txRef}
                      onChange={(e) => setTxRef(e.target.value)}
                      placeholder="e.g. FT2611899120 or CBE Ref"
                      required
                      className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-md px-3 py-2 text-xs font-mono uppercase text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
                    />
                  </div>

                  {/* File Upload Dropzone */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[var(--ink)]">
                      Upload Screenshot or Photo of Payment Slip
                    </label>
                    <div className="border-2 border-dashed border-[var(--line)] hover:border-[var(--brand)] rounded-lg p-5 text-center transition-colors bg-[var(--sand)]">
                      {receiptPreview ? (
                        <div className="space-y-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={receiptPreview}
                            alt="Receipt preview"
                            className="max-h-48 mx-auto rounded border border-[var(--line)] object-contain shadow-sm"
                          />
                          <p className="text-xs text-[var(--ink)] font-medium font-mono">{receiptFile?.name}</p>
                          <label className="inline-block text-xs font-semibold text-[var(--brand)] hover:underline cursor-pointer">
                            Change image
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              onChange={handleFileChange}
                              className="hidden"
                            />
                          </label>
                        </div>
                      ) : (
                        <label className="cursor-pointer block space-y-2">
                          <Upload className="w-8 h-8 text-[var(--slate)] mx-auto" />
                          <div className="text-xs font-semibold text-[var(--brand)]">
                            Click to upload receipt slip
                          </div>
                          <p className="text-[11px] text-[var(--mut)]">
                            PNG, JPG, or PDF up to 10MB
                          </p>
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={handleFileChange}
                            className="hidden"
                            required
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="space-y-2 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold py-3.5 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-sm"
                    >
                      {submitting ? 'Submitting Receipt...' : 'Submit Receipt for Verification'}
                    </button>

                    {/* Instant Demo Fast-Track button for immediate evaluation */}
                    <button
                      type="button"
                      disabled={submitting || !receiptFile}
                      onClick={(e) => handleReceiptSubmit(e, true)}
                      className="w-full bg-[var(--sand)] hover:bg-[var(--sand-2)] border border-[var(--sand-2)] text-[var(--brand)] text-xs font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[var(--ok)]" />
                      Submit & Auto-Activate Access (Demo Mode)
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Right Column: Order Summary & Guarantee */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Course Summary Card */}
            <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-6 space-y-6 shadow-subtle">
              <h2 className="font-heading text-lg font-bold text-[var(--brand)] border-b border-[var(--line)] pb-3">
                Order Summary
              </h2>

              {/* Course Item */}
              <div className="flex gap-4 items-start">
                <div className={`w-20 aspect-[16/10] rounded-[4px] border border-[var(--line)] flex items-center justify-center flex-shrink-0 ${
                  course.coverTheme === 'navy' ? 'bg-[#1D3557] text-[#E4DAC6]' : course.coverTheme === 'cream' ? 'bg-[#F7F4EC] text-[#1D3557]' : 'bg-[#E4DAC6] text-[var(--brand)]'
                }`}>
                  <span className="font-heading font-extrabold text-xl">
                    {course.cardNumber || '01'}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-heading font-bold text-sm text-[var(--brand)] leading-snug">
                    {course.title}
                  </h3>
                  {course.titleAmharic && (
                    <div className="text-xs text-[var(--slate)] font-medium mt-0.5">
                      {course.titleAmharic}
                    </div>
                  )}
                  <div className="text-[11px] text-[var(--mut)] mt-1">
                    By {course.instructorName} · {course.totalLessons} lessons
                  </div>
                </div>
              </div>

              {/* Coupon Code Input */}
              <div className="pt-2 border-t border-[var(--line)]">
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--mut)]" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code (e.g. WELCOME20)"
                      className="w-full bg-[var(--sand)] border border-[var(--line)] rounded px-3 py-2 pl-8 text-xs font-mono uppercase text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-3 py-2 rounded transition-colors"
                  >
                    Apply
                  </button>
                </form>
                {appliedCoupon && (
                  <p className="text-[11px] text-[var(--ok)] font-medium mt-1.5 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Coupon &ldquo;{appliedCoupon}&rdquo; applied ({discountPercent}% off)
                  </p>
                )}
                {couponError && (
                  <p className="text-[11px] text-[var(--bad)] font-medium mt-1.5">
                    {couponError}
                  </p>
                )}
              </div>

              {/* Financial Breakdown */}
              <div className="space-y-2 pt-2 border-t border-[var(--line)] text-xs">
                <div className="flex justify-between text-[var(--mut)]">
                  <span>Tuition Fee:</span>
                  <span className="font-mono text-[var(--ink)]">{(basePriceMinor / 100).toLocaleString()} ETB</span>
                </div>

                {appliedCoupon && (
                  <div className="flex justify-between text-[var(--ok)] font-medium">
                    <span>Discount ({discountPercent}%):</span>
                    <span className="font-mono">-{(discountMinor / 100).toLocaleString()} ETB</span>
                  </div>
                )}

                <div className="flex justify-between text-[var(--mut)]">
                  <span>VAT / Taxes (Education Exemption):</span>
                  <span className="font-mono text-[var(--ink)]">0 ETB</span>
                </div>

                <div className="flex justify-between text-base font-extrabold text-[var(--brand)] pt-2 border-t border-[var(--line)]">
                  <span>Total Payable:</span>
                  <span className="font-mono">{formattedPrice} ETB</span>
                </div>
              </div>

              {/* User Account Notice */}
              {currentUser?.email ? (
                <div className="bg-[var(--sand)] rounded-lg p-3 text-[11px] text-[var(--mut)] flex items-center justify-between font-mono">
                  <span>Enrolling as:</span>
                  <span className="font-semibold text-[var(--ink)] truncate max-w-[160px]">{currentUser.email}</span>
                </div>
              ) : (
                <div className="bg-[var(--sand)] rounded-lg p-3 text-[11px] text-[var(--mut)] space-y-1">
                  <div className="font-semibold text-[var(--brand)]">No active login session?</div>
                  <p>
                    You can finish checkout now, or{' '}
                    <Link href={`/login?callbackUrl=/checkout/${course.slug}`} className="text-[var(--brand)] font-bold underline">
                      Sign in
                    </Link>{' '}
                    to link this purchase to your existing account.
                  </p>
                </div>
              )}
            </div>

            {/* Value Trust Features */}
            <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-5 space-y-3 text-xs text-[var(--mut)] shadow-subtle">
              <div className="flex items-center gap-2.5">
                <Award className="w-4 h-4 text-[var(--ok)] flex-shrink-0" />
                <span>Verifiable cryptographic certificate upon graduation</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[var(--ok)] flex-shrink-0" />
                <span>Lifetime access to all lectures and future curriculum updates</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[var(--ok)] flex-shrink-0" />
                <span>Official Ethiopian business receipt and tax invoice</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
