const role = document.documentElement.dataset.demoRole;
const native = ['hr','store_manager','super_admin'].includes(role);
const asset = './assets/webite_hr/workspace/assets/';
const style = document.createElement('link');
style.rel = 'stylesheet';
style.href = asset + (native ? 'workspace-6fd76f621384.css' : 'legacy-0c3d3b126170.css');
document.head.append(style);
if (!native) {
  const controls = style.cloneNode();
  controls.href = asset + 'workspace-controls-2c4b6408e1ea.css';
  document.head.append(controls);
}
if (native) {
  const {installDemo} = await import('./v1-demo.js?v=0262f2e8a766');
  installDemo(role);
}
await import(asset + (native ? 'workspace-c8c37bfd219f.js' : 'legacy-ea53729a2413.js'));
