export function isIOSInAppBrowser(userAgent, platform, maxTouchPoints = 0) {
  const ios = /iPad|iPhone|iPod/i.test(userAgent) || platform === "MacIntel" && maxTouchPoints > 1;
  if (!ios) return false;
  if (/MicroMessenger|ChatGPT|WeChat|CriOS|FxiOS|EdgiOS|Instagram|FBAN|FBAV|Line\//i.test(userAgent)) return true;
  return !/Version\/\d+(?:\.\d+)*.*Safari/i.test(userAgent);
}
