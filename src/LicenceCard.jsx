import { Fragment } from 'react'
import { driverCard } from './data'

/** An F1-style driver's licence with Cartika's fun facts. Our own mark, not the F1 logo. */
export default function LicenceCard() {
  return (
    <div className="licard">
      <div className="licard__band" aria-hidden="true">
        <i />
        <i />
      </div>
      <div className="licard__head">
        <span className="licard__mark">
          <span className="licard__slash" />
          CAR<em>11</em>
        </span>
        <span className="licard__title">Driver&apos;s Licence</span>
      </div>
      <div className="licard__body">
        <dl className="licard__fields">
          {driverCard.fields.map(([k, v]) => (
            <Fragment key={k}>
              <dt>{k}</dt>
              <dd>
                <span>:</span>
                {v}
              </dd>
            </Fragment>
          ))}
        </dl>
        <figure className="licard__photo">
          <img src={driverCard.photo} alt="Cartika" />
          <figcaption>11</figcaption>
        </figure>
      </div>
      <div className="licard__foot">
        <span className="licard__barcode" aria-hidden="true" />
        <span className="licard__no">{driverCard.number}</span>
      </div>
    </div>
  )
}
