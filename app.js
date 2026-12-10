(() => {
  'use strict';

  const STORAGE_KEY = 'verrymobileid_dojah_settings_v1';
  const VERRY_ENDPOINT = 'https://api.verrymobileid.africa/v1/verify-number';

  const DOJAH_BASE_URLS = {
    sandbox: 'https://sandbox.dojah.io',
    production: 'https://api.dojah.io',
  };

  // Curated realistic sample records for Demo Mode (no hardcoded API keys anywhere)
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
    },
    '08052345678': {
      first_name: 'BABATUNDE',
      middle_name: 'ADEWALE',
      last_name: 'OGUNLEYE',
      gender: 'Male',
      nationality: 'NGA',
      date_of_birth: '1988-11-05',
      phone_number: '08052345678',
      msisdn: '2348052345678',
    },
    '08098765432': {
      first_name: 'CHIOMA',
      middle_name: 'NGOZI',
      last_name: 'NWOSU',
      gender: 'Female',
      nationality: 'NGA',
      date_of_birth: '1993-06-19',
      phone_number: '08098765432',
      msisdn: '2348098765432',
    },
  };

  // Nigerian telecom prefix table (covers 070, 080, 081, 090, 091 ranges)
  const CARRIER_PREFIXES = {
    MTN: [
      '0803', '0806', '0703', '0706', '0813', '0816', '0810', '0814',
      '0903', '0906', '0913', '0916', '0702', '0704', '0707',
    ],
    Airtel: [
      '0802', '0808', '0708', '0812', '0701', '0902', '0901', '0904',
      '0907', '0912', '0911',
    ],
    Glo: ['0805', '0807', '0705', '0815', '0811', '0905', '0915'],
    '9mobile': ['0809', '0818', '0817', '0909', '0908'],
  };

  const dom = {
    // Navbar & Settings Modal
    modeBadge: document.getElementById('modeBadge'),
    modeBadgeText: document.getElementById('modeBadgeText'),
    openSettingsBtn: document.getElementById('openSettingsBtn'),
    inspectorSettingsLink: document.getElementById('inspectorSettingsLink'),
    modal: document.getElementById('apiSettingsModal'),
    closeModalBtn: document.getElementById('closeModalBtn'),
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

    // Smartphone Bank Simulator
    phoneClock: document.getElementById('phoneClock'),
    walletBalanceDisplay: document.getElementById('walletBalanceDisplay'),
    checkoutView: document.getElementById('checkoutView'),
    receiptView: document.getElementById('receiptView'),

    tabAirtime: document.getElementById('tabAirtime'),
    tabData: document.getElementById('tabData'),
    simulatorForm: document.getElementById('simulatorForm'),
    phoneInput: document.getElementById('phoneInput'),
    clearInputBtn: document.getElementById('clearInputBtn'),
    networkPill: document.getElementById('networkPill'),
    networkPillText: document.getElementById('networkPillText'),
    testChips: document.querySelectorAll('.test-chip'),

    enquiryIdle: document.getElementById('enquiryIdle'),
    verifyRecipientBtn: document.getElementById('verifyRecipientBtn'),
    enquiryLoading: document.getElementById('enquiryLoading'),
    verifiedCard: document.getElementById('verifiedCard'),
    verifiedPhoto: document.getElementById('verifiedPhoto'),
    verifiedInitials: document.getElementById('verifiedInitials'),
    verifiedFullName: document.getElementById('verifiedFullName'),
    verifiedMeta: document.getElementById('verifiedMeta'),
    reverifyBtn: document.getElementById('reverifyBtn'),
    enquiryError: document.getElementById('enquiryError'),
    enquiryErrorTitle: document.getElementById('enquiryErrorTitle'),
    enquiryErrorMsg: document.getElementById('enquiryErrorMsg'),
    enquiryErrorActions: document.getElementById('enquiryErrorActions'),

    amountSelectorLabel: document.getElementById('amountSelectorLabel'),
    selectedSummaryTag: document.getElementById('selectedSummaryTag'),
    airtimeOptions: document.getElementById('airtimeOptions'),
    dataOptions: document.getElementById('dataOptions'),
    confirmPayBtn: document.getElementById('confirmPayBtn'),
    confirmPayLabel: document.getElementById('confirmPayLabel'),

    // Simulated Receipt View
    receiptSubtitle: document.getElementById('receiptSubtitle'),
    receiptAmount: document.getElementById('receiptAmount'),
    receiptName: document.getElementById('receiptName'),
    receiptPhone: document.getElementById('receiptPhone'),
    receiptNetwork: document.getElementById('receiptNetwork'),
    receiptProduct: document.getElementById('receiptProduct'),
    receiptRef: document.getElementById('receiptRef'),
    receiptTime: document.getElementById('receiptTime'),
    newTransactionBtn: document.getElementById('newTransactionBtn'),

    // Right Column: B2B API Live Inspector
    inspectorHttpBadge: document.getElementById('inspectorHttpBadge'),
    inspectorLatency: document.getElementById('inspectorLatency'),
    tabLiveResponse: document.getElementById('tabLiveResponse'),
    tabSampleRequest: document.getElementById('tabSampleRequest'),
    panelLiveResponse: document.getElementById('panelLiveResponse'),
    panelSampleRequest: document.getElementById('panelSampleRequest'),
    liveResponseCode: document.getElementById('liveResponseCode'),
    sampleRequestCode: document.getElementById('sampleRequestCode'),
    copyInspectorBtn: document.getElementById('copyInspectorBtn'),
    copyInspectorText: document.getElementById('copyInspectorText'),
    inspectorProviderMeta: document.getElementById('inspectorProviderMeta'),
  };

  // Application State
  let settings = loadSettings();
  let walletBalance = 248500;
  let txnType = 'airtime'; // 'airtime' | 'data'
  let selectedAirtime = { amount: 1000, label: '₦1,000 Airtime' };
  let selectedData = { amount: 2000, bundle: '3GB', label: '3GB Monthly Plan' };

  let verifiedRecipient = null; // { fullName, initials, photoSrc, phoneInfo, entity, normalizedResponse }
  let lastVerifiedKey = '';
  let activeInspectorPanel = 'response'; // 'response' | 'request'
  let currentRawJson = '';
  let currentRawCurl = '';

  let autoLookupTimer = null;
  let requestSeq = 0;
  let savedMsgTimer = null;

  /* ---------------- Settings & LocalStorage (Zero Hardcoded Keys) ---------------- */

  function loadSettings() {
    const defaults = {
      mode: 'demo',
      tier: 'advanced',
      appId: '',
      secretKey: '',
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
      // Ignore private browsing / storage quota errors
    }
    syncSettingsUI();
  }

  function syncSettingsUI() {
    dom.apiMode.value = settings.mode;
    dom.lookupTier.value = settings.tier;
    dom.dojahAppId.value = settings.appId;
    dom.dojahSecretKey.value = settings.secretKey;
    dom.rememberKeys.checked = settings.remember;

    updateModalModeFields(settings.mode);
    updateNavbarModeBadge(settings.mode);
    updateInspectorMeta();
  }

  function updateModalModeFields(mode) {
    dom.credentialsGroup.classList.toggle('is-muted', mode === 'demo');
    dom.sandboxTip.hidden = mode !== 'sandbox';
  }

  function updateNavbarModeBadge(mode) {
    dom.modeBadge.className = `status-pill status-pill--${mode}`;
    const labels = {
      demo: 'Demo Mode',
      sandbox: 'Dojah Sandbox',
      production: 'Dojah Live',
    };
    dom.modeBadgeText.textContent = labels[mode] || 'Demo Mode';
  }

  function updateInspectorMeta() {
    const modeLabel =
      settings.mode === 'demo'
        ? 'Demo Mode'
        : settings.mode === 'sandbox'
        ? 'Dojah Sandbox'
        : 'Dojah Live Production';
    const tierLabel = settings.tier === 'basic' ? 'Basic Tier' : 'Advanced Tier';
    dom.inspectorProviderMeta.textContent = `Source: ${modeLabel} · ${tierLabel}`;
  }

  function openSettingsModal() {
    syncSettingsUI();
    dom.modal.hidden = false;
    document.body.classList.add('modal-open');
    dom.apiMode.focus();
  }

  function closeSettingsModal() {
    dom.modal.hidden = true;
    document.body.classList.remove('modal-open');
    dom.settingsSavedMsg.hidden = true;
    syncSettingsUI();
  }

  function showSettingsFeedback(message) {
    dom.settingsSavedMsg.textContent = message;
    dom.settingsSavedMsg.hidden = false;
    clearTimeout(savedMsgTimer);
    savedMsgTimer = setTimeout(() => {
      dom.settingsSavedMsg.hidden = true;
    }, 2600);
  }

  /* ---------------- Phone Normalization & Live Carrier Detection ---------------- */

  function extractPartialLocalDigits(rawInput) {
    const digits = String(rawInput || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('2340')) return digits.slice(3);
    if (digits.startsWith('234')) return '0' + digits.slice(3);
    if (/^[789]/.test(digits)) return '0' + digits;
    return digits;
  }

  function detectCarrierFromPrefix(localDigits) {
    if (!localDigits || localDigits.length < 4) return null;
    const prefix = localDigits.slice(0, 4);
    for (const [carrier, prefixes] of Object.entries(CARRIER_PREFIXES)) {
      if (prefixes.includes(prefix)) return carrier;
    }
    if (/^0[789][01]\d/.test(prefix)) return 'Nigerian GSM';
    return null;
  }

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
      return { valid: false, local: '', msisdn: '', formatted: '', carrier: '' };
    }

    const msisdn = '234' + local.slice(1);
    const formatted = `+234 ${local.slice(1, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
    const carrier = detectCarrierFromPrefix(local) || 'Nigerian GSM';

    return { valid: true, local, msisdn, formatted, carrier };
  }

  function updateNetworkPill(rawInput) {
    const partialLocal = extractPartialLocalDigits(rawInput);
    const carrier = detectCarrierFromPrefix(partialLocal);

    if (!carrier) {
      dom.networkPill.hidden = true;
      return null;
    }

    const slugMap = {
      MTN: 'mtn',
      Airtel: 'airtel',
      Glo: 'glo',
      '9mobile': '9mobile',
    };
    const slug = slugMap[carrier] || 'other';
    dom.networkPill.className = `network-pill network-pill--${slug}`;
    dom.networkPillText.textContent = carrier;
    dom.networkPill.hidden = false;
    return carrier;
  }

  /* ---------------- Demo Mode Data Generator ---------------- */

  function buildDemoResponse(phoneInfo, tier) {
    let record = DEMO_DIRECTORY[phoneInfo.local];

    if (!record) {
      const firstNames = ['OLUWASEUN', 'CHIOMA', 'YUSUF', 'NGOZI', 'TOLA', 'SADIYA', 'IFEANYI', 'FOLASHADE'];
      const middleNames = ['ADEBAYO', 'CHINWE', 'BELLO', 'OKECHUKWU', 'FUNMILAYO', 'DANJUMA'];
      const lastNames = ['ADEYEMI', 'NWOSU', 'ABDULLAHI', 'BALA', 'EZE', 'AKINOLA', 'MUSA', 'OKONKWO'];
      const genders = ['Male', 'Female', 'Male', 'Female', 'Female', 'Female', 'Male', 'Female'];

      const seed = parseInt(phoneInfo.local.slice(-4), 10) || 1234;
      const idx = seed % firstNames.length;
      const year = 1984 + (seed % 18);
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
      };
    }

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
      },
    };
  }

  /* ---------------- Dojah API Integration (Preserved) ---------------- */

  async function queryDojah(phoneInfo) {
    if (settings.mode === 'demo') {
      await new Promise((resolve) => setTimeout(resolve, 480));
      return buildDemoResponse(phoneInfo, settings.tier);
    }

    if (!settings.appId.trim() || !settings.secretKey.trim()) {
      const err = new Error(
        'Enter your Dojah App ID and Secret Key in API Settings to run a Sandbox or Live lookup.'
      );
      err.code = 'MISSING_CREDENTIALS';
      err.httpStatus = 401;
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
        `Could not reach ${baseUrl} directly from the browser (CORS or network error). Switch to Demo Mode to present without a proxy, or verify your connection.`
      );
      err.code = 'NETWORK_OR_CORS';
      err.httpStatus = 502;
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
        400: 'Invalid phone number format rejected by Dojah.',
        401: 'Authentication failed. Check your Dojah App ID and Secret Key in API Settings (do not include "Bearer").',
        402: 'Insufficient Dojah wallet balance. Top up your wallet to run this lookup.',
        404: 'No registered subscriber record found for this phone number.',
        424: 'Upstream telecom/identity database is temporarily unavailable. Please retry shortly.',
        429: 'Rate limit exceeded. Wait a moment before retrying.',
      };

      const err = new Error(friendlyByStatus[response.status] || apiMsg || `Upstream API returned HTTP ${response.status}.`);
      err.code = `HTTP_${response.status}`;
      err.httpStatus = response.status;
      err.details = apiMsg;
      throw err;
    }

    return payload;
  }

  /* ---------------- Formatting Helpers ---------------- */

  function formatTitleCase(str) {
    if (!str) return '';
    return String(str)
      .trim()
      .toLowerCase()
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  function formatGender(val) {
    if (!val) return null;
    const upper = String(val).trim().toUpperCase();
    if (upper === 'M' || upper === 'MALE') return 'Male';
    if (upper === 'F' || upper === 'FEMALE') return 'Female';
    return String(val);
  }

  function formatNaira(amount) {
    return `₦${Number(amount).toLocaleString('en-NG')}`;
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

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function highlightJson(obj) {
    const raw = JSON.stringify(obj, null, 2);
    const escaped = escapeHtml(raw);
    const highlighted = escaped.replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
      (match) => {
        if (/^"/.test(match)) {
          if (/:$/.test(match)) {
            return `<span class="tok-key">${match}</span>`;
          }
          return `<span class="tok-str">${match}</span>`;
        }
        if (/true|false|null/.test(match)) {
          return `<span class="tok-bool">${match}</span>`;
        }
        return `<span class="tok-num">${match}</span>`;
      }
    );
    return { raw, highlighted };
  }

  function buildSampleCurl(phoneStr, carrierHint) {
    const cleanPhone = phoneStr || '09011111111';
    const bodyObj = {
      phone_number: cleanPhone,
      country_code: 'NG',
      network_hint: carrierHint || 'Airtel',
      channel: txnType === 'data' ? 'mobile_data_purchase' : 'mobile_airtime_purchase',
    };
    const jsonBody = JSON.stringify(bodyObj, null, 2);

    const raw = [
      `curl --request POST "${VERRY_ENDPOINT}" \\`,
      `  --header "Content-Type: application/json" \\`,
      `  --header "Accept: application/json" \\`,
      `  --header "x-api-key: vry_live_••••••••••••••••••••••••" \\`,
      `  --data '${jsonBody}'`,
    ].join('\n');

    const highlighted = [
      `<span class="tok-cmd">curl</span> <span class="tok-flag">--request</span> POST <span class="tok-str">"${VERRY_ENDPOINT}"</span> \\`,
      `  <span class="tok-flag">--header</span> <span class="tok-str">"Content-Type: application/json"</span> \\`,
      `  <span class="tok-flag">--header</span> <span class="tok-str">"Accept: application/json"</span> \\`,
      `  <span class="tok-flag">--header</span> <span class="tok-str">"x-api-key: vry_live_••••••••••••••••••••••••"</span> \\`,
      `  <span class="tok-flag">--data</span> '${highlightJson(bodyObj).highlighted}'`,
    ].join('\n');

    return { raw, highlighted };
  }

  /* ---------------- B2B API Live Inspector Rendering ---------------- */

  function refreshSampleRequestCode() {
    const normalized = normalizeNigerianPhone(dom.phoneInput.value);
    const partial = extractPartialLocalDigits(dom.phoneInput.value);
    const displayPhone = normalized.valid ? normalized.local : partial || '09011111111';
    const carrier = normalized.valid
      ? normalized.carrier
      : detectCarrierFromPrefix(partial) || 'Airtel';

    const curl = buildSampleCurl(displayPhone, carrier);
    currentRawCurl = curl.raw;
    dom.sampleRequestCode.innerHTML = curl.highlighted;
  }

  function renderInspectorIdle() {
    const samplePayload = {
      status: 'ready',
      message: 'Enter a Nigerian phone number in the simulator to view live Name Enquiry JSON.',
      endpoint: VERRY_ENDPOINT,
      sample_response: {
        verified: true,
        data: {
          full_name: 'Chukwuma Emmanuel Okafor',
          phone_number: '09011111111',
          msisdn: '2349011111111',
          network: 'Airtel',
          verified_by: 'VERRY Mobile ID Limited',
        },
      },
    };
    const { raw, highlighted } = highlightJson(samplePayload);
    currentRawJson = raw;
    dom.liveResponseCode.innerHTML = highlighted;
    dom.inspectorHttpBadge.className = 'http-badge http-badge--idle';
    dom.inspectorHttpBadge.textContent = 'READY';
    dom.inspectorLatency.hidden = true;
    refreshSampleRequestCode();
  }

  function renderInspectorLoading(phoneInfo) {
    dom.inspectorHttpBadge.className = 'http-badge http-badge--loading';
    dom.inspectorHttpBadge.textContent = 'VERIFYING...';
    dom.inspectorLatency.hidden = true;

    const pendingPayload = {
      status: 'pending',
      request: {
        phone_number: phoneInfo.local,
        msisdn: phoneInfo.msisdn,
        network_hint: phoneInfo.carrier,
      },
      message: 'Resolving registered subscriber identity...',
    };
    const { raw, highlighted } = highlightJson(pendingPayload);
    currentRawJson = raw;
    dom.liveResponseCode.innerHTML = highlighted;
    refreshSampleRequestCode();
  }

  function renderInspectorSuccess(normalizedResponse, latencyMs) {
    const { raw, highlighted } = highlightJson(normalizedResponse);
    currentRawJson = raw;
    dom.liveResponseCode.innerHTML = highlighted;
    dom.inspectorHttpBadge.className = 'http-badge http-badge--ok';
    dom.inspectorHttpBadge.textContent = '200 OK';
    dom.inspectorLatency.textContent = `${latencyMs} ms`;
    dom.inspectorLatency.hidden = false;
    refreshSampleRequestCode();
  }

  function renderInspectorError(err, phoneInfo, latencyMs) {
    const statusCode = err.httpStatus || 400;
    const errorPayload = {
      status: 'error',
      verified: false,
      error: {
        code: err.code || 'LOOKUP_FAILED',
        message: err.message,
      },
      request: {
        phone_number: phoneInfo?.local || dom.phoneInput.value.trim(),
      },
      meta: {
        environment: settings.mode,
        timestamp: new Date().toISOString(),
      },
    };
    const { raw, highlighted } = highlightJson(errorPayload);
    currentRawJson = raw;
    dom.liveResponseCode.innerHTML = highlighted;
    dom.inspectorHttpBadge.className = 'http-badge http-badge--error';
    dom.inspectorHttpBadge.textContent = `${statusCode} ERROR`;
    if (typeof latencyMs === 'number') {
      dom.inspectorLatency.textContent = `${latencyMs} ms`;
      dom.inspectorLatency.hidden = false;
    } else {
      dom.inspectorLatency.hidden = true;
    }
    refreshSampleRequestCode();
  }

  /* ---------------- Simulator UI State Management ---------------- */

  function getActiveProduct() {
    if (txnType === 'data') {
      const net = verifiedRecipient?.phoneInfo?.carrier || detectCarrierFromPrefix(extractPartialLocalDigits(dom.phoneInput.value)) || 'Data';
      return {
        amount: selectedData.amount,
        title: `${net} ${selectedData.bundle} Data Bundle`,
        shortLabel: `${selectedData.bundle} (${formatNaira(selectedData.amount)})`,
      };
    }
    const net = verifiedRecipient?.phoneInfo?.carrier || detectCarrierFromPrefix(extractPartialLocalDigits(dom.phoneInput.value)) || 'Mobile';
    return {
      amount: selectedAirtime.amount,
      title: `${net} Airtime Top-Up`,
      shortLabel: formatNaira(selectedAirtime.amount),
    };
  }

  function updatePayButtonState() {
    const product = getActiveProduct();
    dom.selectedSummaryTag.textContent = product.shortLabel;

    if (verifiedRecipient) {
      dom.confirmPayBtn.disabled = false;
      dom.confirmPayLabel.textContent = `Confirm & Pay ${formatNaira(product.amount)}`;
    } else {
      dom.confirmPayBtn.disabled = true;
      dom.confirmPayLabel.textContent = 'Verify Recipient to Continue';
    }
  }

  function showEnquiryState(state) {
    dom.enquiryIdle.hidden = state !== 'idle';
    dom.enquiryLoading.hidden = state !== 'loading';
    dom.verifiedCard.hidden = state !== 'verified';
    dom.enquiryError.hidden = state !== 'error';
  }

  function clearVerifiedRecipient(resetInspector = false) {
    verifiedRecipient = null;
    lastVerifiedKey = '';
    showEnquiryState('idle');
    updatePayButtonState();
    if (resetInspector) {
      renderInspectorIdle();
    }
  }

  function showEnquiryError(title, message, options = {}) {
    dom.enquiryErrorTitle.textContent = title;
    dom.enquiryErrorMsg.textContent = message;
    dom.enquiryError.className = options.warning ? 'enquiry-error is-warning' : 'enquiry-error';

    dom.enquiryErrorActions.innerHTML = '';
    if (Array.isArray(options.actions) && options.actions.length > 0) {
      options.actions.forEach((act) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = act.primary ? 'err-action-btn is-primary' : 'err-action-btn';
        btn.textContent = act.label;
        btn.addEventListener('click', act.onClick);
        dom.enquiryErrorActions.appendChild(btn);
      });
      dom.enquiryErrorActions.hidden = false;
    } else {
      dom.enquiryErrorActions.hidden = true;
    }

    showEnquiryState('error');
  }

  function buildNormalizedB2BPayload(rawPayload, phoneInfo, latencyMs) {
    const entity = rawPayload?.entity || rawPayload?.data || rawPayload || {};
    const first = formatTitleCase(entity.first_name || entity.firstName || '');
    const middle = formatTitleCase(entity.middle_name || entity.middleName || '');
    const last = formatTitleCase(entity.last_name || entity.lastName || '');
    const fullName = [first, middle, last].filter(Boolean).join(' ') || 'Verified Subscriber';
    const initials = `${(first[0] || '').toUpperCase()}${(last[0] || middle[0] || '').toUpperCase()}` || 'VM';
    const photoSrc = formatImageSrc(entity.photo || entity.image);

    const dataObj = {
      full_name: fullName,
      first_name: first || null,
      middle_name: middle || null,
      last_name: last || null,
      phone_number: phoneInfo.local,
      msisdn: entity.msisdn || phoneInfo.msisdn,
      network: phoneInfo.carrier,
      gender: formatGender(entity.gender),
      date_of_birth: entity.date_of_birth || entity.dob || null,
      nationality: entity.nationality || 'NGA',
      verified_by: 'VERRY Mobile ID Limited',
    };

    if (photoSrc) {
      dataObj.photo_available = true;
    }

    const normalizedResponse = {
      status: 'verified',
      verified: true,
      data: dataObj,
      meta: {
        provider_mode: settings.mode,
        lookup_tier: settings.tier,
        latency_ms: latencyMs,
        timestamp: new Date().toISOString(),
      },
    };

    return { fullName, initials, photoSrc, entity, normalizedResponse };
  }

  /* ---------------- Lookup Execution ---------------- */

  async function runVerification({ force = false } = {}) {
    const phoneInfo = normalizeNigerianPhone(dom.phoneInput.value);
    if (!phoneInfo.valid) {
      verifiedRecipient = null;
      lastVerifiedKey = '';
      updatePayButtonState();
      showEnquiryError(
        'Invalid Nigerian Number',
        'Enter a valid 11-digit Nigerian mobile number (080, 090, 070, 081, 091, or +234 format).',
        { warning: true }
      );
      renderInspectorError(
        {
          code: 'INVALID_PHONE_NUMBER',
          httpStatus: 400,
          message: 'Phone number must be a valid 11-digit Nigerian MSISDN.',
        },
        null
      );
      return;
    }

    const lookupKey = `${phoneInfo.local}|${settings.mode}|${settings.tier}`;
    if (!force && lookupKey === lastVerifiedKey && verifiedRecipient) {
      return;
    }

    const currentReqId = ++requestSeq;
    verifiedRecipient = null;
    updatePayButtonState();
    showEnquiryState('loading');
    renderInspectorLoading(phoneInfo);

    const startedAt = performance.now();

    try {
      const rawPayload = await queryDojah(phoneInfo);
      if (currentReqId !== requestSeq) return; // Discard stale response

      const latencyMs = Math.max(12, Math.round(performance.now() - startedAt));
      const result = buildNormalizedB2BPayload(rawPayload, phoneInfo, latencyMs);

      verifiedRecipient = {
        ...result,
        phoneInfo,
      };
      lastVerifiedKey = lookupKey;

      // Render Teal Verified Recipient Card
      dom.verifiedFullName.textContent = result.fullName;
      dom.verifiedMeta.textContent = `${phoneInfo.formatted} · ${phoneInfo.carrier}`;

      if (result.photoSrc) {
        dom.verifiedPhoto.src = result.photoSrc;
        dom.verifiedPhoto.hidden = false;
        dom.verifiedInitials.hidden = true;
        dom.verifiedPhoto.onerror = () => {
          dom.verifiedPhoto.hidden = true;
          dom.verifiedInitials.textContent = result.initials;
          dom.verifiedInitials.hidden = false;
        };
      } else {
        dom.verifiedPhoto.hidden = true;
        dom.verifiedPhoto.removeAttribute('src');
        dom.verifiedInitials.textContent = result.initials;
        dom.verifiedInitials.hidden = false;
      }

      showEnquiryState('verified');
      updatePayButtonState();
      renderInspectorSuccess(result.normalizedResponse, latencyMs);
    } catch (err) {
      if (currentReqId !== requestSeq) return;

      const latencyMs = Math.max(12, Math.round(performance.now() - startedAt));
      verifiedRecipient = null;
      lastVerifiedKey = '';
      updatePayButtonState();
      renderInspectorError(err, phoneInfo, latencyMs);

      if (err.code === 'MISSING_CREDENTIALS') {
        showEnquiryError('Dojah Credentials Required', err.message, {
          warning: true,
          actions: [
            { label: 'Open API Settings', primary: true, onClick: openSettingsModal },
            {
              label: 'Use Demo Mode',
              onClick: () => {
                persistSettings({ ...settings, mode: 'demo' });
                runVerification({ force: true });
              },
            },
          ],
        });
      } else if (err.code === 'NETWORK_OR_CORS') {
        showEnquiryError('Network / CORS Notice', err.message, {
          warning: true,
          actions: [
            {
              label: 'Switch to Demo Mode',
              primary: true,
              onClick: () => {
                persistSettings({ ...settings, mode: 'demo' });
                runVerification({ force: true });
              },
            },
            { label: 'API Settings', onClick: openSettingsModal },
          ],
        });
      } else {
        showEnquiryError(
          err.code === 'HTTP_404' ? 'Recipient Not Found' : 'Verification Failed',
          err.message,
          {
            actions:
              err.code === 'HTTP_401'
                ? [{ label: 'Check API Keys', primary: true, onClick: openSettingsModal }]
                : [{ label: 'Retry', onClick: () => runVerification({ force: true }) }],
          }
        );
      }
    }
  }

  /* ---------------- Checkout & Receipt Flow ---------------- */

  function showSimulatedReceipt() {
    if (!verifiedRecipient) return;

    const product = getActiveProduct();
    const { fullName, phoneInfo } = verifiedRecipient;

    walletBalance = Math.max(0, walletBalance - product.amount);
    dom.walletBalanceDisplay.textContent = `₦${walletBalance.toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

    const refSuffix = Math.floor(100000 + Math.random() * 900000);
    const now = new Date();
    const dateStamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate()
    ).padStart(2, '0')}`;

    dom.receiptSubtitle.textContent =
      txnType === 'data'
        ? `${selectedData.bundle} data sent to verified recipient`
        : 'Airtime top-up sent to verified recipient';
    dom.receiptAmount.textContent = `₦${product.amount.toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
    dom.receiptName.textContent = fullName;
    dom.receiptPhone.textContent = phoneInfo.formatted;
    dom.receiptNetwork.textContent = phoneInfo.carrier;
    dom.receiptProduct.textContent = product.title;
    dom.receiptRef.textContent = `VRY-${dateStamp}-${refSuffix}`;
    dom.receiptTime.textContent = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    dom.checkoutView.hidden = true;
    dom.receiptView.hidden = false;
  }

  function resetToNewTransaction() {
    dom.receiptView.hidden = true;
    dom.checkoutView.hidden = false;
    dom.phoneInput.value = '';
    dom.clearInputBtn.hidden = true;
    dom.networkPill.hidden = true;
    clearVerifiedRecipient(true);
    dom.phoneInput.focus();
  }

  /* ---------------- Event Listeners ---------------- */

  // API Settings Modal Controls
  dom.openSettingsBtn.addEventListener('click', openSettingsModal);
  dom.inspectorSettingsLink.addEventListener('click', openSettingsModal);
  dom.closeModalBtn.addEventListener('click', closeSettingsModal);

  dom.modal.addEventListener('click', (e) => {
    if (e.target === dom.modal) closeSettingsModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !dom.modal.hidden) {
      closeSettingsModal();
    }
  });

  dom.apiMode.addEventListener('change', () => {
    updateModalModeFields(dom.apiMode.value);
  });

  dom.toggleSecretBtn.addEventListener('click', () => {
    dom.dojahSecretKey.type = dom.dojahSecretKey.type === 'password' ? 'text' : 'password';
  });

  dom.settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    persistSettings({
      mode: dom.apiMode.value,
      tier: dom.lookupTier.value,
      appId: dom.dojahAppId.value.trim(),
      secretKey: dom.dojahSecretKey.value.trim(),
      remember: dom.rememberKeys.checked,
    });
    lastVerifiedKey = '';
    showSettingsFeedback('API settings saved to browser.');

    // If a valid number is already entered, automatically re-verify with the updated mode/tier
    const currentPhone = normalizeNigerianPhone(dom.phoneInput.value);
    if (currentPhone.valid && !dom.checkoutView.hidden) {
      setTimeout(() => {
        closeSettingsModal();
        runVerification({ force: true });
      }, 450);
    }
  });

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
    lastVerifiedKey = '';
    showSettingsFeedback('Credentials cleared. Reset to Demo Mode.');
  });

  // Transaction Type Tabs (Buy Airtime / Buy Data)
  function switchTransactionType(nextType) {
    txnType = nextType;
    const isAirtime = txnType === 'airtime';

    dom.tabAirtime.classList.toggle('is-active', isAirtime);
    dom.tabAirtime.setAttribute('aria-selected', String(isAirtime));
    dom.tabData.classList.toggle('is-active', !isAirtime);
    dom.tabData.setAttribute('aria-selected', String(!isAirtime));

    dom.airtimeOptions.hidden = !isAirtime;
    dom.dataOptions.hidden = isAirtime;
    dom.amountSelectorLabel.textContent = isAirtime ? 'Select Airtime Amount' : 'Select Data Bundle';

    updatePayButtonState();
    refreshSampleRequestCode();
  }

  dom.tabAirtime.addEventListener('click', () => switchTransactionType('airtime'));
  dom.tabData.addEventListener('click', () => switchTransactionType('data'));

  // Amount & Data Bundle Option Pills
  dom.airtimeOptions.addEventListener('click', (e) => {
    const pill = e.target.closest('.option-pill');
    if (!pill) return;
    dom.airtimeOptions.querySelectorAll('.option-pill').forEach((el) => el.classList.remove('is-selected'));
    pill.classList.add('is-selected');
    selectedAirtime = {
      amount: Number(pill.dataset.amount),
      label: pill.dataset.label,
    };
    updatePayButtonState();
  });

  dom.dataOptions.addEventListener('click', (e) => {
    const pill = e.target.closest('.option-pill');
    if (!pill) return;
    dom.dataOptions.querySelectorAll('.option-pill').forEach((el) => el.classList.remove('is-selected'));
    pill.classList.add('is-selected');
    selectedData = {
      amount: Number(pill.dataset.amount),
      bundle: pill.dataset.bundle,
      label: pill.dataset.label,
    };
    updatePayButtonState();
  });

  // Phone Input: Live Network Detection + Auto-Trigger Name Enquiry on Valid 11-Digit Number
  dom.phoneInput.addEventListener('input', () => {
    const raw = dom.phoneInput.value;
    dom.clearInputBtn.hidden = raw.length === 0;
    updateNetworkPill(raw);
    refreshSampleRequestCode();

    clearTimeout(autoLookupTimer);
    const phoneInfo = normalizeNigerianPhone(raw);

    if (phoneInfo.valid) {
      autoLookupTimer = setTimeout(() => {
        runVerification();
      }, 240);
    } else {
      requestSeq++; // Cancel any in-flight verification
      if (verifiedRecipient || !dom.enquiryError.hidden || !dom.enquiryLoading.hidden) {
        clearVerifiedRecipient(false);
      }
      if (!raw.trim()) {
        renderInspectorIdle();
      }
    }
  });

  dom.clearInputBtn.addEventListener('click', () => {
    clearTimeout(autoLookupTimer);
    requestSeq++;
    dom.phoneInput.value = '';
    dom.clearInputBtn.hidden = true;
    dom.networkPill.hidden = true;
    clearVerifiedRecipient(true);
    dom.phoneInput.focus();
  });

  // Manual Verify & Re-verify triggers
  dom.verifyRecipientBtn.addEventListener('click', () => {
    clearTimeout(autoLookupTimer);
    runVerification({ force: true });
  });

  dom.reverifyBtn.addEventListener('click', () => {
    clearTimeout(autoLookupTimer);
    runVerification({ force: true });
  });

  // Quick-fill Test Chips
  dom.testChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const phone = chip.dataset.phone || '';
      clearTimeout(autoLookupTimer);
      dom.phoneInput.value = phone;
      dom.clearInputBtn.hidden = false;
      updateNetworkPill(phone);
      refreshSampleRequestCode();
      runVerification({ force: true });
    });
  });

  // Confirm & Pay Form Submit
  dom.simulatorForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!verifiedRecipient) {
      runVerification({ force: true });
      return;
    }
    showSimulatedReceipt();
  });

  // Receipt Reset Button
  dom.newTransactionBtn.addEventListener('click', resetToNewTransaction);

  // Right Column API Inspector Tabs & Copy
  function switchInspectorTab(panel) {
    activeInspectorPanel = panel;
    const isResponse = panel === 'response';

    dom.tabLiveResponse.classList.toggle('is-active', isResponse);
    dom.tabLiveResponse.setAttribute('aria-selected', String(isResponse));
    dom.tabSampleRequest.classList.toggle('is-active', !isResponse);
    dom.tabSampleRequest.setAttribute('aria-selected', String(!isResponse));

    dom.panelLiveResponse.hidden = !isResponse;
    dom.panelSampleRequest.hidden = isResponse;
    dom.copyInspectorText.textContent = isResponse ? 'Copy JSON' : 'Copy cURL';
  }

  dom.tabLiveResponse.addEventListener('click', () => switchInspectorTab('response'));
  dom.tabSampleRequest.addEventListener('click', () => switchInspectorTab('request'));

  dom.copyInspectorBtn.addEventListener('click', async () => {
    const textToCopy = activeInspectorPanel === 'response' ? currentRawJson : currentRawCurl;
    const defaultLabel = activeInspectorPanel === 'response' ? 'Copy JSON' : 'Copy cURL';

    try {
      await navigator.clipboard.writeText(textToCopy);
      dom.copyInspectorText.textContent = 'Copied!';
      setTimeout(() => {
        dom.copyInspectorText.textContent = defaultLabel;
      }, 1800);
    } catch {
      dom.copyInspectorText.textContent = 'Copy Failed';
      setTimeout(() => {
        dom.copyInspectorText.textContent = defaultLabel;
      }, 1800);
    }
  });

  // Update phone status clock subtly
  function updatePhoneClock() {
    if (!dom.phoneClock) return;
    const now = new Date();
    dom.phoneClock.textContent = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }

  /* ---------------- Initial Boot ---------------- */

  syncSettingsUI();
  updatePhoneClock();
  updatePayButtonState();
  renderInspectorIdle();
})();
