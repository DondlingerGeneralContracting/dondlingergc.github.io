window.dgcBridge = {
  _chatTtlMs: 2 * 60 * 60 * 1000, // 2-hour sliding session TTL
  getOrCreateChatSession: function () {
    const now = Date.now();
    let sid = localStorage.getItem('dgc_chat_sid');
    const lastActive = parseInt(localStorage.getItem('dgc_chat_last_active') || '0', 10);
    if (!sid || !lastActive || (now - lastActive) > this._chatTtlMs) {
      sid = 'sid_' + now.toString(36) + '_' + Math.random().toString(36).substring(2, 6);
      localStorage.setItem('dgc_chat_sid', sid);
      localStorage.setItem('dgc_chat_last_active', String(now));
      localStorage.removeItem('dgc_chat_contact');
      localStorage.removeItem('dgc_chat_has_sent');
    }
    return sid;
  },
  touchChatSession: function () {
    localStorage.setItem('dgc_chat_last_active', String(Date.now()));
  },
  resetChatSession: function () {
    const now = Date.now();
    const sid = 'sid_' + now.toString(36) + '_' + Math.random().toString(36).substring(2, 6);
    localStorage.setItem('dgc_chat_sid', sid);
    localStorage.setItem('dgc_chat_last_active', String(now));
    localStorage.removeItem('dgc_chat_contact');
    localStorage.removeItem('dgc_chat_has_sent');
    return sid;
  },
  getChatContact: function () {
    return localStorage.getItem('dgc_chat_contact') || '';
  },
  setChatContact: function (val) {
    const clean = (val || '').trim();
    if (clean) {
      localStorage.setItem('dgc_chat_contact', clean);
    } else {
      localStorage.removeItem('dgc_chat_contact');
    }
  },
  getChatHasSent: function () {
    return localStorage.getItem('dgc_chat_has_sent') === '1';
  },
  setChatHasSent: function (flag) {
    if (flag) {
      localStorage.setItem('dgc_chat_has_sent', '1');
    } else {
      localStorage.removeItem('dgc_chat_has_sent');
    }
  },
  getLocationHash: function () {
    return window.location.hash || '';
  },
  scrollToElement: function (id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  scrollChatBottom: function () {
    const el = document.getElementById('chat-messages-container');
    if (el) el.scrollTop = el.scrollHeight;
  },
  previewPhotos: function (input) {
    const rail = document.getElementById('photo-preview-rail');
    if (!rail) return;
    rail.innerHTML = '';
    const files = Array.from((input && input.files) || []).slice(0, 3);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = ev => {
        const img = document.createElement('img');
        img.src = ev.target.result;
        img.style.width = '56px';
        img.style.height = '56px';
        img.style.objectFit = 'cover';
        img.style.borderRadius = '6px';
        img.style.border = '1px solid #22c55e';
        rail.appendChild(img);
      };
      reader.readAsDataURL(file);
    });
  },
  clearPhotoInput: function () {
    const input = document.getElementById('leadPhotoInput');
    if (input) input.value = '';
    const rail = document.getElementById('photo-preview-rail');
    if (rail) rail.innerHTML = '';
  },
  submitLeadForm: async function (name, contact, city, service, notes) {
    try {
      const formData = new FormData();
      formData.append('lead_type', 'client');
      formData.append('origin', 'dondlingergc.com (Unified v6.0)');
      formData.append('name', name);
      formData.append('contact', contact);
      formData.append('city', city);
      formData.append('service', service);
      formData.append('notes', notes);

      const input = document.getElementById('leadPhotoInput');
      const files = Array.from((input && input.files) || []).slice(0, 3);
      files.forEach((file, idx) => {
        formData.append('photo_' + idx, file, file.name);
      });

      const res = await fetch('/api/dispatch', { method: 'POST', body: formData });
      if (!res.ok) {
        return { ok: false, error: 'HTTP ' + res.status };
      }
      const data = await res.json().catch(() => ({}));
      return { ok: true, lead_id: data.lead_id || null };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'Network error' };
    }
  }
};

(function () {
  if (!('serviceWorker' in navigator)) return;
  var ctrl = navigator.serviceWorker.controller;
  var wasLegacyCtrl = false;
  try {
    wasLegacyCtrl = !!(ctrl && new URL(ctrl.scriptURL).pathname === '/service-worker.js');
  } catch (_) {}

  navigator.serviceWorker.getRegistrations().then(function (regs) {
    var jobs = [];
    regs.forEach(function (reg) {
      var workers = [reg.active, reg.waiting, reg.installing];
      var isLegacyRootSw = workers.some(function (w) {
        if (!w || !w.scriptURL) return false;
        try { return new URL(w.scriptURL).pathname === '/service-worker.js'; } catch (_) { return false; }
      });
      if (isLegacyRootSw) {
        jobs.push(reg.unregister());
      }
    });
    if ('caches' in window) {
      jobs.push(caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (k) {
          return k.indexOf('offline-cache-') === 0;
        }).map(function (k) { return caches.delete(k); }));
      }));
    }
    return Promise.all(jobs);
  }).then(function () {
    if (wasLegacyCtrl && !sessionStorage.getItem('dgc_sw_cleared')) {
      sessionStorage.setItem('dgc_sw_cleared', '1');
      location.reload();
    }
  }).catch(function () {});
})();
