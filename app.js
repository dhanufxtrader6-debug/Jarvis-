'use strict';
const $ = selector => document.querySelector(selector);
const chat = $('#chat');
const APP_VERSION = '3.8 FLASH';
const API_MODEL = 'gemini-3.8-flash';

const get = (key, fallback = []) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
const put = (key, value) => localStorage.setItem(key, JSON.stringify(value));

function add(message, who = 'bot') {
  const node = document.createElement('div');
  node.className = `msg ${who}`;
  node.textContent = String(message);
  chat.append(node);
  chat.scrollTop = chat.scrollHeight;
}
function status(message) { $('#status').textContent = message; }
function speak(message) {
  if ($('#voiceReply').checked && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = .96;
    utterance.pitch = .9;
    window.speechSynthesis.speak(utterance);
  }
}
function openApp(name) {
  const key = name.toLowerCase().trim();
  const destinations = {
    youtube:'https://www.youtube.com', whatsapp:'https://wa.me/',
    instagram:'https://www.instagram.com', chrome:'https://www.google.com',
    google:'https://www.google.com', gmail:'https://mail.google.com',
    maps:'https://maps.google.com', spotify:'https://open.spotify.com',
    telegram:'https://t.me/'
  };
  if (destinations[key]) {
    window.location.href = destinations[key];
    return `Opening ${name}.`;
  }
  return `I don't have a shortcut for ${name}. Try YouTube, WhatsApp, Instagram, Chrome, Gmail, Maps or Spotify.`;
}
function localCommand(query) {
  const value = query.toLowerCase().trim();
  if (/\b(time|date)\b/.test(value))
    return `It is ${new Date().toLocaleString([], { dateStyle:'full', timeStyle:'short' })}.`;

  let match = value.match(/^(?:open|launch|start)\s+(.+)/);
  if (match) return openApp(match[1].replace(/please$/,'').trim());

  match = value.match(/^(?:search(?: the web)? for|google)\s+(.+)/);
  if (match) {
    window.open(`https://www.google.com/search?q=${encodeURIComponent(match[1])}`, '_blank', 'noopener');
    return `Searching the web for ${match[1]}.`;
  }

  match = value.match(/^(?:save a note|note this|remember this)\s*[:,-]?\s*(.+)/);
  if (match) {
    const notes = get('jarvis_notes');
    notes.unshift({ text:match[1], date:new Date().toLocaleString() });
    put('jarvis_notes', notes);
    renderNotes();
    return 'Saved your note on this phone.';
  }

  if (/show (my )?trading journal|open (my )?journal/.test(value)) {
    $('#journal').showModal();
    return 'Opening your local trading journal.';
  }
  if (/\b(help|commands)\b/.test(value)) {
    $('#help').showModal();
    return 'Here are the commands I understand.';
  }
  if (value.startsWith('call ')) {
    const number = value.slice(5).replace(/[^\d+]/g,'');
    if (number) {
      window.location.href = `tel:${number}`;
      return 'Opening your phone dialler.';
    }
  }
  return null;
}

async function ask(rawQuery) {
  const query = String(rawQuery || '').trim();
  if (!query) return;

  add(query, 'user');
  $('#message').value = '';

  const localReply = localCommand(query);
  if (localReply) {
    add(localReply);
    speak(localReply);
    return;
  }

  const apiKey = localStorage.getItem('jarvis_key');
  if (!apiKey) {
    const message = 'AI service is not connected. Open Settings and add your Gemini API key. Local commands still work.';
    add(message);
    speak(message);
    return;
  }

  status('THINKING…');
  try {
    // Gemini 3.8 Flash uses the Interactions API, not the legacy generateContent route.
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        model: API_MODEL,
        input: query,
        system_instruction: `You are JARVIS ${APP_VERSION}, a concise, helpful personal AI assistant for an Android user in India. Be friendly and practical. Never claim to have performed phone actions unless the app actually did so. For trading, provide educational analysis, not guaranteed financial advice.`,
        store: false
      })
    });

    let data;
    try { data = await response.json(); }
    catch { throw new Error('The AI service returned an unreadable response.'); }

    if (!response.ok) {
      throw new Error(data?.error?.message || `AI request failed (${response.status}). Check API key access and billing/quota.`);
    }

    const answer = (data?.steps || [])
      .filter(step => step.type === 'model_output')
      .flatMap(step => step.content || [])
      .filter(part => part.type === 'text' && part.text)
      .map(part => part.text)
      .join('\n')
      .trim();

    if (!answer) {
      throw new Error(data?.status === 'in_progress'
        ? 'The model is still processing. Please try again.'
        : 'The AI service returned no text. Please try again.');
    }

    add(answer);
    speak(answer);
  } catch (error) {
    const message = `Connection issue: ${error.message || 'Please check your internet connection and API key.'}`;
    add(message);
    speak(message);
  } finally {
    status('SYSTEM READY');
  }
}

$('#sendForm').addEventListener('submit', event => {
  event.preventDefault();
  ask($('#message').value);
});

$('#listen').addEventListener('click', () => {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    add('Speech recognition is not supported in this browser. Try Chrome and allow microphone access.');
    return;
  }

  const recognition = new Recognition();
  recognition.lang = 'en-IN';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => {
    $('.hero').classList.add('listening');
    $('#heard').textContent = 'Listening…';
    status('LISTENING');
  };
  recognition.onend = () => {
    $('.hero').classList.remove('listening');
    status('SYSTEM READY');
  };
  recognition.onerror = event => {
    $('#heard').textContent = `Microphone error: ${event.error}. Check microphone permission.`;
  };
  recognition.onresult = event => {
    const spoken = event.results?.[0]?.[0]?.transcript || '';
    $('#heard').textContent = spoken ? `Heard: ${spoken}` : 'No speech detected.';
    if (spoken) ask(spoken);
  };
  try { recognition.start(); }
  catch { add('Microphone could not start. Please try again.'); }
});

document.querySelectorAll('[data-cmd]').forEach(button =>
  button.addEventListener('click', () => ask(button.dataset.cmd))
);
$('#settingsOpen').addEventListener('click', () => $('#settings').showModal());
$('#journalOpen').addEventListener('click', () => $('#journal').showModal());
$('#notesOpen').addEventListener('click', () => $('#notes').showModal());
$('#helpOpen').addEventListener('click', () => $('#help').showModal());

document.querySelectorAll('[data-close]').forEach(button =>
  button.addEventListener('click', () => button.closest('dialog').close())
);

$('#apiKey').value = localStorage.getItem('jarvis_key') || '';
$('#voiceReply').checked = localStorage.getItem('jarvis_voice') !== 'false';
$('#saveSettings').addEventListener('click', () => {
  localStorage.setItem('jarvis_key', $('#apiKey').value.trim());
  localStorage.setItem('jarvis_voice', String($('#voiceReply').checked));
  $('#settings').close();
  add('Settings saved on this device.');
});
$('#voiceReply').addEventListener('change', () =>
  localStorage.setItem('jarvis_voice', String($('#voiceReply').checked))
);
$('#clear').addEventListener('click', () => {
  chat.replaceChildren();
  add(`JARVIS ${APP_VERSION} ready.`);
});

$('#saveTrade').addEventListener('click', () => {
  const value = $('#tradeNote').value.trim();
  if (!value) return;
  const entries = get('jarvis_trades');
  entries.unshift({ text:value, date:new Date().toLocaleString() });
  put('jarvis_trades', entries);
  $('#tradeNote').value = '';
  renderTrades();
});
$('#saveNote').addEventListener('click', () => {
  const value = $('#noteText').value.trim();
  if (!value) return;
  const notes = get('jarvis_notes');
  notes.unshift({ text:value, date:new Date().toLocaleString() });
  put('jarvis_notes', notes);
  $('#noteText').value = '';
  renderNotes();
});

function renderList(target, key) {
  const container = $(target);
  container.replaceChildren();
  get(key).forEach(item => {
    const node = document.createElement('div');
    node.className = 'saved';
    node.textContent = `${item.date}\n${item.text}`;
    container.append(node);
  });
}
function renderTrades() { renderList('#tradeList', 'jarvis_trades'); }
function renderNotes() { renderList('#noteList', 'jarvis_notes'); }

const hour = new Date().getHours();
$('#greeting').textContent = hour < 12 ? 'Good morning.' : hour < 17 ? 'Good afternoon.' : 'Good evening.';
renderTrades();
renderNotes();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
