const role = document.documentElement.dataset.demoRole;
const native = ['hr','store_manager','super_admin'].includes(role);
const asset = './assets/webite_hr/workspace/assets/';
const style = document.createElement('link');
style.rel = 'stylesheet';
style.href = asset + (native ? 'main-B8QjU0lg.css' : 'main-BIeBHygT.css');
document.head.append(style);
if (!native) {
  const controls = style.cloneNode();
  controls.href = asset + 'workspace-controls-2c4b6408e1ea.css';
  document.head.append(controls);
}
if (native) {
  const {installDemo} = await import('./v1-demo.js?v=3eb341d48ec2');
  installDemo(role);
}
await import(asset + (native ? 'main-uPy3HZ83.js' : 'main-UawrqvfJ.js'));
