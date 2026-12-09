const input = document.getElementById('urlInput');
const button = document.getElementById('checkBtn');
const result = document.getElementById('result');

function show(type, title, message) {
  result.className = `result ${type}`;
  result.innerHTML = `<span class="result-icon">${type === 'success' ? '✓' : type === 'warning' ? '⚑' : '×'}</span><div><strong>${title}</strong><p>${message}</p></div>`;
}

function checkURL() {
  const raw = input.value.trim();
  if (!raw) return show('warning', 'Please enter a URL', 'Type a website address to begin the check.');

  // Inspect the original text first: URL() can silently normalise some input.
  if (!raw.startsWith('https://')) {
    const protocol = raw.startsWith('http://') ? 'You entered HTTP. Use HTTPS for this project.' :
      (!raw.includes('://') ? 'The protocol is missing or incomplete. Start with https://' :
      'The protocol is not exactly HTTPS. Check the spelling and punctuation.');
    return show('warning', 'Yellow flag — protocol needs attention', protocol);
  }
  if (!raw.startsWith('https://')) return show('warning', 'Yellow flag — check protocol', 'Expected https:// at the beginning.');
  if (raw.slice(6, 8) !== '//') return show('warning', 'Yellow flag — slash placement', 'Two forward slashes must come immediately after https:.');

  const afterProtocol = raw.slice(8);
  if (!afterProtocol.startsWith('www.')) {
    const prefix = afterProtocol.split(/[/?#]/)[0];
    const message = prefix.startsWith('ww') || prefix.startsWith('w') ?
      'The prefix must be exactly www. (three w letters followed by a dot).' :
      'This project expects the exact www. prefix after https://.';
    return show('warning', 'Yellow flag — www format', message);
  }

  let parsed;
  try { parsed = new URL(raw); }
  catch { return show('error', 'Invalid URL format', 'The browser could not read this as a valid website address.'); }

  if (parsed.protocol !== 'https:') return show('warning', 'Yellow flag — protocol', 'Only HTTPS is accepted.');
  if (parsed.username || parsed.password) return show('warning', 'Suspicious URL structure', 'This URL contains user-information before the host. Do not open it unless you understand why.');
  if (parsed.hostname !== parsed.hostname.toLowerCase()) {
    // Hostnames are case-insensitive; accept them, but normalise for display.
  }
  const host = parsed.hostname.toLowerCase();
  if (!host.startsWith('www.')) return show('warning', 'Yellow flag — www format', 'The hostname must begin with www.');
  const parts = host.split('.');
  if (parts.length < 3 || parts[0] !== 'www' || parts.some(part => !part)) {
    return show('error', 'Domain structure incomplete', 'Expected at least www, a domain name, and an ending — for example www.example.com.');
  }
  const domain = parts[1];
  const ending = parts.slice(2).join('.');
  if (!/^[a-z0-9-]{1,63}$/.test(domain) || domain.startsWith('-') || domain.endsWith('-')) {
    return show('error', 'Domain name needs checking', 'The domain part contains characters or formatting that this basic checker does not accept.');
  }
  if (!/^[a-z]{2,}(?:\.[a-z]{2,})*$/.test(ending)) {
    return show('error', 'Website ending needs checking', 'The ending should contain letters, such as com, org, in or gov.');
  }

  const tld = parts[parts.length - 1];
  const meanings = {
    com: '.com is traditionally intended for commercial use and is now widely used.',
    org: '.org is commonly associated with organisations, including many non-profits.',
    in: '.in is India’s country-code top-level domain.',
    gov: '.gov is used for eligible government websites in certain jurisdictions. In India, .gov.in is commonly used.'
  };
  const meaning = meanings[tld] || `.${tld} is a top-level domain ending. Its meaning depends on the registry and domain policy.`;
  show('success', 'Format looks correct ✓', `The URL matches this project's basic format rules. ${meaning} Remember: format checks do not prove that a website is genuine or safe.`);
}
button.addEventListener('click', checkURL);
input.addEventListener('keydown', event => { if (event.key === 'Enter') checkURL(); });
