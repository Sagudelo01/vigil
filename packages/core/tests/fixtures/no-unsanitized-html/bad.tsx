export function render(el: HTMLElement, value: string): void {
  el.innerHTML = value;
}

export function Panel(props: { html: string }): JSX.Element {
  return <div dangerouslySetInnerHTML={{ __html: props.html }} />;
}
