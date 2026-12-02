export function PageHeader({ title, subtitle, actions }) {
  return (
    <header className="c-page-header">
      <div className="c-page-header__text">
        <h1 className="c-page-header__title">{title}</h1>
        {subtitle && <p className="c-page-header__subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="c-page-header__actions">{actions}</div>}
    </header>
  );
}
