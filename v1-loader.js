const role = document.documentElement.dataset.demoRole;
const native = ['hr','store_manager','super_admin'].includes(role);
const asset = './assets/webite_hr/workspace/assets/';
const style = document.createElement('link');
style.rel = 'stylesheet';
style.href = asset + (native ? 'workspace-c31e6d4aeb2f.css' : 'legacy-0c3d3b126170.css');
document.head.append(style);
if (!native) {
  const controls = style.cloneNode();
  controls.href = asset + 'workspace-controls-2c4b6408e1ea.css';
  document.head.append(controls);
}
if (native) {
  const {installDemo} = await import('./v1-demo.js?v=e8dfae46724b');
  installDemo(role);
}
await import(asset + (native ? 'workspace-af67e8e95783.js' : 'legacy-ea53729a2413.js'));
