// Hybrid device routing + manual override
(function(){
  const MOBILE_MAX_WIDTH = 768;
  const mobileEntry = 'Mobile_site.html';
  const desktopEntry = 'index.html';

  const preferDesktop = localStorage.getItem('preferDesktop') === '1';
  const preferMobile  = localStorage.getItem('preferMobile') === '1';

  function isMobileUA(){
    // basic UA check + narrow viewport
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  }

  function wantMobile(){
    if (preferDesktop) return false;
    if (preferMobile)  return true;
    const narrow = window.innerWidth < MOBILE_MAX_WIDTH;
    return isMobileUA() || narrow;
  }

  function onReady(){
    const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

    // Auto-redirect only for the root/desktop entry to the mobile landing
    if (path === '' || path === 'index.html' || path === 'index'){
      if (wantMobile() && location.pathname.toLowerCase().indexOf(mobileEntry.toLowerCase()) === -1){
        location.replace(mobileEntry + location.search + location.hash);
        return;
      }
    }

    // Wire up switches if present
    const toDesktop = document.querySelector('[data-switch="desktop"]');
    const toMobile  = document.querySelector('[data-switch="mobile"]');

    if (toDesktop){
      toDesktop.addEventListener('click', function(e){
        e.preventDefault();
        localStorage.setItem('preferDesktop', '1');
        localStorage.removeItem('preferMobile');
        const url = new URL(location.origin + '/' + desktopEntry);
        url.search = location.search;
        url.hash = location.hash;
        location.href = url.toString();
      });
    }

    if (toMobile){
      toMobile.addEventListener('click', function(e){
        e.preventDefault();
        localStorage.setItem('preferMobile', '1');
        localStorage.removeItem('preferDesktop');
        const url = new URL(location.origin + '/' + mobileEntry);
        url.search = location.search;
        url.hash = location.hash;
        location.href = url.toString();
      });
    }
  }

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }

  // Also listen to resizes to update a CSS var for optional responsive tweaks
  function setDeviceVar(){
    document.documentElement.style.setProperty('--device', wantMobile() ? 'mobile' : 'desktop');
  }
  setDeviceVar();
  window.addEventListener('resize', setDeviceVar);
})();
