export function TaskItem(props: { active: boolean; done: boolean }): JSX.Element {
  const base = 'flex items-center ';
  return (
    <li
      className={`${base} select-none rounded-md ${props.active ? 'from-blue-500' : ''} ${
        props.done ? 'line-through' : ''
      }`}
    >
      item
    </li>
  );
}
