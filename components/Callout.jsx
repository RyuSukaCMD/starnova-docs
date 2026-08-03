export default function Callout({ type = 'note', title, children }) {
  return (
    <div className={`callout${type === 'warn' ? ' warn' : ''}`}>
      {title ? <span className="callout-title">{title}</span> : null}
      {children}
    </div>
  );
}
