/* global React, SERVICES */
const { useState: useStateB, useEffect: useEffectB, useMemo } = React;

const SVC_LABELS = {
  rec: "Enregistrement", mix: "Mix & Master", compo: "Composition",
};
const DURATIONS = {
  rec: ["1h · 40€", "4h · 140€", "8h · 260€"],
  mix: ["1 titre · 120€", "Mix + Master · 160€", "Pack 5 · 700€"],
  compo: ["1h · 50€", "Beat exclusif · dès 200€", "Pack 3 beats · 450€"],
};
const TIMES = ["10:00", "12:00", "14:00", "16:00", "18:00", "20:00"];
const DOW = ["L", "M", "M", "J", "V", "S", "D"];
const MONTHS = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];

function buildMonth(year, month) {
  const first = new Date(year, month, 1);
  let startDow = (first.getDay() + 6) % 7; // Monday=0
  const days = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(new Date(year, month, d));
  return cells;
}

function StepDots({ step, total, labels }) {
  return (
    <div className="bk__dots">
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className={`bk__dot ${i === step ? "active" : ""} ${i < step ? "done" : ""}`}>
          <span className="mono">{String(i + 1).padStart(2, "0")}</span>
          <span className="bk__dot-l">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

function Booking({ open, initialService, onClose }) {
  const [step, setStep] = useStateB(0);
  const [svc, setSvc] = useStateB(null);
  const [dur, setDur] = useStateB(null);
  const [date, setDate] = useStateB(null);
  const [time, setTime] = useStateB(null);
  const [view, setView] = useStateB(() => { const n = new Date(); return { y: n.getFullYear(), m: n.getMonth() }; });
  const [form, setForm] = useStateB({ name: "", contact: "", note: "" });
  const [err, setErr] = useStateB("");

  useEffectB(() => {
    if (open) {
      setStep(0);
      setSvc(initialService || null);
      setDur(null); setDate(null); setTime(null); setForm({ name: "", contact: "", note: "" }); setErr("");
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open, initialService]);

  useEffectB(() => {
    const k = e => { if (e.key === "Escape") onClose(); };
    if (open) window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);

  const cells = useMemo(() => buildMonth(view.y, view.m), [view]);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const labels = ["Service", "Date", "Heure", "Contact"];

  if (!open) return null;

  const canMonthBack = view.y > today.getFullYear() || (view.y === today.getFullYear() && view.m > today.getMonth());
  const shiftMonth = (d) => setView(v => {
    let m = v.m + d, y = v.y;
    if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; }
    return { y, m };
  });

  const next = () => {
    setErr("");
    if (step === 0 && (!svc || !dur)) return setErr("Choisis un service et une formule.");
    if (step === 1 && !date) return setErr("Choisis une date.");
    if (step === 2 && !time) return setErr("Choisis un créneau.");
    if (step === 3) {
      if (!form.name.trim() || !form.contact.trim()) return setErr("Ton nom et un moyen de contact, s'il te plaît.");
      setStep(4); return;
    }
    setStep(s => s + 1);
  };
  const back = () => { setErr(""); setStep(s => Math.max(0, s - 1)); };

  const fmtDate = (d) => d ? `${d.getDate()} ${MONTHS[d.getMonth()].toLowerCase()} ${d.getFullYear()}` : "";

  return (
    <div className="bk" role="dialog" aria-modal="true" aria-label="Réservation">
      <div className="bk__scrim" onClick={onClose}></div>
      <div className="bk__panel">
        <div className="bk__bar">
          <span className="logo bk__logo" style={{ fontSize: 18, color: "#fff" }}>
            <span className="pw">PW</span><span className="studio">studio</span>
          </span>
          <span className="mono bk__bar-t">Réservation</span>
          <button className="bk__close" onClick={onClose} aria-label="Fermer">✕</button>
        </div>

        {step < 4 && <StepDots step={step} total={4} labels={labels} />}

        <div className="bk__body" key={step}>
          {step === 0 && (
            <div className="bk__step">
              <h3 className="bk__h display">Quel service ?</h3>
              <div className="bk__svcs">
                {SERVICES.map(s => (
                  <button key={s.key}
                    className={`bk__svc ${svc === s.key ? "sel" : ""}`}
                    onClick={() => { setSvc(s.key); setDur(null); }}>
                    <span className="mono">{s.n}</span>
                    <span className="bk__svc-t display">{s.title}</span>
                    <span className="bk__svc-p mono">{s.price} {s.unit}</span>
                  </button>
                ))}
              </div>
              {svc && (
                <div className="bk__dur">
                  <span className="mono bk__lbl">Formule</span>
                  <div className="bk__durs">
                    {DURATIONS[svc].map(d => (
                      <button key={d} className={`bk__chip ${dur === d ? "sel" : ""}`} onClick={() => setDur(d)}>{d}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 1 && (
            <div className="bk__step">
              <h3 className="bk__h display">Choisis ta date</h3>
              <div className="bk__cal">
                <div className="bk__cal-head">
                  <button className="bk__navb" disabled={!canMonthBack} onClick={() => shiftMonth(-1)}>←</button>
                  <span className="bk__month display">{MONTHS[view.m]} {view.y}</span>
                  <button className="bk__navb" onClick={() => shiftMonth(1)}>→</button>
                </div>
                <div className="bk__dow">{DOW.map((d, i) => <span key={i} className="mono">{d}</span>)}</div>
                <div className="bk__days">
                  {cells.map((c, i) => {
                    if (!c) return <span key={i} className="bk__day empty"></span>;
                    const past = c < today;
                    const sel = date && c.getTime() === date.getTime();
                    return (
                      <button key={i} disabled={past}
                        className={`bk__day ${sel ? "sel" : ""} ${past ? "past" : ""}`}
                        onClick={() => setDate(c)}>{c.getDate()}</button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="bk__step">
              <h3 className="bk__h display">Quel créneau ?</h3>
              <p className="bk__sub mono">{fmtDate(date)}</p>
              <div className="bk__times">
                {TIMES.map(t => (
                  <button key={t} className={`bk__time ${time === t ? "sel" : ""}`} onClick={() => setTime(t)}>{t}</button>
                ))}
              </div>
              <p className="bk__hint mono">Créneaux indicatifs · confirmation finale par WhatsApp</p>
            </div>
          )}

          {step === 3 && (
            <div className="bk__step">
              <h3 className="bk__h display">Tes coordonnées</h3>
              <div className="bk__fields">
                <label className="bk__field">
                  <span className="mono">Nom / Projet</span>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Ton nom d'artiste" />
                </label>
                <label className="bk__field">
                  <span className="mono">Téléphone ou email</span>
                  <input value={form.contact} onChange={e => setForm(f => ({ ...f, contact: e.target.value }))} placeholder="+33 … ou toi@mail.com" />
                </label>
                <label className="bk__field">
                  <span className="mono">Détails du projet (optionnel)</span>
                  <textarea rows="3" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} placeholder="Style, nombre de titres, références…" />
                </label>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="bk__step bk__done">
              <div className="bk__check"><Moon stroke="#0B0B0D" /></div>
              <h3 className="bk__h display">Demande envoyée !</h3>
              <p className="bk__sub">On te confirme le créneau par WhatsApp sous 24h.</p>
              <div className="bk__recap">
                <div><span className="mono">Service</span><b>{SVC_LABELS[svc]}</b></div>
                <div><span className="mono">Formule</span><b>{dur}</b></div>
                <div><span className="mono">Date</span><b>{fmtDate(date)}</b></div>
                <div><span className="mono">Heure</span><b>{time}</b></div>
                <div><span className="mono">Nom</span><b>{form.name}</b></div>
              </div>
              <div className="bk__done-actions">
                <a className="btn btn-lg on-mag"
                  href={`https://wa.me/33664471940?text=${encodeURIComponent(
                    `Salut PW studio ! Je veux réserver : ${SVC_LABELS[svc]} (${dur}) le ${fmtDate(date)} à ${time}. Nom : ${form.name}.`
                  )}`} target="_blank" rel="noopener">
                  Confirmer sur WhatsApp <span className="arrow">↗</span>
                </a>
                <button className="btn btn-lg ghost" onClick={onClose}>Fermer</button>
              </div>
            </div>
          )}
        </div>

        {step < 4 && (
          <div className="bk__foot">
            {err && <span className="bk__err mono">{err}</span>}
            <div className="bk__foot-btns">
              {step > 0 ? <button className="btn ghost bk__back" onClick={back}>← Retour</button> : <span></span>}
              <button className="btn on-mag" onClick={next}>
                {step === 3 ? "Envoyer la demande" : "Continuer"} <span className="arrow">→</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { Booking });
