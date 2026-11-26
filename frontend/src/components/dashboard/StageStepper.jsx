const STAGES = ['Publikasi', 'Pendaftaran', 'Verifikasi', 'Penjadwalan', 'Penilaian', 'Pengumuman']

export default function StageStepper({ current = 0 }) {
  return (
    <ol className="stage-stepper" aria-label="Enam tahap rekrutmen">
      {STAGES.map((stage, index) => {
        const number = index + 1
        const state = number < current ? 'done' : number === current ? 'active' : 'todo'
        return (
          <li key={stage} className={`stage-step stage-step-${state}`}>
            <span className="stage-step-marker" aria-hidden="true">
              {String(number).padStart(2, '0')}
            </span>
            <span className="stage-step-label">{stage}</span>
          </li>
        )
      })}
    </ol>
  )
}
