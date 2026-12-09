(() => {
  const status = document.getElementById('connection-status');
  const records = document.getElementById('answer-records');
  const seenStatements = new Set();
  let answerCount = 0;
  let questionStartedAt = Date.now();

  function localizedText(value) {
    if (typeof value === 'string') return value;
    if (!value || typeof value !== 'object') return '';
    return value['zh-TW'] || value['zh-Hant'] || value['en-US'] || Object.values(value)[0] || '';
  }

  function durationInSeconds(value) {
    if (typeof value !== 'string') return null;
    const match = value.match(/^P(?:(\d+(?:\.\d+)?)D)?T?(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?$/);
    if (!match) return null;
    const seconds = Number(match[1] || 0) * 86400
      + Number(match[2] || 0) * 3600
      + Number(match[3] || 0) * 60
      + Number(match[4] || 0);
    return Number.isFinite(seconds) ? seconds : null;
  }

  function formatTime(seconds) {
    const safeSeconds = Math.max(0, Math.round(seconds));
    const minutes = Math.floor(safeSeconds / 60);
    const remainder = safeSeconds % 60;
    return minutes ? `${minutes} 分 ${remainder} 秒` : `${remainder} 秒`;
  }

  function showAnswer(statement) {
    if (!statement || !statement.verb || !String(statement.verb.id || '').includes('/answered')) return;
    if (statement.id && seenStatements.has(statement.id)) return;
    if (statement.id) seenStatements.add(statement.id);

    const result = statement.result || {};
    const isCorrect = typeof result.success === 'boolean'
      ? result.success
      : Boolean(result.score && result.score.max > 0 && result.score.raw === result.score.max);
    const elapsed = durationInSeconds(result.duration);
    const seconds = elapsed === null ? (Date.now() - questionStartedAt) / 1000 : elapsed;
    const definition = statement.object && statement.object.definition;
    const questionText = localizedText(definition && definition.name)
      || localizedText(definition && definition.description)
      || '題目';

    answerCount += 1;
    questionStartedAt = Date.now();

    const emptyRow = document.getElementById('empty-record');
    if (emptyRow) emptyRow.remove();

    const row = document.createElement('tr');
    const questionNumber = document.createElement('td');
    const question = document.createElement('td');
    const resultCell = document.createElement('td');
    const timeCell = document.createElement('td');
    questionNumber.textContent = String(answerCount);
    question.textContent = questionText;
    resultCell.textContent = isCorrect ? '答對' : '答錯';
    resultCell.className = isCorrect ? 'answer-correct' : 'answer-incorrect';
    timeCell.textContent = formatTime(seconds);
    row.append(questionNumber, question, resultCell, timeCell);
    records.prepend(row);

    if (isCorrect && typeof window.addTreeApple === 'function') window.addTreeApple();
    status.textContent = `已收到第 ${answerCount} 題作答結果`;
  }

  function attachToDispatcher(iframe, attemptsLeft) {
    try {
      const dispatcher = iframe.contentWindow
        && iframe.contentWindow.H5P
        && iframe.contentWindow.H5P.externalDispatcher;
      if (dispatcher && typeof dispatcher.on === 'function') {
        dispatcher.on('xAPI', event => {
          const statement = event && event.data && event.data.statement;
          showAnswer(statement);
        });
        questionStartedAt = Date.now();
        status.textContent = '題目已連線，開始作答吧！';
        return;
      }
    } catch (error) {
      status.textContent = `無法讀取 H5P 作答事件：${error.message}`;
      return;
    }

    if (attemptsLeft > 0) {
      window.setTimeout(() => attachToDispatcher(iframe, attemptsLeft - 1), 100);
    } else {
      status.textContent = '題目已載入，但沒有找到 H5P 作答事件。';
    }
  }

  window.h5pReady.then(iframe => {
    if (!iframe) {
      status.textContent = 'H5P 題目沒有載入，請確認使用 Live Server 開啟。';
      return;
    }
    attachToDispatcher(iframe, 50);
  }).catch(error => {
    status.textContent = `連接 H5P 失敗：${error.message}`;
  });
})();
