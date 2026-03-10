export function Input(props) {
  return <input {...props} className={"w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-300 " + (props.className || "")} />;
}

export function Select({ children, ...props }) {
  return <select {...props} className={"w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-300 bg-white " + (props.className || "")}>{children}</select>;
}

export function Card({ children, className }) {
  return <div className={"card p-4 " + (className || "")}>{children}</div>;
}

export function Button({ children, className, ...props }) {
  return <button {...props} className={"btn " + (className || "")}>{children}</button>;
}
