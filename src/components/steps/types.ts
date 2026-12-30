import type { Dispatch, SetStateAction } from 'react'
import type { CVData } from '../../data'
import type { Lang, TranslationKey } from '../../i18n'

export type TFunction = (key: TranslationKey) => string

export interface StepProps {
  data: CVData
  setData: Dispatch<SetStateAction<CVData>>
  t: TFunction
  lang: Lang
}
