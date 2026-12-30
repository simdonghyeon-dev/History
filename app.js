const tabs = document.querySelector('#lesson-tabs');
const panel = document.querySelector('#lesson-panel');
const lessonTitle = document.querySelector('#lesson-title');
const position = document.querySelector('#position');
const progress = document.querySelector('#question-progress');
const questionTitle = document.querySelector('#question-title');
const questionText = document.querySelector('#question-text');
const questionHelp = document.querySelector('#question-help');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const previousLabel = document.querySelector('#previous-label');
const nextLabel = document.querySelector('#next-label');

let lessonIndex = 0;
let questionIndex = 0;

const lessonTabs = lessons.map((lesson, index) => {
  const tab = document.createElement('button');
  tab.className = 'lesson-tab';
  tab.type = 'button';
  tab.id = 'lesson-tab-' + lesson.number;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  tab.textContent = lesson.number + '강';
  tab.addEventListener('click', () => selectLesson(index));
  tabs.append(tab);
  return tab;
});

function selectLesson(index) {
  lessonIndex = index;
  questionIndex = 0;
  renderQuestion();
}

function makeBlank(answer, number) {
  const button = document.createElement('button');
  button.className = 'blank';
  button.type = 'button';
  button.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-label', '빈칸 ' + number + ' 정답 보기');

  const stars = document.createElement('span');
  stars.className = 'blank-stars';
  stars.setAttribute('aria-hidden', 'true');
  stars.textContent = '★'.repeat(Array.from(answer.replace(/\s/g, '')).length);

  const label = document.createElement('span');
  label.className = 'blank-answer';
  label.setAttribute('aria-hidden', 'true');
  label.textContent = answer;
  button.append(stars, label);

  button.addEventListener('click', () => {
    const isRevealed = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!isRevealed));
    button.setAttribute(
      'aria-label',
      isRevealed ? '빈칸 ' + number + ' 정답 보기' : '빈칸 ' + number + ' 정답 ' + answer + ' 숨기기',
    );
  });
  return button;
}

function showSentence(sentence) {
  const parts = sentence.split(/\[\[([^\]]+)\]\]/);
  questionText.replaceChildren();
  parts.forEach((part, index) => {
    if (index % 2 === 0) {
      questionText.append(part);
    } else {
      questionText.append(makeBlank(part, (index + 1) / 2));
    }
  });
}

function renderQuestion() {
  const lesson = lessons[lessonIndex];
  const count = lesson.questions.length;
  const isFinished = questionIndex === count;
  const isLastLesson = lessonIndex === lessons.length - 1;

  lessonTabs.forEach((tab, index) => {
    const isSelected = index === lessonIndex;
    tab.setAttribute('aria-selected', String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby', lessonTabs[lessonIndex].id);
  lessonTitle.textContent = lesson.title;

  const currentNumber = Math.min(questionIndex + 1, count);
  position.textContent = currentNumber + ' / ' + count;
  progress.max = count;
  progress.value = currentNumber;
  previous.disabled = questionIndex === 0;
  previousLabel.textContent = '이전';
  questionHelp.hidden = isFinished;

  if (isFinished) {
    questionTitle.textContent = lesson.number + '강 완료';
    questionText.textContent = lesson.number + '강 마지막 문제까지 왔어요.';
    nextLabel.textContent = isLastLesson ? '다시 풀기' : '다음 강';
    return;
  }

  questionTitle.textContent = '문제 ' + String(currentNumber).padStart(2, '0');
  showSentence(lesson.questions[questionIndex]);
  nextLabel.textContent = currentNumber === count ? '완료' : '다음';
}

previous.addEventListener('click', () => {
  questionIndex -= 1;
  renderQuestion();
  questionTitle.focus();
});

next.addEventListener('click', () => {
  if (questionIndex === lessons[lessonIndex].questions.length) {
    const nextLesson = Math.min(lessonIndex + 1, lessons.length - 1);
    selectLesson(nextLesson);
  } else {
    questionIndex += 1;
    renderQuestion();
  }
  questionTitle.focus();
});

tabs.addEventListener('keydown', (event) => {
  const index = lessonTabs.indexOf(event.target);
  if (index === -1) return;

  const last = lessonTabs.length - 1;
  let targetIndex;
  switch (event.key) {
    case 'ArrowLeft':
      targetIndex = index === 0 ? last : index - 1;
      break;
    case 'ArrowRight':
      targetIndex = index === last ? 0 : index + 1;
      break;
    case 'Home':
      targetIndex = 0;
      break;
    case 'End':
      targetIndex = last;
      break;
    default:
      return;
  }
  event.preventDefault();
  selectLesson(targetIndex);
  lessonTabs[targetIndex].focus();
});

renderQuestion();
