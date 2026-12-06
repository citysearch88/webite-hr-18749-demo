const role = document.documentElement.dataset.demoRole;
const native = ['hr','store_manager','super_admin'].includes(role);
const asset = './assets/webite_hr/workspace/assets/';
const style = document.createElement('link');
style.rel = 'stylesheet';
style.href = asset + (native ? 'workspace-29e71badcba8.css' : 'legacy-0c3d3b126170.css');
document.head.append(style);
if (!native) {
  const controls = style.cloneNode();
  controls.href = asset + 'workspace-controls-2a7b8054643d.css';
  document.head.append(controls);
}
if (native) {
  const {installDemo} = await import('./v1-demo.js?v=721b4556649c');
  installDemo(role);
}
await import(asset + (native ? 'workspace-00a0c68f4d98.js' : 'legacy-ea53729a2413.js'));
