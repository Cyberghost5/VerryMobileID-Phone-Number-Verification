(() => {
  'use strict';

  const STORAGE_KEY = 'verrymobileid_dojah_settings_v1';

  const DOJAH_BASE_URLS = {
    sandbox: 'https://sandbox.dojah.io',
    production: 'https://api.dojah.io',
  };

  // Curated realistic sample records for Demo Mode
  const DEMO_DIRECTORY = {
    '09011111111': {
      first_name: 'CHUKWUMA',
      middle_name: 'EMMANUEL',
      last_name: 'OKAFOR',
      gender: 'Male',
      nationality: 'NGA',
      date_of_birth: '1991-08-14',
      phone_number: '09011111111',
      msisdn: '2349011111111',
      customer: '9b2ac137-5360-4050-b412-4fa6728a31fb',
      avatarColors: ['#059669', '#065f46'],
    },
    '08034567890': {
      first_name: 'AMINA',
      middle_name: 'ZAINAB',
      last_name: 'IBRAHIM',
      gender: 'Female',
      nationality: 'NGA',
      date_of_birth: '1994-03-22',
      phone_number: '08034567890',
      msisdn: '2348034567890',
      customer: '4f81d902-1a4c-49d0-91e7-22bc901e74aa',
      avatarColors: ['#0284c7', '#075985'],
    },
    '08129876543': {
      first_name: 'BABATUNDE',
      middle_name: 'ADEWALE',
      last_name: 'OGUNLEYE',
      gender: 'Male',
      nationality: 'NGA',
      date_of_birth: '1988-11-05',
      phone_number: '08129876543',
      msisdn: '2348129876543',
      customer: 'c73e14b9-68aa-4e11-8d2f-8910a5e3c201',
      avatarColors: ['#7c3aed', '#4c1d95'],
    },
  };

  // Nigerian mobile prefix map (estimated; numbers may be ported via MNP)
  const CARRIER_PREFIXES = {
    MTN: [
      '0803', '0806', '0703', '0706', '0813', '0816', '0810', '0814',
      '0903', '0906', '0913', '0916', '0702', '0704',
    ],
    Airtel: [
      '0802', '0808', '0708', '0812', '0701', '0902', '0901', '0904',
      '0907', '0912', '0911',
    ],
    Glo: ['0805', '0807', '0705', '0815', '0811', '0905', '0915'],
    '9mobile': ['0809', '0818', '0817', '0909', '0908'],
  };

  // DOM References
  const dom = {
    dropdown: document.getElementById('apiDropdown'),
    dropdownTrigger: document.getElementById('apiDropdownTrigger'),
    dropdownPanel: document.getElementById('apiDropdownPanel'),
    closeDropdownBtn: document.getElementById('closeDropdownBtn'),
    modeBadge: document.getElementById('modeBadge'),
    modeBadgeText: document.getElementById('modeBadgeText'),

    settingsForm: document.getElementById('apiSettingsForm'),
    apiMode: document.getElementById('apiMode'),
    lookupTier: document.getElementById('lookupTier'),
    credentialsGroup: document.getElementById('credentialsGroup'),
    dojahAppId: document.getElementById('dojahAppId'),
    dojahSecretKey: document.getElementById('dojahSecretKey'),
    toggleSecretBtn: document.getElementById('toggleSecretBtn'),
    rememberKeys: document.getElementById('rememberKeys'),
    sandboxTip: document.getElementById('sandboxTip'),
    clearKeysBtn: document.getElementById('clearKeysBtn'),
    settingsSavedMsg: document.getElementById('settingsSavedMsg'),

    lookupForm: document.getElementById('lookupForm'),
    phoneInput: document.getElementById('phoneInput'),
    clearInputBtn: document.getElementById('clearInputBtn'),
    lookupBtn: document.getElementById('lookupBtn'),
    lookupBtnLabel: document.querySelector('#lookupBtn .btn-label'),
    lookupBtnSpinner: document.querySelector('#lookupBtn .btn-spinner'),
    samplePills: document.querySelectorAll('.sample-pill'),

    alertBox: document.getElementById('alertBox'),
    alertTitle: document.getElementById('alertTitle'),
    alertMessage: document.getElementById('alertMessage'),
    alertActions: document.getElementById('alertActions'),

    loadingCard: document.getElementById('loadingCard'),
    resultCard: document.getElementById('resultCard'),
    profilePhoto: document.getElementById('profilePhoto'),
    profileInitials: document.getElementById('profileInitials'),
    resultSourceBadge: document.getElementById('resultSourceBadge'),
    fullNameDisplay: document.getElementById('fullNameDisplay'),
    phoneSummaryDisplay: document.getElementById('phoneSummaryDisplay'),
    detailsGrid: document.getElementById('detailsGrid'),
    lookupTimestamp: document.getElementById('lookupTimestamp'),
    copyDetailsBtn: document.getElementById('copyDetailsBtn'),
    copyBtnText: document.getElementById('copyBtnText'),
    toggleJsonBtn: document.getElementById('toggleJsonBtn'),
    rawJsonDrawer: document.getElementById('rawJsonDrawer'),
    rawJsonCode: document.getElementById('rawJsonCode'),
  };

  // App State
  let settings = loadSettings();
  let lastResult = null;
  let savedMsgTimer = null;

  /* ---------------- Settings & Dropdown ---------------- */

  function loadSettings() {
    const defaults = {
      mode: 'sandbox',
      tier: 'advanced',
      appId: dom.dojahAppId.value.trim(),
      secretKey: dom.dojahSecretKey.value.trim(),
      remember: true,
    };

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        mode: ['demo', 'sandbox', 'production'].includes(parsed.mode) ? parsed.mode : defaults.mode,
        tier: ['basic', 'advanced'].includes(parsed.tier) ? parsed.tier : defaults.tier,
        appId: typeof parsed.appId === 'string' ? parsed.appId : '',
        secretKey: typeof parsed.secretKey === 'string' ? parsed.secretKey : '',
        remember: parsed.remember !== false,
      };
    } catch {
      return defaults;
    }
  }

  function persistSettings(nextSettings) {
    settings = { ...nextSettings };
    try {
      if (settings.remember) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      } else {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            mode: settings.mode,
            tier: settings.tier,
            appId: '',
            secretKey: '',
            remember: false,
          })
        );
      }
    } catch {
      // Ignore storage quota / private mode errors
    }
    syncSettingsUI();
  }

  function syncSettingsUI() {
    dom.apiMode.value = settings.mode;
    dom.lookupTier.value = settings.tier;
    dom.dojahAppId.value = settings.appId;
    dom.dojahSecretKey.value = settings.secretKey;
    dom.rememberKeys.checked = settings.remember;

    updateModeUI(settings.mode);
  }

  function updateDropdownModeFields(mode) {
    const isDemo = mode === 'demo';
    dom.credentialsGroup.classList.toggle('is-muted', isDemo);
    dom.sandboxTip.hidden = mode !== 'sandbox';
  }

  function updateModeUI(mode) {
    updateDropdownModeFields(mode);

    dom.modeBadge.className = `status-pill status-pill--${mode}`;
    const labels = {
      demo: 'Demo Mode',
      sandbox: 'Dojah Sandbox',
      production: 'Dojah Live',
    };
    dom.modeBadgeText.textContent = labels[mode] || 'Demo Mode';
  }

  function openDropdown() {
    syncSettingsUI();
    dom.dropdown.classList.add('is-open');
    dom.dropdownPanel.hidden = false;
    dom.dropdownTrigger.setAttribute('aria-expanded', 'true');
  }

  function closeDropdown() {
    dom.dropdown.classList.remove('is-open');
    dom.dropdownPanel.hidden = true;
    dom.dropdownTrigger.setAttribute('aria-expanded', 'false');
    syncSettingsUI();
  }

  function toggleDropdown() {
    if (dom.dropdownPanel.hidden) {
      openDropdown();
    } else {
      closeDropdown();
    }
  }

  function showSettingsFeedback(message) {
    dom.settingsSavedMsg.textContent = message;
    dom.settingsSavedMsg.hidden = false;
    clearTimeout(savedMsgTimer);
    savedMsgTimer = setTimeout(() => {
      dom.settingsSavedMsg.hidden = true;
    }, 2600);
  }

  /* ---------------- Phone Normalization ---------------- */

  function normalizeNigerianPhone(rawInput) {
    const digits = String(rawInput || '').replace(/\D/g, '');
    let local = '';

    if (digits.length === 11 && digits.startsWith('0')) {
      local = digits;
    } else if (digits.length === 13 && digits.startsWith('234')) {
      local = '0' + digits.slice(3);
    } else if (digits.length === 14 && digits.startsWith('2340')) {
      local = digits.slice(3);
    } else if (digits.length === 10 && /^[789]/.test(digits)) {
      local = '0' + digits;
    }

    const isValid = /^0[789][01]\d{8}$/.test(local);
    if (!isValid) {
      return { valid: false, local: '', msisdn: '', formatted: '' };
    }

    const msisdn = '234' + local.slice(1);
    const formatted = `+234 ${local.slice(1, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
    const carrier = detectCarrier(local);

    return { valid: true, local, msisdn, formatted, carrier };
  }

  function detectCarrier(localPhone) {
    const prefix = localPhone.slice(0, 4);
    for (const [carrier, prefixes] of Object.entries(CARRIER_PREFIXES)) {
      if (prefixes.includes(prefix)) return carrier;
    }
    return 'Nigerian GSM';
  }

  /* ---------------- Demo Data Generator ---------------- */

  function createDemoSvgPhoto(initials, [startColor, endColor]) {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${startColor}" />
            <stop offset="100%" stop-color="${endColor}" />
          </linearGradient>
        </defs>
        <rect width="160" height="160" fill="url(#g)" />
        <circle cx="80" cy="60" r="28" fill="rgba(255,255,255,0.2)" />
        <path d="M32 146c6-28 24-44 48-44s42 16 48 44" fill="rgba(255,255,255,0.2)" />
        <text x="80" y="92" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="42" fill="#ffffff">${initials}</text>
      </svg>
    `.trim();
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  }

  function buildDemoResponse(phoneInfo, tier) {
    let record = DEMO_DIRECTORY[phoneInfo.local];

    if (!record) {
      // Deterministic realistic fallback so any valid Nigerian number works in Demo Mode
      const firstNames = ['OLUWASEUN', 'CHIOMA', 'YUSUF', 'NGOZI', 'TOLA', 'SADIYA', 'IFEANYI', 'FOLASHADE'];
      const middleNames = ['ADEBAYO', 'CHINWE', 'BELLO', 'OKECHUKWU', 'FUNMILAYO', 'DANJUMA'];
      const lastNames = ['ADEYEMI', 'NWOSU', 'ABDULLAHI', 'BALA', 'EZE', 'AKINOLA', 'MUSA', 'OKONKWO'];
      const genders = ['Male', 'Female', 'Male', 'Female', 'Female', 'Female', 'Male', 'Female'];
      const palettes = [
        ['#059669', '#065f46'],
        ['#0284c7', '#075985'],
        ['#0d9488', '#115e59'],
        ['#4f46e5', '#312e81'],
      ];

      const seed = parseInt(phoneInfo.local.slice(-4), 10) || 1234;
      const idx = seed % firstNames.length;
      const year = 1982 + (seed % 20);
      const month = String((seed % 12) + 1).padStart(2, '0');
      const day = String((seed % 27) + 1).padStart(2, '0');

      record = {
        first_name: firstNames[idx],
        middle_name: middleNames[seed % middleNames.length],
        last_name: lastNames[(seed * 3) % lastNames.length],
        gender: genders[idx],
        nationality: 'NGA',
        date_of_birth: `${year}-${month}-${day}`,
        phone_number: phoneInfo.local,
        msisdn: phoneInfo.msisdn,
        customer: `demo-${phoneInfo.local.slice(1, 5)}-${phoneInfo.local.slice(5)}-4a1f-9c20`,
        avatarColors: palettes[seed % palettes.length],
      };
    }

    const initials = `${record.first_name[0] || ''}${record.last_name[0] || ''}`.toUpperCase();

    if (tier === 'basic') {
      return {
        entity: {
          first_name: record.first_name,
          middle_name: record.middle_name,
          last_name: record.last_name,
          gender: record.gender,
          nationality: record.nationality,
          date_of_birth: record.date_of_birth,
          msisdn: record.msisdn,
        },
      };
    }

    return {
      entity: {
        first_name: record.first_name,
        middle_name: record.middle_name,
        last_name: record.last_name,
        gender: record.gender,
        nationality: record.nationality,
        date_of_birth: record.date_of_birth,
        phone_number: record.phone_number,
        msisdn: record.msisdn,
        customer: record.customer,
        photo: createDemoSvgPhoto(initials, record.avatarColors),
      },
    };
  }

  /* ---------------- Dojah API Client ---------------- */

  async function queryDojah(phoneInfo) {
    if (settings.mode === 'demo') {
      await new Promise((resolve) => setTimeout(resolve, 650));
      return buildDemoResponse(phoneInfo, settings.tier);
    }

    if (!settings.appId.trim() || !settings.secretKey.trim()) {
      const err = new Error('Please enter your Dojah App ID and Secret Key in API Settings before running a live or sandbox lookup.');
      err.code = 'MISSING_CREDENTIALS';
      throw err;
    }

    const baseUrl = DOJAH_BASE_URLS[settings.mode];
    const endpoint =
      settings.tier === 'basic'
        ? '/api/v1/kyc/phone_number/basic'
        : '/api/v1/kyc/phone_number';

    const url = `${baseUrl}${endpoint}?phone_number=${encodeURIComponent(phoneInfo.local)}`;

    let response;
    try {
      response = await fetch(url, {
        method: 'GET',
        headers: {
          AppId: settings.appId.trim(),
          Authorization: settings.secretKey.trim(),
          Accept: 'application/json',
        },
      });
    } catch {
      const err = new Error(
        `Could not reach ${baseUrl} directly from the browser. This is usually caused by Dojah's CORS policy blocking direct browser requests (or a network disconnection). You can switch to Demo Mode to preview the UI, or route requests through a backend proxy for production.`
      );
      err.code = 'NETWORK_OR_CORS';
      throw err;
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok) {
      const apiMsg = payload?.error || payload?.message || '';
      const friendlyByStatus = {
        400: 'Invalid request or phone number format rejected by Dojah.',
        401: 'Authentication failed. Check your Dojah App ID and Secret Key in API Settings (ensure you did not add "Bearer").',
        402: 'Insufficient Dojah wallet balance. Top up your Dojah wallet to run this lookup.',
        404: 'No identity record was found for this phone number.',
        424: 'Upstream telecom/identity database is temporarily unavailable. Please try again shortly.',
        429: 'Too many requests. Please wait a moment before trying again.',
      };

      const err = new Error(friendlyByStatus[response.status] || apiMsg || `Dojah returned HTTP ${response.status}.`);
      err.code = `HTTP_${response.status}`;
      err.details = apiMsg;
      throw err;
    }

    return payload;
  }

  /* ---------------- Rendering Helpers ---------------- */

  function setLoading(isLoading) {
    dom.lookupBtn.disabled = isLoading;
    dom.lookupBtnLabel.textContent = isLoading ? 'Looking up...' : 'Lookup Details';
    dom.lookupBtnSpinner.hidden = !isLoading;

    dom.loadingCard.hidden = !isLoading;
    if (isLoading) {
      dom.resultCard.hidden = true;
      hideAlert();
    }
  }

  function showAlert(title, message, options = {}) {
    dom.alertTitle.textContent = title;
    dom.alertMessage.textContent = message;
    dom.alertBox.className = options.warning ? 'alert alert--warning' : 'alert';

    dom.alertActions.innerHTML = '';
    if (Array.isArray(options.actions) && options.actions.length > 0) {
      options.actions.forEach((act) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = act.primary ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
        btn.textContent = act.label;
        btn.addEventListener('click', act.onClick);
        dom.alertActions.appendChild(btn);
      });
      dom.alertActions.hidden = false;
    } else {
      dom.alertActions.hidden = true;
    }

    dom.alertBox.hidden = false;
  }

  function hideAlert() {
    dom.alertBox.hidden = true;
  }

  function formatImageSrc(rawPhoto) {
    if (!rawPhoto || typeof rawPhoto !== 'string') return '';
    const trimmed = rawPhoto.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('data:image/') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return trimmed;
    }
    if (trimmed.startsWith('iVBOR')) return `data:image/png;base64,${trimmed}`;
    if (trimmed.startsWith('UklGR')) return `data:image/webp;base64,${trimmed}`;
    return `data:image/jpeg;base64,${trimmed}`;
  }

  function formatGender(val) {
    if (!val) return '—';
    const upper = String(val).trim().toUpperCase();
    if (upper === 'M' || upper === 'MALE') return 'Male';
    if (upper === 'F' || upper === 'FEMALE') return 'Female';
    return String(val);
  }

  function formatDateAndAge(dobStr) {
    if (!dobStr) return { formatted: '—', ageText: '' };
    const date = new Date(dobStr);
    if (Number.isNaN(date.getTime())) {
      return { formatted: String(dobStr), ageText: '' };
    }

    const formatted = date.toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const today = new Date();
    let age = today.getFullYear() - date.getFullYear();
    const monthDiff = today.getMonth() - date.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) {
      age--;
    }

    return {
      formatted,
      ageText: age > 0 && age < 130 ? `${age} years old` : '',
    };
  }

  function formatTitleCase(str) {
    if (!str) return '';
    return String(str)
      .trim()
      .toLowerCase()
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  function formatFieldLabel(key) {
    return key
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  function renderResult(payload, phoneInfo) {
    const entity = payload?.entity || payload?.data || payload || {};
    lastResult = { payload, entity, phoneInfo };

    const first = entity.first_name || entity.firstName || '';
    const middle = entity.middle_name || entity.middleName || '';
    const last = entity.last_name || entity.lastName || '';
    const fullName = [first, middle, last].filter(Boolean).map(formatTitleCase).join(' ') || 'Unknown Customer';

    const initials =
      `${(first[0] || '').toUpperCase()}${(last[0] || middle[0] || '').toUpperCase()}` || 'ID';

    // Photo or Initials
    const photoSrc = formatImageSrc(entity.photo || entity.image);
    if (photoSrc) {
      dom.profilePhoto.src = photoSrc;
      dom.profilePhoto.hidden = false;
      dom.profileInitials.hidden = true;
      dom.profilePhoto.onerror = () => {
        dom.profilePhoto.hidden = true;
        dom.profileInitials.textContent = initials;
        dom.profileInitials.hidden = false;
      };
    } else {
      dom.profilePhoto.hidden = true;
      dom.profilePhoto.removeAttribute('src');
      dom.profileInitials.textContent = initials;
      dom.profileInitials.hidden = false;
    }

    // Header details
    const modeLabel =
      settings.mode === 'demo'
        ? 'Demo'
        : settings.mode === 'sandbox'
        ? 'Dojah Sandbox'
        : 'Dojah Live';
    const tierLabel = settings.tier === 'basic' ? 'Basic' : 'Advanced';

    dom.resultSourceBadge.textContent = `${modeLabel} · ${tierLabel}`;
    dom.fullNameDisplay.textContent = fullName;
    dom.phoneSummaryDisplay.textContent = `${phoneInfo.formatted}  ·  ${phoneInfo.carrier}`;

    // Build structured detail fields
    const dob = formatDateAndAge(entity.date_of_birth || entity.dob);
    const items = [
      { label: 'First Name', value: formatTitleCase(first) || '—' },
      { label: 'Middle Name', value: formatTitleCase(middle) || '—' },
      { label: 'Last Name', value: formatTitleCase(last) || '—' },
      { label: 'Gender', value: formatGender(entity.gender) },
      { label: 'Date of Birth', value: dob.formatted, sub: dob.ageText },
      { label: 'Nationality', value: entity.nationality || 'Nigerian (NGA)' },
      {
        label: 'Local Number',
        value: entity.phone_number || phoneInfo.local,
        mono: true,
      },
      {
        label: 'MSISDN',
        value: entity.msisdn || phoneInfo.msisdn,
        mono: true,
      },
      {
        label: 'Network (Prefix)',
        value: phoneInfo.carrier,
        sub: 'Estimated from prefix',
      },
    ];

    // Include any extra scalar fields Dojah may return (e.g. email, address, nin, etc.)
    const handledKeys = new Set([
      'first_name', 'firstName', 'middle_name', 'middleName', 'last_name', 'lastName',
      'gender', 'date_of_birth', 'dob', 'nationality', 'phone_number', 'msisdn',
      'customer', 'photo', 'image',
    ]);

    Object.entries(entity).forEach(([key, value]) => {
      if (handledKeys.has(key) || value === null || value === undefined || value === '') return;
      if (typeof value === 'object') return;
      items.push({
        label: formatFieldLabel(key),
        value: String(value),
      });
    });

    dom.detailsGrid.innerHTML = '';
    items.forEach((item) => {
      const cell = document.createElement('div');
      cell.className = 'detail-item';

      const labelEl = document.createElement('span');
      labelEl.className = 'detail-label';
      labelEl.textContent = item.label;

      const valueEl = document.createElement('span');
      valueEl.className = item.mono ? 'detail-value detail-value--mono' : 'detail-value';
      valueEl.textContent = item.value;

      cell.appendChild(labelEl);
      cell.appendChild(valueEl);

      if (item.sub) {
        const subEl = document.createElement('span');
        subEl.className = 'detail-sub';
        subEl.textContent = item.sub;
        cell.appendChild(subEl);
      }

      dom.detailsGrid.appendChild(cell);
    });

    // Timestamp & raw JSON (truncate massive base64 strings for readability)
    dom.lookupTimestamp.textContent = `Looked up at ${new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })}`;

    const sanitizedForPreview = JSON.parse(JSON.stringify(payload));
    if (sanitizedForPreview?.entity?.photo && sanitizedForPreview.entity.photo.length > 120) {
      sanitizedForPreview.entity.photo =
        sanitizedForPreview.entity.photo.slice(0, 64) + '... [base64 image truncated]';
    }
    dom.rawJsonCode.textContent = JSON.stringify(sanitizedForPreview, null, 2);
    dom.rawJsonDrawer.hidden = true;
    dom.toggleJsonBtn.setAttribute('aria-expanded', 'false');
    dom.toggleJsonBtn.textContent = 'View Raw JSON';

    dom.resultCard.hidden = false;
  }

  /* ---------------- Event Handlers ---------------- */

  async function handleLookup(event) {
    if (event) event.preventDefault();

    const phoneInfo = normalizeNigerianPhone(dom.phoneInput.value);
    if (!phoneInfo.valid) {
      dom.resultCard.hidden = true;
      showAlert(
        'Invalid Nigerian Phone Number',
        'Please enter a valid 11-digit Nigerian mobile number (e.g. 08031234567, 09011111111, or +2348031234567).',
        { warning: true }
      );
      dom.phoneInput.focus();
      return;
    }

    setLoading(true);
    try {
      const data = await queryDojah(phoneInfo);
      renderResult(data, phoneInfo);
    } catch (err) {
      dom.resultCard.hidden = true;

      if (err.code === 'MISSING_CREDENTIALS') {
        showAlert('API Keys Required', err.message, {
          warning: true,
          actions: [
            {
              label: 'Open API Settings',
              primary: true,
              onClick: () => openDropdown(),
            },
            {
              label: 'Switch to Demo Mode',
              onClick: () => {
                persistSettings({ ...settings, mode: 'demo' });
                hideAlert();
                handleLookup();
              },
            },
          ],
        });
      } else if (err.code === 'NETWORK_OR_CORS') {
        showAlert('Direct Browser Request Blocked (CORS / Network)', err.message, {
          warning: true,
          actions: [
            {
              label: 'Try in Demo Mode',
              primary: true,
              onClick: () => {
                persistSettings({ ...settings, mode: 'demo' });
                hideAlert();
                handleLookup();
              },
            },
            {
              label: 'Open API Settings',
              onClick: () => openDropdown(),
            },
          ],
        });
      } else {
        showAlert('Lookup Failed', err.message, {
          actions:
            err.code === 'HTTP_401'
              ? [{ label: 'Check API Keys', primary: true, onClick: () => openDropdown() }]
              : [],
        });
      }
    } finally {
      setLoading(false);
    }
  }

  // Dropdown toggle & outside click
  dom.dropdownTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleDropdown();
  });

  dom.closeDropdownBtn.addEventListener('click', closeDropdown);

  document.addEventListener('click', (e) => {
    if (!dom.dropdownPanel.hidden && !dom.dropdown.contains(e.target)) {
      closeDropdown();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !dom.dropdownPanel.hidden) {
      closeDropdown();
      dom.dropdownTrigger.focus();
    }
  });

  // Live preview of credential fields inside dropdown
  dom.apiMode.addEventListener('change', () => {
    updateDropdownModeFields(dom.apiMode.value);
  });

  // Secret key visibility toggle
  dom.toggleSecretBtn.addEventListener('click', () => {
    const isPassword = dom.dojahSecretKey.type === 'password';
    dom.dojahSecretKey.type = isPassword ? 'text' : 'password';
  });

  // Save API settings
  dom.settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    persistSettings({
      mode: dom.apiMode.value,
      tier: dom.lookupTier.value,
      appId: dom.dojahAppId.value.trim(),
      secretKey: dom.dojahSecretKey.value.trim(),
      remember: dom.rememberKeys.checked,
    });
    hideAlert();
    showSettingsFeedback('Settings saved!');
  });

  // Clear / Reset API settings
  dom.clearKeysBtn.addEventListener('click', () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    persistSettings({
      mode: 'demo',
      tier: 'advanced',
      appId: '',
      secretKey: '',
      remember: true,
    });
    showSettingsFeedback('Reset to Demo Mode & keys cleared.');
  });

  // Lookup form
  dom.lookupForm.addEventListener('submit', handleLookup);

  dom.phoneInput.addEventListener('input', () => {
    dom.clearInputBtn.hidden = dom.phoneInput.value.length === 0;
  });

  dom.clearInputBtn.addEventListener('click', () => {
    dom.phoneInput.value = '';
    dom.clearInputBtn.hidden = true;
    dom.phoneInput.focus();
  });

  // Quick sample pills
  dom.samplePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      dom.phoneInput.value = pill.dataset.phone || '';
      dom.clearInputBtn.hidden = false;
      handleLookup();
    });
  });

  // Copy details button
  dom.copyDetailsBtn.addEventListener('click', async () => {
    if (!lastResult) return;
    const { entity, phoneInfo } = lastResult;
    const summary = [
      `Name: ${dom.fullNameDisplay.textContent}`,
      `Phone: ${phoneInfo.formatted} (${phoneInfo.local})`,
      `MSISDN: ${entity.msisdn || phoneInfo.msisdn}`,
      `Gender: ${formatGender(entity.gender)}`,
      `DOB: ${entity.date_of_birth || entity.dob || 'N/A'}`,
      `Nationality: ${entity.nationality || 'NGA'}`,
      `Network: ${phoneInfo.carrier}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      dom.copyBtnText.textContent = 'Copied!';
      setTimeout(() => {
        dom.copyBtnText.textContent = 'Copy Details';
      }, 1800);
    } catch {
      dom.copyBtnText.textContent = 'Copy failed';
      setTimeout(() => {
        dom.copyBtnText.textContent = 'Copy Details';
      }, 1800);
    }
  });

  // Raw JSON toggle
  dom.toggleJsonBtn.addEventListener('click', () => {
    const willOpen = dom.rawJsonDrawer.hidden;
    dom.rawJsonDrawer.hidden = !willOpen;
    dom.toggleJsonBtn.setAttribute('aria-expanded', String(willOpen));
    dom.toggleJsonBtn.textContent = willOpen ? 'Hide Raw JSON' : 'View Raw JSON';
  });

  // Initialize UI
  syncSettingsUI();
})();
