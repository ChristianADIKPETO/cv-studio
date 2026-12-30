import type { Personal } from '../../data'
import { Field } from '../Field'
import type { StepProps } from './types'

export function PersonalStep({ data, setData, t }: StepProps) {
  const update = (key: keyof Personal) => (value: string) =>
    setData((prev) => ({ ...prev, personal: { ...prev.personal, [key]: value } }))

  return (
    <div className="step-content">
      <div className="step-heading">
        <h2>{t('s1title')}</h2>
        <p>{t('s1hint')}</p>
      </div>
      <div className="field-grid">
        <Field label={t('fullName')} value={data.personal.fullName} onChange={update('fullName')} placeholder={t('ph_fullName')} />
        <Field label={t('title')} value={data.personal.title} onChange={update('title')} placeholder={t('ph_title')} />
        <Field label={t('email')} type="email" value={data.personal.email} onChange={update('email')} placeholder={t('ph_email')} />
        <Field label={t('phone')} type="tel" value={data.personal.phone} onChange={update('phone')} placeholder={t('ph_phone')} />
        <Field label={t('location')} value={data.personal.location} onChange={update('location')} placeholder={t('ph_location')} full />
        <Field label={t('website')} type="url" value={data.personal.website} onChange={update('website')} placeholder={t('ph_website')} />
        <Field label={t('linkedin')} value={data.personal.linkedin} onChange={update('linkedin')} placeholder={t('ph_linkedin')} />
        <Field label={t('github')} value={data.personal.github} onChange={update('github')} placeholder={t('ph_github')} full />
      </div>
    </div>
  )
}
