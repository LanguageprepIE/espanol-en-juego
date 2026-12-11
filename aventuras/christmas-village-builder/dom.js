export function el(tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function button(text, action, parent, className) {
  const node = el('button', text, className);
  node.type = 'button';
  node.addEventListener('click', action);
  parent.append(node);
  return node;
}
