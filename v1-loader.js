const role = document.documentElement.dataset.demoRole;
const native = ['hr','store_manager','super_admin'].includes(role);
const asset = './assets/webite_hr/workspace/assets/';
const style = document.createElement('link');
style.rel = 'stylesheet';
style.href = asset + (native ? 'main-B1O7-AgB.css' : 'main-B1O7-AgB.css');
document.head.append(style);
if (native) { const extra = style.cloneNode(); extra.href = asset + 'main-BZ6wKMGP.css'; document.head.append(extra); }
if (!native) {
  const controls = style.cloneNode();
  controls.href = asset + 'workspace-controls-2c4b6408e1ea.css';
  document.head.append(controls);
}
try {
  if (!role) throw new Error('Demo role unavailable');
  if (native) {
    const {installDemo} = await import('./v1-demo.js?v=39ce51aa269f');
    installDemo(role);
  }
  await import(asset + (native ? 'main-B21V5z25.js' : 'main-VPy8t04C.js'));
} catch (error) {
  const status = document.querySelector('#app [role="status"]');
  if (status) {
    status.textContent = '展示版載入失敗，請檢查網絡連線。';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = '重新載入';
    retry.addEventListener('click', () => location.reload());
    status.append(retry);
  }
  throw error;
}
