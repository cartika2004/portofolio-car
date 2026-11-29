// Small illustrated "screens" for software projects that have no photo.

function Window({ title, children }) {
  return (
    <div className="art-window" aria-hidden="true">
      <div className="art-window__bar">
        <i />
        <i />
        <i />
        <span>{title}</span>
      </div>
      <div className="art-window__body">{children}</div>
    </div>
  )
}

function Pass() {
  return (
    <Window title="pass / exam-monitor">
      <div className="art-pass">
        <div className="art-pass__cam">
          <div className="art-pass__face">
            <span className="art-pass__box" />
          </div>
          <span className="art-pass__ok">face match 98%</span>
        </div>
        <div className="art-pass__side">
          <div className="art-pass__alert">⚠ OBS detected · session locked</div>
          {[72, 54, 88, 40].map((w, i) => (
            <span key={i} className="art-line" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    </Window>
  )
}

function Irs() {
  const steps = ['Applied', 'Documents', 'Interview', 'Offer']
  return (
    <Window title="irs / candidate">
      <div className="art-steps">
        {steps.map((s, i) => (
          <div key={s} className={`art-step ${i < 2 ? 'is-done' : i === 2 ? 'is-now' : ''}`}>
            <b>{i < 2 ? '✓' : i + 1}</b>
            <span>{s}</span>
          </div>
        ))}
      </div>
      <div className="art-resched">
        <span>Interview</span>
        <s>Tue 10:00</s>
        <em>→ Thu 14:00</em>
      </div>
    </Window>
  )
}

function Grades() {
  const rows = [
    ['Sem 5', '3.78'],
    ['Sem 6', '3.85'],
    ['Sem 7', '3.90'],
  ]
  return (
    <Window title="beasiswa / grades">
      <table className="art-table">
        <tbody>
          {rows.map(([s, g]) => (
            <tr key={s}>
              <td>{s}</td>
              <td>
                <span className="art-input">{g}</span>
              </td>
              <td className="art-ok">verified</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Window>
  )
}

function Mentor() {
  return (
    <Window title="brosis / mentee">
      <div className="art-bars">
        {[30, 45, 42, 60, 72, 80].map((h, i) => (
          <span key={i} style={{ height: `${h}%` }} />
        ))}
      </div>
      <div className="art-log">
        <span className="art-line" style={{ width: '80%' }} />
        <span className="art-line" style={{ width: '55%' }} />
      </div>
    </Window>
  )
}

const ARTS = { pass: Pass, irs: Irs, grades: Grades, mentor: Mentor }

export default function ProjectArt({ kind }) {
  const Art = ARTS[kind]
  return Art ? <Art /> : null
}
