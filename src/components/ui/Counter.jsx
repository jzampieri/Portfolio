import { formatNumber } from '../../motion/counter'

/** Static markup shows the final value (no-JS / reduced motion); `countUp` animates it from `from`. */
export function Counter({ metric, locale, className }) {
  const { prefix = '', value, decimals = 0, suffix = '', from = 0 } = metric
  return (
    <span className={className}>
      {prefix}
      <span data-counter data-from={from} data-to={value} data-decimals={decimals} data-locale={locale} className="tnum">
        {formatNumber(value, decimals, locale)}
      </span>
      {suffix}
    </span>
  )
}
