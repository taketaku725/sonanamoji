'use strict';

// 小書き文字・濁音・半濁音・「ゔ」・長音を含むひらがな一覧。
// 5・7・5は文字数で区切ります（小書き文字も1文字として扱います）。
const HIRAGANA = Array.from(
  'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん' +
  'がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽゔ' +
  'ぁぃぅぇぉゃゅょっゎー'
);

const screens = {
  home: document.getElementById('home-screen'),
  select: document.getElementById('select-screen'),
  result: document.getElementById('result-screen')
};
const poemOptions = document.getElementById('poem-options');
const confirmDialog = document.getElementById('confirm-dialog');
const dialogPoem = document.getElementById('dialog-poem');
const selectedPoemElement = document.getElementById('selected-poem');

let poems = [];
let pendingPoem = null;

function randomCharacter() {
  return HIRAGANA[Math.floor(Math.random() * HIRAGANA.length)];
}

function createLine(length) {
  return Array.from({ length }, randomCharacter).join('');
}

function createPoem() {
  return [createLine(5), createLine(7), createLine(5)];
}

function showScreen(name) {
  Object.entries(screens).forEach(([key, element]) => {
    const active = key === name;
    element.hidden = !active;
    element.classList.toggle('is-active', active);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderPoem(container, poem) {
  container.replaceChildren();
  poem.forEach((line) => {
    const lineElement = document.createElement('span');
    lineElement.textContent = line;
    container.appendChild(lineElement);
  });
}

function generatePoems() {
  poems = Array.from({ length: 3 }, createPoem);
  poemOptions.replaceChildren();

  poems.forEach((poem, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'poem-card';
    card.dataset.number = `NO. 0${index + 1}`;
    card.setAttribute('aria-label', `候補 ${index + 1}: ${poem.join('、')}`);

    const lines = document.createElement('span');
    lines.className = 'poem-lines';
    renderPoem(lines, poem);
    card.appendChild(lines);
    card.addEventListener('click', () => openConfirmation(poem));
    poemOptions.appendChild(card);
  });

  showScreen('select');
}

function openConfirmation(poem) {
  pendingPoem = poem;
  renderPoem(dialogPoem, poem);
  if (typeof confirmDialog.showModal === 'function') {
    confirmDialog.showModal();
  } else {
    // 古いブラウザ向けの簡易フォールバック
    if (window.confirm(`この句にしますか？\n\n${poem.join('\n')}`)) selectPoem();
  }
}

function selectPoem() {
  if (!pendingPoem) return;
  renderPoem(selectedPoemElement, pendingPoem);
  pendingPoem = null;
  if (confirmDialog.open) confirmDialog.close();
  showScreen('result');
}

function returnHome() {
  pendingPoem = null;
  if (confirmDialog.open) confirmDialog.close();
  showScreen('home');
}

document.getElementById('generate-button').addEventListener('click', generatePoems);
document.getElementById('back-home-button').addEventListener('click', returnHome);
document.getElementById('return-button').addEventListener('click', returnHome);
document.getElementById('cancel-choice').addEventListener('click', () => confirmDialog.close());
document.getElementById('confirm-choice').addEventListener('click', selectPoem);

// ダブルクリックによる文字選択・拡大操作を抑制する。
document.addEventListener('dblclick', (event) => event.preventDefault(), { passive: false });

// PWA: 対応ブラウザではオフライン起動用キャッシュを有効にする。
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((error) => {
      console.warn('Service Worker registration failed:', error);
    });
  });
}
