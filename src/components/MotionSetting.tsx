import { translate } from '../i18n.ts'
import { getPreferences, updatePreferences } from '../preferences.ts'
import { usePreferences } from '../use-preferences.ts'
import { motionSettings, type MotionSetting as MotionSettingValue } from '../capabilities.ts'

const labels: Record<MotionSettingValue, string> = {
  auto: 'Animazioni: auto',
  reduce: 'Riduci animazioni',
  normal: 'Animazioni normali',
}

export function MotionSetting() {
  const { motion } = usePreferences()
  return <label className="motion-setting">
    <span className="sr-only">{translate('Animazioni')}</span>
    <select value={motion} onChange={event => {
      const value = event.target.value as MotionSettingValue
      if (motionSettings.includes(value)) updatePreferences({ ...getPreferences(), motion: value })
    }}>
      {motionSettings.map(value => <option key={value} value={value}>{translate(labels[value])}</option>)}
    </select>
  </label>
}
