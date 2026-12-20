import { useState, type FormEvent } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  MessageCircle,
  Send,
  Share2,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  ADMIN_EMAIL,
  APP_WEBSITE_URL,
  BANNER_PATH,
  FACEBOOK_URL,
  WHATSAPP_SHARE_URL,
} from '../lib/constants';
import { buildContactMailto, LIMITS } from '../lib/validation';

export function AboutContactPage() {
  const { t, lang, user, profile } = useApp();
  const [bannerFailed, setBannerFailed] = useState(false);

  const [name, setName] = useState(
    profile ? `${profile.firstName} ${profile.lastName}`.trim() : user?.displayName || ''
  );
  const [contact, setContact] = useState(profile?.email || profile?.phone || user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sentMailto, setSentMailto] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSentMailto(null);

    const trimmedName = name.trim();
    const trimmedContact = contact.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < LIMITS.nameMin || trimmedName.length > LIMITS.nameMax) {
      setError(t.errNameLength);
      return;
    }
    if (trimmedContact.length < LIMITS.contactMin || trimmedContact.length > LIMITS.contactMax) {
      setError(t.errRequired);
      return;
    }
    if (trimmedSubject.length < LIMITS.subjectMin || trimmedSubject.length > LIMITS.subjectMax) {
      setError(t.errRequired);
      return;
    }
    if (trimmedMessage.length < LIMITS.messageMin || trimmedMessage.length > LIMITS.messageMax) {
      setError(t.errMessage);
      return;
    }

    const mailtoUrl = buildContactMailto({
      name: trimmedName,
      contact: trimmedContact,
      subject: trimmedSubject,
      message: trimmedMessage,
    });

    setBusy(true);
    try {
      if (user) {
        try {
          await addDoc(collection(db, 'contactMessages'), {
            ownerId: user.uid,
            name: trimmedName,
            contact: trimmedContact,
            subject: trimmedSubject,
            message: trimmedMessage,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          try {
            handleFirestoreError(err, OperationType.CREATE, 'contactMessages');
          } catch {
            // Fall through to direct mailto option
          }
        }
      }

      setSentMailto(mailtoUrl);
      setSubject('');
      setMessage('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`max-w-4xl mx-auto px-4 pt-6 pb-12 space-y-6 animate-fade-up ${lang === 'bn' ? 'lang-bn' : ''}`}>
      {/* About Foundation */}
      <section className="rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-sm">
        <div className="relative h-48 sm:h-56 bg-gradient-to-r from-[#0D47A1] to-[#C8102E]">
          {!bannerFailed && (
            <img
              src={BANNER_PATH}
              alt="Manobotar Need Foundation volunteers"
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed(true)}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 text-white">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{t.aboutTitle}</h1>
            <p className="text-sm text-white/90 mt-1">{t.aboutSubtitle}</p>
            <p className="text-xs text-emerald-100/95 mt-1 font-medium">{t.brandLocation}</p>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-4">
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{t.aboutBody1}</p>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{t.aboutBody2}</p>

          <div className="pt-3 border-t border-slate-100">
            <h2 className="text-base font-extrabold text-slate-900 mb-3">{t.aboutValuesTitle}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <h3 className="text-sm font-bold text-[#0D47A1]">01. {t.aboutVal1Title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                  {t.aboutVal1Desc}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#C8102E]">02. {t.aboutVal2Title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                  {t.aboutVal2Desc}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-emerald-700">03. {t.aboutVal3Title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                  {t.aboutVal3Desc}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Connect Links & Official Website */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0D47A1] to-[#08306B] text-white p-5 sm:p-7 space-y-4 shadow-md">
        <h2 className="text-lg font-extrabold">{t.contactConnectTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            href={APP_WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[50px] px-4 rounded-xl bg-white text-[#08306B] hover:bg-blue-50 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>{t.contactWebsiteBtn}</span>
          </a>
          <a
            href={`mailto:${ADMIN_EMAIL}`}
            className="min-h-[50px] px-4 rounded-xl bg-[#C8102E] hover:bg-[#9B0A22] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Mail className="w-4 h-4 shrink-0" />
            <span className="truncate">{ADMIN_EMAIL}</span>
          </a>
          <a
            href={FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span>{t.homeFacebookBtn}</span>
          </a>
          <a
            href={WHATSAPP_SHARE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] px-4 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-300/30 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>{t.homeWhatsAppBtn}</span>
          </a>
        </div>
      </section>

      {/* Contact Form */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">{t.contactTitle}</h2>
          <p className="text-sm text-slate-600 mt-1">{t.contactSubtitle}</p>
        </div>

        {sentMailto && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-3">
            <div className="flex items-start gap-2.5 text-emerald-900">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-sm">{t.contactSuccessTitle}</h3>
                <p className="text-xs text-emerald-800 mt-0.5">{t.contactSuccessBody}</p>
              </div>
            </div>
            <a
              href={sentMailto}
              className="inline-flex min-h-[44px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm items-center justify-center gap-2 transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>{t.contactEmailDirectBtn}</span>
            </a>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 text-red-800 px-4 py-3 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-name" className="block text-sm font-semibold text-slate-700 mb-1">
                {t.contactNameLabel} *
              </label>
              <input
                id="contact-name"
                type="text"
                required
                minLength={LIMITS.nameMin}
                maxLength={LIMITS.nameMax}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.contactNamePlaceholder}
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0D47A1] focus:outline-none focus:ring-2 focus:ring-[#0D47A1]/20 text-sm"
              />
            </div>

            <div>
              <label htmlFor="contact-info" className="block text-sm font-semibold text-slate-700 mb-1">
                {t.contactInfoLabel} *
              </label>
              <input
                id="contact-info"
                type="text"
                required
                minLength={LIMITS.contactMin}
                maxLength={LIMITS.contactMax}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder={t.contactInfoPlaceholder}
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0D47A1] focus:outline-none focus:ring-2 focus:ring-[#0D47A1]/20 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-subject" className="block text-sm font-semibold text-slate-700 mb-1">
              {t.contactSubjectLabel} *
            </label>
            <input
              id="contact-subject"
              type="text"
              required
              minLength={LIMITS.subjectMin}
              maxLength={LIMITS.subjectMax}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={t.contactSubjectPlaceholder}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0D47A1] focus:outline-none focus:ring-2 focus:ring-[#0D47A1]/20 text-sm"
            />
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-sm font-semibold text-slate-700 mb-1">
              {t.contactMessageLabel} *
            </label>
            <textarea
              id="contact-message"
              required
              rows={4}
              minLength={LIMITS.messageMin}
              maxLength={LIMITS.messageMax}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.contactMessagePlaceholder}
              className="w-full p-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0D47A1] focus:outline-none focus:ring-2 focus:ring-[#0D47A1]/20 text-sm resize-y"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full sm:w-auto min-h-[50px] px-7 rounded-xl bg-[#C8102E] hover:bg-[#9B0A22] active:scale-[0.985] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-all disabled:opacity-70 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{t.contactSubmitBtn}</span>
          </button>
        </form>
      </section>
    </div>
  );
}
