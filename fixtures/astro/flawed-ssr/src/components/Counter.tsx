export default function Counter({ onIncrement }: { onIncrement: () => void }) {
  const token = import.meta.env.CMS_TOKEN;
  return <button onClick={onIncrement} data-token={token}>+</button>;
}
