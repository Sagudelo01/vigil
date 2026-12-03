export function render(el: HTMLElement, value: string): void {
  el.textContent = value;
  el.innerHTML = '<strong>static</strong>';
}

export function Panel(props: { text: string }): JSX.Element {
  return <div>{props.text}</div>;
}
