'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, AudioLines, Check, ChevronRight, Disc3, ExternalLink, Headphones, Heart, Info, LoaderCircle, Music2, QrCode, Search, Users, X } from 'lucide-react';
import QRCode from 'qrcode';
import type { Stats, Track } from '@/lib/types';

const suggestions = ['Tarkan · Kuzu Kuzu', 'Duman · Senden Daha Güzel', 'Daft Punk · Get Lucky'];
const formatNumber = (n: number | null) => n === null ? 'Veri yok' : new Intl.NumberFormat('tr-TR').format(n);
function Cover({ track, small = false }: { track: Track; small?: boolean }) {
  const [broken, setBroken] = useState(false);
  return <div className={small ? 'cover small-cover' : 'cover large-cover'}>
    {track.artwork && !broken ? <img src={track.artwork} alt={`${track.album} albüm kapağı`} onError={() => setBroken(true)} /> : <Disc3 size={small ? 25 : 90} />}
  </div>;
}

export default function Home() {
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [entryReady, setEntryReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Track[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [entryError, setEntryError] = useState('');
  const [selected, setSelected] = useState<Track | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [qr, setQr] = useState('');
  const [qrError, setQrError] = useState('');
  const [copied, setCopied] = useState(false);
  const [siteUrl, setSiteUrl] = useState('');
  const [localPreview, setLocalPreview] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const searchVersion = useRef(0);
  const resultsRef = useRef<HTMLElement>(null);
  const detailsRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const infoRef = useRef<HTMLDialogElement>(null);

  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => { fetch('/api/entry').then(async r => { const data = await r.json(); if (!r.ok) throw new Error(data.error); if (data.entry) {setName(data.entry.name);setSelected(data.entry.track);setSubmitted(true);} setEntryError(''); setEntryReady(true); }).catch(e=>{setEntryError(e.message || 'Kayıt bağlantısı hazır değil.');setEntryReady(true);}); }, []);
  useEffect(() => {
    if (!selected) return;
    const abort = new AbortController();
    setStats(null); setStatsLoading(true);
    fetch(`/api/stats?${new URLSearchParams({ artist: selected.artist, track: selected.title })}`, { signal: abort.signal })
      .then(async response => { if (!response.ok) throw new Error(); return response.json(); })
      .then(setStats)
      .catch(() => { if (!abort.signal.aborted) setStats({ status: 'unavailable', plays: null, listeners: null, tags: [], url: null }); })
      .finally(() => { if (!abort.signal.aborted) setStatsLoading(false); });
    return () => abort.abort();
  }, [selected]);

  async function search(value: string) {
    if (!entryReady || submitted || saving || entryError) return;
    if (name.trim().length < 2) { setError('Önce adını yaz (en az 2 karakter).'); return; }
    const term = value.trim();
    if (term.length < 2 || term.length > 100) { setError('Şarkı veya sanatçı adı için 2–100 karakter yaz.'); return; }
    controller.current?.abort();
    controller.current = new AbortController();
    const version = ++searchVersion.current;
    setQuery(value); setLoading(true); setError(''); setSelected(null); setResults([]); setSearched(false);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: controller.current.signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Arama yapılamadı. Tekrar dene.');
      if (version !== searchVersion.current) return;
      setResults(data.tracks); setSearched(true);
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (err) {
      if (version === searchVersion.current && (err as Error).name !== 'AbortError') setError((err as Error).message || 'Bağlantını kontrol edip tekrar dene.');
    } finally { if (version === searchVersion.current) setLoading(false); }
  }
  function submit(event: FormEvent) { event.preventDefault(); void search(query); }
  async function select(track: Track) {
    if (saving || submitted) return;
    setSaving(true); setError('');
    try {const response = await fetch('/api/entry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:name.trim(),trackId:track.id})});const data=await response.json();if(!response.ok && !data.entry)throw new Error(data.error);setSelected(data.entry.track);setSubmitted(true);setResults([]);setSearched(false);requestAnimationFrame(()=>detailsRef.current?.scrollIntoView({behavior:'smooth',block:'start'}));}
    catch(e){setError((e as Error).message);}finally{setSaving(false);}
  }
  async function openQr() {
    setCopied(false); setQr(''); setQrError('');
    const url = window.location.origin;
    setSiteUrl(url); setLocalPreview(['localhost', '127.0.0.1'].includes(window.location.hostname));
    dialogRef.current?.showModal();
    try { setQr(await QRCode.toDataURL(url, { width: 260, margin: 2, color: { dark: '#234a3a', light: '#ffffff' } })); }
    catch { setQrError('QR oluşturulamadı. Aşağıdaki bağlantıyı paylaşabilirsin.'); }
  }
  async function copyLink() {
    try { await navigator.clipboard.writeText(siteUrl); setCopied(true); }
    catch { setQrError('Bağlantıyı aşağıdaki alandan kopyalayabilirsin.'); }
  }

  return <>
    <header className="header wrap">
      <a href="/" className="brand" aria-label="Favori ana sayfa"><span className="brand-icon"><AudioLines size={23} /></span>favori<span className="brand-dot">.</span></a>
      <nav aria-label="Ana menü"><button className="nav-info" onClick={() => infoRef.current?.showModal()}>Nasıl çalışır?</button><button className="qr-button" onClick={openQr}><QrCode size={17} /><span>QR ile paylaş</span></button></nav>
    </header>

    <main>
      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="tiny-line" />HER ŞARKININ BİR HİKÂYESİ VAR</div>
          <h1>Senin şarkın.<br /><span>Onun hikâyesi.</span></h1>
          <p className="hero-description">Tekrar tekrar dinlediğin o şarkı hangisi?<br className="desktop-break" /> Söyle, birlikte biraz daha yakından tanıyalım.</p>

          {submitted ? <div className="question"><Check size={28}/><div><strong>Teşekkürler, {name}!</strong><span>Şarkını aldık. Bu tarayıcıdan tek katılım yapabilirsin.</span></div></div> : <>
          <label htmlFor="participant-name" style={{display:'block',marginTop:28,fontWeight:600}}>Adın ne?</label>
            <input id="participant-name" className="share-url" style={{textAlign:'left',fontSize:14,padding:15}} value={name} onChange={e=>setName(e.target.value)} minLength={2} maxLength={60} autoComplete="given-name" placeholder="Adını yaz" disabled={!entryReady || !!entryError || saving}/>
          <div className="question"><img src="/avatar.svg" width="43" height="43" alt="Kulaklıklı müzik rehberi" /><div><strong>En sevdiğin şarkı ne?</strong><span>Listeden seçtiğin şarkı bir kez gönderilir.</span></div></div>
          <form onSubmit={submit} className="search-form">
            <label className="sr-only" htmlFor="song">Şarkı veya sanatçı adı</label>
            <Search size={21} aria-hidden="true" />
            <input id="song" name="song" value={query} onChange={e => setQuery(e.target.value)} placeholder="Örn. Tarkan — Kuzu Kuzu" maxLength={100} required minLength={2} autoComplete="off" aria-describedby={error ? 'search-error' : undefined} />
            <button type="submit" disabled={loading || !!entryError || !entryReady} aria-label={loading ? 'Şarkılar aranıyor' : 'Şarkıyı bul'}>{loading ? <LoaderCircle className="spin" size={21} /> : <ArrowRight size={22} />}</button>
          </form>
          {entryError && <div className="error" role="alert"><p>Kayıt bağlantısı hazır değil. Mevcut katılım bilgilerin korunuyor.</p><button type="button" onClick={()=>{setEntryError('');setEntryReady(false);fetch('/api/entry').then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error);if(d.entry){setName(d.entry.name);setSelected(d.entry.track);setSubmitted(true);}setEntryReady(true);}).catch(e=>{setEntryError(e.message||'Veri tabanına ulaşılamadı.');setEntryReady(true);});}}>Yeniden dene</button></div>}
          {!entryError && error && <p className="error" id="search-error" role="alert">{error}</p>}
          <div className="try-label">Aklına gelmiyorsa birini dene</div>
          <div className="suggestions">{suggestions.map(suggestion => <button key={suggestion} disabled={!entryReady || !!entryError || saving} onClick={() => search(suggestion.replace(' · ', ' '))}>{suggestion}<ChevronRight size={13} /></button>)}</div>
          <p className="data-note" style={{marginTop:14}}>Gönderdiğinde adın ve şarkın site yöneticisine görünür. Tarayıcıdaki katılım çerezi tekrar göndermeyi önler.</p></>}
          {submitted && error && <p role="alert" className="error">{error}</p>}
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="art-grain" /><span className="art-top-label"><span /> MÜZİK BİZİ BİRLEŞTİRİR</span>
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="floating-note note-one">♫</div><div className="floating-note note-two">✦</div>
          <div className="record-sleeve"><span>the songs<br />we love.</span><div className="sleeve-flower">✳</div><small>VOL. 01 / FAVORİ KOLEKSİYONU</small></div>
          <div className="vinyl"><div className="vinyl-label"><Heart fill="currentColor" size={30} /><i /></div></div>
          <div className="art-caption"><span className="caption-icon"><Headphones size={21} /></span><div><strong>Bazı şarkılar, tam bizlik.</strong><span>Seninkini keşfetmeye hazır mısın?</span></div><AudioLines size={26} /></div>
        </div>
      </section>

      <div className="how-strip wrap"><span><span className="step-number">01</span>Şarkını yaz</span><ArrowRight size={16} /><span><span className="step-number">02</span>Listeden seç</span><ArrowRight size={16} /><span><span className="step-number">03</span>Hikâyesini keşfet</span><span className="strip-note"><Heart size={14} /> Merakla, müzikle.</span></div>

      <section ref={resultsRef} className="results-section wrap" aria-live="polite" aria-busy={loading}>
        {loading && <div className="loading-state"><LoaderCircle size={24} className="spin" /><span>Senin şarkını arıyoruz…</span></div>}
        {searched && !submitted && <><div className="section-heading"><div><p className="eyebrow">SEÇİMİNİ GÖNDER</p><h2>{saving ? 'Kaydediliyor…' : 'Seninki hangisi?'}</h2><p className="data-note">Bir şarkıya bastığında seçimin kaydedilir ve değiştirilemez.</p></div><span>{results.length} sonuç · iTunes</span></div>
          {results.length ? <div className="result-grid">{results.map(track => <button key={track.id} className={`track-result ${selected?.id === track.id ? 'selected' : ''}`} onClick={() => select(track)} aria-pressed={selected?.id === track.id}><Cover key={track.id} track={track} small /><span className="result-text"><strong>{track.title}</strong><span>{track.artist}</span><small>{track.album}</small></span>{selected?.id === track.id ? <Check size={19} /> : <ChevronRight size={19} />}</button>)}</div> : <div className="empty-results"><Music2 size={27} /><h3>Bu isimle bir şarkı bulamadık.</h3><p>Sanatçının adını da ekle veya şarkı adını daha kısa yaz.</p></div>}
        </>}
      </section>

      {selected && <section className="details-section wrap" ref={detailsRef} aria-label="Seçtiğin şarkının bilgileri">
        <div className="section-heading"><div><p className="eyebrow">İŞTE SENİN FAVORİN</p><h2>Bir şarkıdan fazlası.</h2></div><Heart size={24} className="orange" /></div>
        <div className="detail-grid">
          <article className="song-card"><Cover key={selected.id} track={selected} /><div className="song-info"><span className="genre-pill">{selected.genre}</span><h3>{selected.title}</h3><p>{selected.artist}</p><dl><div><dt>Albüm</dt><dd>{selected.album}</dd></div><div><dt>Yayın yılı</dt><dd>{selected.year || 'Bilinmiyor'}</dd></div><div><dt>Süre</dt><dd>{selected.duration ? `${Math.floor(selected.duration / 60000)}:${String(Math.floor(selected.duration / 1000) % 60).padStart(2, '0')}` : 'Bilinmiyor'}</dd></div></dl>{selected.url && <a className="store-link" href={selected.url} target="_blank" rel="noreferrer">iTunes’ta görüntüle <ExternalLink size={15} /></a>}</div></article>
          <div className="insights">
            <article className="stats-card" aria-busy={statsLoading}><div className="card-heading"><AudioLines size={20} /><h3>Dinleyenlerin dünyası</h3></div><p className="muted">Spotify · Kworb üzerinden</p><div className="stat-grid"><div><span>Toplam dinlenme</span><strong>{statsLoading ? <LoaderCircle size={23} className="spin" /> : formatNumber(stats?.plays ?? null)}</strong></div><div><span>{selected.artist} · Aylık dinleyici</span><strong>{statsLoading ? <LoaderCircle size={23} className="spin" /> : formatNumber(stats?.listeners ?? null)}</strong></div></div><p className="data-note">{statsLoading ? 'Dinlenme bilgileri getiriliyor.' : stats?.status === 'unconfigured' ? 'Dinlenme sayılarını görmek için Last.fm veri bağlantısı henüz etkinleştirilmemiş.' : stats?.status === 'unavailable' ? 'Bu şarkı veya sanatçı kaynakta bulunamadı ya da kaynağa ulaşılamadı.' : 'Şarkının Spotify toplam dinlenmesi ve sanatçının aylık dinleyicisi gösterilir. Kaynak: Kworb; anlık veri değildir.'}</p><p className="data-note">Şarkı verisi: {stats?.updatedAt || 'Tarih belirtilmemiş'} · Sanatçı verisi: {stats?.listenersUpdatedAt || 'Tarih belirtilmemiş'}</p>{(stats?.versions ?? 0)>1 && <p className="data-note">Aynı adlı birden fazla Spotify kaydı bulundu. En çok dinlenen kayıt gösteriliyor; albüm sürümü farklı olabilir.</p>}{stats?.daily != null && <p className="data-note">Son günlük dinlenme: {formatNumber(stats.daily)}</p>}{stats?.listenersSource && <a className="source-link" href={stats.listenersSource} target="_blank" rel="noreferrer">Sanatçının aylık dinleyici kaynağı</a>}{stats?.spotifyUrl && <a className="source-link" href={stats.spotifyUrl} target="_blank" rel="noreferrer">Spotify’da aç</a>}<details className="period-note"><summary>Haftalık ve yıllık sayılar neden yok?</summary><p>Kaynakta sunulmayan haftalık ve yıllık değerler hesaplanmaz. Sanatçının aylık dinleyicisi şarkının aylık dinlenmesi değildir.</p></details>{stats?.url && <a className="source-link" href={stats.url} target="_blank" rel="noreferrer">Şarkı verisinin kaynağı <ExternalLink size={12} /></a>}</article>
            <article className="audience-card"><div className="card-heading"><Users size={20} /><h3>Kimlerin radarında?</h3></div><p><strong>{selected.genre}</strong> sevenler için bir keşif.</p><div className="tags">{(stats?.tags.length ? stats.tags : [selected.genre]).map(tag => <span key={tag}>{tag}</span>)}</div><p className="data-note">Müzik türü ve varsa Last.fm etiketlerine dayalı bir yorumdur. Yaş, cinsiyet veya ülke dağılımını göstermez.</p></article>
          </div>
        </div>
      </section>}

      {!searched && !loading && <section className="intro-section wrap"><div><span className="eyebrow">KÜÇÜK BİR MÜZİK MOLASI</span><h2>Bir isim yaz.<br />Yeni bir şey öğren.</h2></div><div className="intro-item"><Disc3 size={25} /><h3>Kapağının arkasına bak</h3><p>Albüm, sanatçı, yayın yılı.<br />Şarkını biraz daha yakından tanı.</p></div><div className="intro-item"><Users size={25} /><h3>Aynı frekanstakileri keşfet</h3><p>Müzik türüne ve etiketlere bak.<br />Şarkının dünyasına bir adım at.</p></div></section>}
    </main>

    <footer className="footer wrap"><a href="/" className="footer-brand">favori.</a><span>Müzik zevki kişisel. Keşfetmek ortak.</span><button onClick={() => infoRef.current?.showModal()}><Info size={14} /> Veriler hakkında</button></footer>

    <dialog ref={dialogRef} className="modal" onClick={e => { if (e.target === e.currentTarget) dialogRef.current?.close(); }} aria-labelledby="qr-title"><button className="close" aria-label="Kapat" onClick={() => dialogRef.current?.close()}><X /></button><span className="modal-icon"><QrCode size={25} /></span><h2 id="qr-title">Müzik muhabbetini başlat.</h2><p>QR’ı okut, favori şarkını söyle.</p>{qr && <img className="qr-image" src={qr} alt="Favori sitesini açan QR kod" width="260" height="260" />}{qrError && <p role="alert" className="error">{qrError}</p>}{localPreview && <p className="data-note">Bu yerel önizleme bağlantısı başka telefonlarda açılmaz. Vercel’de yayınlandığında QR otomatik olarak canlı siteyi açar.</p>}<input className="share-url" aria-label="Site bağlantısı" readOnly value={siteUrl} onFocus={e => e.target.select()} /><button className="primary-button" onClick={copyLink}>{copied ? <Check size={17} /> : <QrCode size={17} />}{copied ? 'Bağlantı kopyalandı' : 'Bağlantıyı kopyala'}</button></dialog>
    <dialog ref={infoRef} className="modal info-modal" onClick={e => { if (e.target === e.currentTarget) infoRef.current?.close(); }} aria-labelledby="info-title"><button className="close" aria-label="Kapat" onClick={() => infoRef.current?.close()}><X /></button><span className="modal-icon"><Headphones size={25} /></span><h2 id="info-title">Basitçe: şarkını keşfet.</h2><ol><li>En sevdiğin şarkıyı ya da sanatçıyı ara.</li><li>Doğru şarkıyı listeden seç.</li><li>Albümünü, türünü ve mevcut dinlenme verilerini gör.</li></ol><p>Şarkı bilgileri ve kapaklar iTunes’tan gelir. Spotify dinlenmeleri ve sanatçının aylık dinleyicileri Kworb üzerinden alınır; kaynak tarihi gösterilir.</p><p>Kitle yorumu müzik türü ve etiketlere dayanır. Demografik bir araştırma değildir. Adın, şarkın ve gönderim zamanın kaydedilir; yalnızca site yöneticisi görebilir.</p><div className="info-sources"><a href="https://performance-partners.apple.com/search-api" target="_blank" rel="noreferrer">iTunes veri kaynağı <ExternalLink size={13} /></a><a href="https://www.last.fm/api/show/track.getInfo" target="_blank" rel="noreferrer">Last.fm veri kaynağı <ExternalLink size={13} /></a></div></dialog>
  </>;
}
