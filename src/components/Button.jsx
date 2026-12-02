/** Presentational button. Variants: primary | ghost | icon. */
export function Button({ variant = 'ghost', size, className = '', type = 'button', ...props }) {
  const cls = ['c-button', `c-button--${variant}`, size && `c-button--${size}`, className]
    .filter(Boolean)
    .join(' ');
  return <button type={type} className={cls} {...props} />;
}
