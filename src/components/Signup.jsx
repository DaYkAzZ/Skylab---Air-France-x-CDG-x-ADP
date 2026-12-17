import { useState } from 'react'
import { Pictogram, Partners } from './ui.jsx'

const JOB_OPTIONS = ['Agent·e d\'escale', 'Agent·e de piste', 'Agent·e de sûreté', 'PNC', 'Pilote', 'Contrôleur·se aérien', 'Maintenance', 'Je ne sais pas encore']
const SITUATIONS = ['Lycéen·ne', 'Étudiant·e', 'Demandeur·se d\'emploi', 'En reconversion', 'Salarié·e', 'Autre']
const LEVELS = [
  { id: 'A1', label: 'Débutant', text: 'Je connais quelques mots' },
  { id: 'A2', label: 'Élémentaire', text: 'Je me présente simplement' },
  { id: 'B1', label: 'Intermédiaire', text: 'Je me débrouille en voyage' },
  { id: 'B2', label: 'Avancé', text: 'Je discute avec aisance' },
  { id: 'C1', label: 'Autonome', text: 'Je suis à l\'aise partout' },
]

const STEPS = ['Identité', 'Projet', 'Motivation']

export default function Signup({ onDone, onCancel }) {
  const [step, setStep] = useState(0)
  const [f, setF] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    birth: '',
    postcode: '',
    situation: '',
    jobs: [],
    level: '',
    motivation: '',
    availability: 'Soirs & week-ends',
    consent: false,
  })
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setF((p) => ({ ...p, [k]: v }))
  }
  const toggleJob = (j) => setF((p) => ({ ...p, jobs: p.jobs.includes(j) ? p.jobs.filter((x) => x !== j) : [...p.jobs, j] }))

  const validate = () => {
    const e = {}
    if (step === 0) {
      if (!f.firstName.trim()) e.firstName = 'Requis'
      if (!f.lastName.trim()) e.lastName = 'Requis'
      if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'E-mail invalide'
      if (!f.birth) e.birth = 'Requis'
      if (!/^\d{5}$/.test(f.postcode)) e.postcode = '5 chiffres'
    }
    if (step === 1) {
      if (!f.situation) e.situation = 'Choisissez une situation'
      if (!f.jobs.length) e.jobs = 'Choisissez au moins un métier'
      if (!f.level) e.level = 'Choisissez un niveau'
    }
    if (step === 2) {
      if (f.motivation.trim().length < 20) e.motivation = 'Quelques phrases (20 caractères min.)'
      if (!f.consent) e.consent = 'Requis'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => {
    if (!validate()) return
    if (step < STEPS.length - 1) setStep(step + 1)
    else onDone({ ...f, submittedAt: new Date().toISOString() })
  }

  return (
    <div className="signup">

      <div className="card signup-card">
        <button className="icon-btn close" onClick={onCancel} title="Fermer">
          <Pictogram name="close" />
        </button>
        <span className="caps-label">Check-in · Programme SkyLab 2027</span>
        <h2>Rejoindre le programme</h2>

        <div className="stepper">
          {STEPS.map((s, i) => (
            <div key={s} className={`st ${i <= step ? 'on' : ''}`}>
              <span className="mono">{i < step ? <Pictogram name="check" /> : i + 1}</span>
              {s}
            </div>
          ))}
        </div>

        {step === 0 && (
          <div className="form-grid">
            <Field label="Prénom" error={errors.firstName}>
              <input value={f.firstName} onChange={set('firstName')} autoFocus />
            </Field>
            <Field label="Nom" error={errors.lastName}>
              <input value={f.lastName} onChange={set('lastName')} />
            </Field>
            <Field label="E-mail" error={errors.email} wide>
              <input type="email" value={f.email} onChange={set('email')} />
            </Field>
            <Field label="Téléphone (optionnel)">
              <input type="tel" value={f.phone} onChange={set('phone')} />
            </Field>
            <Field label="Date de naissance" error={errors.birth}>
              <input type="date" value={f.birth} onChange={set('birth')} />
            </Field>
            <Field label="Code postal" error={errors.postcode}>
              <input inputMode="numeric" maxLength={5} value={f.postcode} onChange={set('postcode')} />
            </Field>
          </div>
        )}

        {step === 1 && (
          <div className="form-stack">
            <Field label="Ma situation" error={errors.situation}>
              <div className="chips">
                {SITUATIONS.map((s) => (
                  <button key={s} type="button" className={`chip ${f.situation === s ? 'on' : ''}`} onClick={() => setF((p) => ({ ...p, situation: s }))}>
                    {s}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Le(s) métier(s) qui m'intéresse(nt)" error={errors.jobs}>
              <div className="chips">
                {JOB_OPTIONS.map((j) => (
                  <button key={j} type="button" className={`chip ${f.jobs.includes(j) ? 'on' : ''}`} onClick={() => toggleJob(j)}>
                    {j}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Mon niveau d'anglais (auto-évaluation)" error={errors.level}>
              <div className="levels">
                {LEVELS.map((l) => (
                  <button key={l.id} type="button" className={`level ${f.level === l.id ? 'on' : ''}`} onClick={() => setF((p) => ({ ...p, level: l.id }))}>
                    <b>{l.id}</b>
                    <span>{l.label}</span>
                    <small>{l.text}</small>
                  </button>
                ))}
              </div>
            </Field>
          </div>
        )}

        {step === 2 && (
          <div className="form-stack">
            <Field label="Pourquoi l'aérien ? Parle-nous de ton projet" error={errors.motivation}>
              <textarea rows={5} value={f.motivation} onChange={set('motivation')} placeholder="Depuis toujours, je…" />
            </Field>
            <Field label="Mes disponibilités pour les sessions en présentiel">
              <select value={f.availability} onChange={set('availability')}>
                <option>Soirs & week-ends</option>
                <option>En semaine (journée)</option>
                <option>Vacances scolaires</option>
                <option>Flexible</option>
              </select>
            </Field>
            <label className={`consent ${errors.consent ? 'err' : ''}`}>
              <input type="checkbox" checked={f.consent} onChange={set('consent')} />
              <span>
                J'accepte que mes données soient utilisées pour étudier ma candidature au programme et me recontacter
                (RGPD). Je peux demander leur suppression à tout moment.
              </span>
            </label>
          </div>
        )}

        <div className="row end">
          {step > 0 && (
            <button className="btn btn-outline" onClick={() => setStep(step - 1)}>
              Retour
            </button>
          )}
          <button className="btn btn-primary" onClick={next}>
            {step < STEPS.length - 1 ? 'Continuer' : 'Envoyer ma candidature'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Field({ label, error, wide, children }) {
  return (
    <div className={`field ${wide ? 'wide' : ''} ${error ? 'has-err' : ''}`}>
      <label>
        {label}
        {error && <em>{error}</em>}
      </label>
      {children}
    </div>
  )
}
