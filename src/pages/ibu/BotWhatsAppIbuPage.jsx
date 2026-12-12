import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Lock,
  Phone,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { IbuLayout } from '../../layouts/IbuLayout';
import {
  buildWaMeUrl,
  normalizeWaNumber,
  useLestari,
} from '../../context/LestariContext';

export function BotWhatsAppIbuPage() {
  const {
    currentUser,
    toddlers,
    waConfig,
    waMessages,
    verifyMotherWhatsApp,
    sendMotherChatMessage,
  } = useLestari();

  // Cari nomor WA bawaan akun Ibu yang sedang login (sebagai tombol isi cepat opsional)
  const accountChild = useMemo(
    () => toddlers.find((t) => t.id === (currentUser?.childId || 'LST-0001')),
    [toddlers, currentUser]
  );
  const suggestedPhone = currentUser?.phoneWa || accountChild?.motherWa || '';

  // Wajib memasukkan nomor WA terlebih dahulu sebelum menggunakan chatbot
  const [phoneInput, setPhoneInput] = useState('');
  const [verifiedWa, setVerifiedWa] = useState(null);
  const [phoneError, setPhoneError] = useState('');

  // Kanal tampilan: 'private' (WA Pribadi - Detail Anak) | 'group' (Grup WA - Info Publik)
  const [activeChannel, setActiveChannel] = useState('private');
  const [inputText, setInputText] = useState('');
  const [routeNotice, setRouteNotice] = useState('');

  const handleVerifyPhone = (e) => {
    if (e) e.preventDefault();
    const res = verifyMotherWhatsApp(phoneInput);
    if (!res.validFormat) {
      setPhoneError(res.error);
      return;
    }
    setPhoneError('');
    setVerifiedWa(res);
    setRouteNotice(
      res.isRegistered
        ? `Nomor WA ${res.formatted} terverifikasi! Detail ${res.matchedChild.name} hanya dikirim ke WA Pribadi, sedangkan info publik otomatis masuk ke Grup WA Posyandu.`
        : `Nomor WA ${res.formatted} aktif untuk Info Publik (Grup WA). Nomor ini belum terdaftar pada data balita sehingga detail anak pribadi tetap terlindungi.`
    );
  };

  const handleQuickFillPhone = (numberToUse) => {
    setPhoneInput(numberToUse);
    setPhoneError('');
    const res = verifyMotherWhatsApp(numberToUse);
    if (res.validFormat) {
      setVerifiedWa(res);
      setRouteNotice(
        res.isRegistered
          ? `Nomor WA ${res.formatted} terverifikasi untuk ${res.matchedChild.name}.`
          : `Nomor WA ${res.formatted} aktif untuk akses Info Publik.`
      );
    }
  };

  const triggerChatSend = (messageText) => {
    if (!verifiedWa) {
      setPhoneError('Silakan masukkan dan verifikasi Nomor WhatsApp Anda terlebih dahulu di atas.');
      return;
    }
    const result = sendMotherChatMessage({
      text: messageText,
      phoneWa: verifiedWa.normalized,
    });
    if (!result?.ok) {
      setPhoneError(result?.error || 'Gagal mengirim pesan.');
      return;
    }

    setPhoneError('');
    if (result.routedTo === 'group') {
      setActiveChannel('group');
      setRouteNotice(`Otomatis masuk ke Grup WA: ${result.message}`);
    } else {
      setActiveChannel('private');
      setRouteNotice(`Kirim ke WA Pribadi: ${result.message}`);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    triggerChatSend(inputText);
    setInputText('');
  };

  // Saring pesan Grup WA Publik vs WA Pribadi sesuai nomor WA yang dimasukkan
  const groupMessages = useMemo(
    () => waMessages.filter((m) => m.channel === 'group'),
    [waMessages]
  );

  const privateMessages = useMemo(() => {
    if (!verifiedWa) return [];
    const targetNorm = verifiedWa.normalized;
    return waMessages.filter((m) => {
      if (m.channel !== 'private') return false;
      // Tampilkan pesan yang ditujukan/berasal dari nomor WA terverifikasi ini atau anak yang cocok
      const msgPhoneNorm = normalizeWaNumber(m.phone);
      if (msgPhoneNorm && msgPhoneNorm === targetNorm) return true;
      if (verifiedWa.matchedChild && m.childId === verifiedWa.matchedChild.id) return true;
      return false;
    });
  }, [waMessages, verifiedWa]);

  const visibleMessages = activeChannel === 'group' ? groupMessages : privateMessages;

  const formatMessageForWaMe = (msg) => {
    const parts = [];
    if (msg.intro) parts.push(msg.intro);
    if (Array.isArray(msg.details)) parts.push(msg.details.join('\n'));
    if (msg.text) parts.push(msg.text);
    if (msg.outro) parts.push(msg.outro);
    return parts.join('\n\n');
  };

  return (
    <IbuLayout
      title="Bot WhatsApp LESTARI"
      subtitle="Info Publik → Otomatis Grup WA · Detail Anak → WA Pribadi"
      showBack
      headerVariant="primary"
    >
      {/* 1. Kartu Input & Verifikasi Nomor WhatsApp (Wajib) */}
      <section className="bg-surface border border-border rounded-card p-lg shadow-sm flex flex-col gap-md">
        <div className="flex items-start justify-between gap-sm">
          <div className="flex items-center gap-sm">
            <div className="w-9 h-9 rounded bg-primary-light text-on-primary-light flex items-center justify-center shrink-0">
              <Phone className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-title text-title-md text-text-primary">
                Nomor WhatsApp Anda {verifiedWa ? '(Aktif)' : '(Wajib Diisi)'}
              </h2>
              <p className="text-caption text-text-secondary">
                Masukkan nomor WA agar detail anak hanya masuk ke WA pribadi Anda.
              </p>
            </div>
          </div>

          {verifiedWa && (
            <button
              type="button"
              onClick={() => {
                setVerifiedWa(null);
                setRouteNotice('');
              }}
              className="text-caption font-semibold text-primary-dark hover:underline shrink-0"
            >
              Ganti Nomor
            </button>
          )}
        </div>

        {!verifiedWa ? (
          <form onSubmit={handleVerifyPhone} className="flex flex-col gap-sm">
            <div className="flex flex-col sm:flex-row gap-sm">
              <input
                type="tel"
                required
                value={phoneInput}
                onChange={(e) => {
                  setPhoneInput(e.target.value);
                  setPhoneError('');
                }}
                placeholder="Contoh: 0813-2901-4410 atau +62 813-2901-4410"
                aria-label="Masukkan Nomor WhatsApp Anda"
                className="flex-1 h-[44px] px-md rounded bg-background border border-border text-body-md text-text-primary focus:border-primary focus:ring-2 focus:ring-primary-light focus:outline-none"
              />
              <button
                type="submit"
                className="h-[44px] px-lg rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90 shrink-0"
              >
                Verifikasi No. WA
              </button>
            </div>

            {suggestedPhone && (
              <div className="flex flex-wrap items-center gap-xs">
                <span className="text-caption text-text-secondary">Isi cepat WA akun Anda:</span>
                <button
                  type="button"
                  onClick={() => handleQuickFillPhone(suggestedPhone)}
                  className="px-sm py-xs rounded-full bg-soft-mint border border-border text-caption font-semibold text-primary-dark hover:bg-primary-light"
                >
                  {suggestedPhone}
                </button>
              </div>
            )}

            {phoneError && (
              <div className="bg-danger-container border border-danger rounded p-sm flex items-center gap-xs text-caption text-on-danger-container">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{phoneError}</span>
              </div>
            )}
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-sm pt-xs border-t border-border">
            <div className="flex items-center gap-xs">
              {verifiedWa.isRegistered ? (
                <ShieldCheck className="w-4 h-4 text-on-success-container shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-on-warning-container shrink-0" aria-hidden="true" />
              )}
              <span className="font-label text-label-sm text-text-primary tabular-nums">
                {verifiedWa.formatted}
              </span>
            </div>
            <span
              className={`px-sm py-xs rounded-full text-caption font-semibold ${
                verifiedWa.isRegistered
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              {verifiedWa.isRegistered
                ? `Terverifikasi · Detail ${verifiedWa.matchedChild.name}`
                : 'Belum Terdaftar · Akses Info Publik Saja'}
            </span>
          </div>
        )}
      </section>

      {/* Banner Status Routing Otomatis */}
      {routeNotice && (
        <div className="bg-info-container border border-info rounded-card p-md flex items-start gap-sm text-on-info-container text-caption">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{routeNotice}</span>
        </div>
      )}

      {/* 2. Switch Kanal: WA Pribadi (Detail Anak) vs Grup WA Publik (Info Umum) */}
      <section className="grid grid-cols-2 p-xs rounded-card bg-surface border border-border gap-xs shadow-sm">
        <button
          type="button"
          onClick={() => setActiveChannel('private')}
          className={`py-sm px-sm rounded font-label text-caption sm:text-label-sm flex items-center justify-center gap-xs transition-colors ${
            activeChannel === 'private'
              ? 'bg-primary-dark text-on-primary-dark'
              : 'text-text-secondary hover:bg-soft-mint'
          }`}
        >
          <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>WA Pribadi</span>
          <span className="px-1.5 py-0.5 rounded-full bg-black/15 text-[11px] tabular-nums">
            {privateMessages.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveChannel('group')}
          className={`py-sm px-sm rounded font-label text-caption sm:text-label-sm flex items-center justify-center gap-xs transition-colors ${
            activeChannel === 'group'
              ? 'bg-primary-dark text-on-primary-dark'
              : 'text-text-secondary hover:bg-soft-mint'
          }`}
        >
          <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Grup WA Publik</span>
          <span className="px-1.5 py-0.5 rounded-full bg-black/15 text-[11px] tabular-nums">
            {groupMessages.length}
          </span>
        </button>
      </section>

      {/* Info Header Kanal Aktif */}
      <div className="bg-soft-mint border border-border rounded-card px-md py-sm flex flex-wrap items-center justify-between gap-sm">
        <div className="text-caption text-text-secondary">
          {activeChannel === 'group' ? (
            <>
              <strong className="text-text-primary">{waConfig.groupName}</strong> · Semua info jadwal,
              edukasi MPASI &amp; pengumuman Posyandu otomatis masuk ke sini.
            </>
          ) : (
            <>
              <strong className="text-text-primary">Chat Pribadi Terverifikasi</strong> · Detail
              pertumbuhan (BB, TB, LK, LP &amp; Vaksin) hanya dikirim ke WA pribadi Anda.
            </>
          )}
        </div>
        {activeChannel === 'group' && waConfig.groupInviteUrl && (
          <a
            href={waConfig.groupInviteUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-xs text-caption font-semibold text-primary-dark hover:underline"
          >
            <span>Buka Grup WA</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* 3. Daftar Pesan Sesuai Kanal */}
      <div className="flex flex-col gap-md">
        {visibleMessages.length === 0 ? (
          <div className="bg-surface border border-border rounded-card p-xl text-center flex flex-col items-center gap-xs">
            <Lock className="w-7 h-7 text-text-secondary" aria-hidden="true" />
            <p className="font-label text-label-lg text-text-primary">
              {activeChannel === 'private' && !verifiedWa
                ? 'Masukkan Nomor WhatsApp untuk Melihat WA Pribadi'
                : 'Belum ada pesan pada kanal ini'}
            </p>
            <p className="text-caption text-text-secondary">
              {activeChannel === 'private' && !verifiedWa
                ? 'Verifikasi nomor WA Anda di bagian atas untuk menerima detail pemeriksaan anak secara pribadi.'
                : 'Gunakan tombol cepat atau ketik pertanyaan di bawah.'}
            </p>
          </div>
        ) : (
          visibleMessages.map((msg) => {
            const isUser = msg.sender === 'user';
            if (isUser) {
              return (
                <article
                  key={msg.id}
                  className="self-end bg-primary-light border border-border rounded-card p-lg shadow-sm flex flex-col gap-xs max-w-[88%]"
                >
                  <span className="text-caption font-semibold text-on-primary-light">
                    {msg.senderName || 'Ibu'} ({msg.phone}) · {msg.time}
                  </span>
                  <p className="text-body-md text-on-primary-light">{msg.text}</p>
                </article>
              );
            }

            const waMeLink =
              msg.channel === 'private' && verifiedWa?.normalized
                ? buildWaMeUrl(verifiedWa.normalized, formatMessageForWaMe(msg))
                : '';

            return (
              <article
                key={msg.id}
                className="bg-surface border border-border rounded-card p-lg shadow-sm flex flex-col gap-xs max-w-[94%]"
              >
                <div className="flex flex-wrap items-center justify-between gap-xs">
                  <span className="text-caption font-semibold text-primary-dark">
                    {msg.channel === 'group' ? 'Grup WA Posyandu · Bot LESTARI' : 'WA Pribadi · Bot LESTARI'} ·{' '}
                    {msg.time}
                  </span>
                  <span
                    className={`px-sm py-0.5 rounded-full text-[11px] font-semibold ${
                      msg.channel === 'group'
                        ? 'bg-info-container text-on-info-container'
                        : 'bg-success-container text-on-success-container'
                    }`}
                  >
                    {msg.channel === 'group' ? 'Info Publik · Grup WA' : 'Privasi · WA Pribadi'}
                  </span>
                </div>

                {msg.intro && <p className="text-body-md text-text-primary">{msg.intro}</p>}
                {msg.details && (
                  <p className="text-body-md text-text-primary font-medium bg-soft-mint border border-border rounded p-md">
                    {msg.details.map((line, i) => (
                      <React.Fragment key={i}>
                        {line}
                        {i < msg.details.length - 1 && <br />}
                      </React.Fragment>
                    ))}
                  </p>
                )}
                {msg.outro && <p className="text-body-md text-text-secondary">{msg.outro}</p>}
                {msg.text && <p className="text-body-md text-text-primary">{msg.text}</p>}

                {waMeLink && msg.details && (
                  <a
                    href={waMeLink}
                    target="_blank"
                    rel="noreferrer"
                    className="self-start mt-xs inline-flex items-center gap-xs text-caption font-semibold text-primary-dark hover:underline"
                  >
                    <span>Kirim / Buka Pesan Ini di Aplikasi WhatsApp</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </article>
            );
          })
        )}
      </div>

      {/* 4. Quick Reply Buttons dengan Label Tujuan Rute */}
      <section className="grid grid-cols-2 gap-sm pt-sm">
        <button
          type="button"
          onClick={() => triggerChatSend('Cek detail hasil pemeriksaan anak saya')}
          className="min-h-[52px] px-md py-sm rounded bg-surface border border-border text-left flex flex-col justify-center hover:bg-soft-mint"
        >
          <span className="font-label text-label-sm text-primary-dark">Cek Detail Anak</span>
          <span className="text-[11px] text-text-secondary">Masuk ke WA Pribadi</span>
        </button>

        <button
          type="button"
          onClick={() => triggerChatSend('Jadwal posyandu berikutnya kapan?')}
          className="min-h-[52px] px-md py-sm rounded bg-surface border border-border text-left flex flex-col justify-center hover:bg-soft-mint"
        >
          <span className="font-label text-label-sm text-primary-dark">Cek Jadwal Posyandu</span>
          <span className="text-[11px] text-text-secondary">Otomatis ke Grup WA</span>
        </button>

        <button
          type="button"
          onClick={() => triggerChatSend('Info edukasi MPASI hemat Posyandu')}
          className="min-h-[52px] px-md py-sm rounded bg-surface border border-border text-left flex flex-col justify-center hover:bg-soft-mint"
        >
          <span className="font-label text-label-sm text-primary-dark">Info Edukasi MPASI</span>
          <span className="text-[11px] text-text-secondary">Otomatis ke Grup WA</span>
        </button>

        <button
          type="button"
          onClick={() => triggerChatSend('Saya ingin hubungi petugas Bidan')}
          className="min-h-[52px] px-md py-sm rounded bg-primary-dark text-on-primary-dark text-left flex flex-col justify-center hover:opacity-90"
        >
          <span className="font-label text-label-sm">Hubungi Bidan</span>
          <span className="text-[11px] opacity-85">Konsultasi WA Pribadi</span>
        </button>
      </section>

      {/* Link cepat Kalkulator MPASI */}
      <Link
        to="/ibu/mpasi"
        className="h-[40px] px-md rounded bg-soft-mint border border-border text-primary-dark font-label text-label-sm flex items-center justify-center hover:bg-primary-light"
      >
        Buka Kalkulator MPASI Hemat Pasar Kartasura
      </Link>

      {/* 5. Interactive Input Box */}
      <form onSubmit={handleSend} className="flex items-center gap-sm pt-xs">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={!verifiedWa}
          placeholder={
            verifiedWa
              ? 'Tulis pertanyaan (ketik "hasil anak" atau "jadwal")...'
              : 'Verifikasi nomor WhatsApp dulu di atas untuk mulai chat...'
          }
          className="flex-1 h-[44px] px-md rounded bg-surface border border-border text-body-md text-text-primary disabled:opacity-60 focus:border-primary focus:ring-2 focus:ring-primary-light focus:outline-none"
        />
        <button
          type="submit"
          disabled={!verifiedWa}
          aria-label="Kirim pesan"
          className="w-[44px] h-[44px] rounded bg-primary-dark text-on-primary-dark flex items-center justify-center shrink-0 hover:opacity-90 disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      <p className="text-caption text-text-secondary text-center">
        * Aturan Privasi LESTARI: Informasi publik (jadwal &amp; edukasi) otomatis masuk ke Grup WA Posyandu. Data detail anak hanya dikirim ke nomor WhatsApp pribadi terverifikasi.
      </p>
    </IbuLayout>
  );
}
