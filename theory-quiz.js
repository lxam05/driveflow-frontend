/* Practice by topic, the mock test, and the saved progress shown on the theory pages. */
(function () {
  var API_URL = ['localhost', '127.0.0.1'].includes(location.hostname)
    ? 'http://localhost:8080'
    : 'https://driving-test-backend-production.up.railway.app';
  var WRONG = 'driveflow_wrong_answers', STARRED = 'driveflow_starred';
  var TOPICS = {
    'controlofthevehicle': ['Control of the Vehicle', 'Master vehicle controls, handling, and technical aspects of driving safely', 'Control of Vehicle'],
    'legalmattersrulesoftheroad': ['Legal Matters/Rules of the Road', 'Learn the legal requirements, rules, and regulations for driving in Ireland', 'Legal Matters/Rules of the Road'],
    'managingrisk': ['Managing Risk', 'Understand risk assessment, hazard recognition, and defensive driving techniques', 'Managing Risk'],
    'safeandresponsibledriving': ['Safe and Responsible Driving', 'Practice safe driving behaviors, responsibility, and awareness on the road', 'Safe and Responsible Driving'],
    'questions-to-work-on': ['Questions to Work on', "Review questions you've answered incorrectly"],
    'starred': ['Starred', 'Your starred questions for quick review']
  };
  var $ = function (id) { return document.getElementById(id); };
  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  }
  function write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = list[i];
      list[i] = list[j]; list[j] = t;
    }
    return list;
  }

  /* ---- Saved mock scores ---- */
  function scoreKey() {
    var token = localStorage.getItem('auth_token');
    return token ? 'mock_test_scores_' + token.substring(0, 10) : 'mock_test_scores_session';
  }
  // Newest first, from the account when signed in, otherwise from this browser
  async function getScores() {
    var token = localStorage.getItem('auth_token');
    if (token) {
      try {
        var res = await fetch(API_URL + '/mock-tests/results?limit=10', { headers: { Authorization: 'Bearer ' + token } });
        if (res.ok) return (await res.json()).results.map(function (r) {
          return { correct: r.correct_count, total: r.total_questions, timestamp: new Date(r.created_at).getTime() };
        });
      } catch (e) { console.error('Could not fetch results:', e); }
    }
    return read(scoreKey(), []).slice().sort(function (a, b) { return b.timestamp - a.timestamp; });
  }
  async function saveScore(correct, total, secondsLeft) {
    var percentage = Math.round(correct / total * 100), token = localStorage.getItem('auth_token');
    var local = read(scoreKey(), []);
    local.push({ correct: correct, total: total, percentage: percentage, timestamp: Date.now(), date: new Date().toLocaleDateString() });
    write(scoreKey(), local.slice(-10));
    if (!token) return;
    try {
      await fetch(API_URL + '/mock-tests/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({
          correct_count: correct, total_questions: total, percentage: percentage, passed: percentage >= 87.5,
          time_taken_seconds: 45 * 60 - secondsLeft, time_remaining_seconds: secondsLeft
        })
      });
    } catch (e) { console.error('Could not save result:', e); }
  }
  function historyHtml(scores) {
    return '<ul class="history">' + scores.slice(0, 7).map(function (s) {
      var day = new Date(s.timestamp).toLocaleDateString('en-IE', { day: 'numeric', month: 'short' });
      return '<li class="' + (s.correct >= 35 ? 'pass' : '') + '"><span class="muted">' + day + '</span><span class="track"><i style="width:' +
        (s.correct / s.total * 100) + '%"></i></span><b>' + s.correct + '/' + s.total + '</b></li>';
    }).join('') + '</ul>';
  }

  /* ---- Progress on the hub, topic list and results page ---- */
  function showProgress() {
    var counts = { wrong: Object.keys(read(WRONG, {})).length, starred: read(STARRED, []).length };
    document.querySelectorAll('[data-mine]').forEach(function (el) {
      var n = counts[el.dataset.mine];
      el.textContent = n ? n + (n === 1 ? ' question' : ' questions') : '';
    });
    var standing = $('standing'), history = $('history');
    if (!standing && !history) return;
    getScores().then(function (scores) {
      if (history) history.innerHTML = scores.length ? historyHtml(scores) : '<p>No test scores yet. Complete a mock test to see your results here!</p>';
      if (!standing || !scores.length) return;
      var best = Math.max.apply(null, scores.map(function (s) { return s.correct; }));
      standing.innerHTML = '<b>' + scores[0].correct + '<span>/' + scores[0].total + '</span></b><p class="muted">Your last mock. Best ' + best + ', 35 passes.</p>' +
        '<div class="dots" aria-hidden="true">' + scores.slice(0, 7).reverse().map(function (s) {
          return '<i class="' + (s.correct >= 35 ? 'y' : 'n') + '"></i>';
        }).join('') + '</div>';
    });
  }

  /* ---- The quiz ---- */
  var stage = $('stage');
  if (!stage) return showProgress();

  var mock = stage.dataset.quiz === 'mock';
  var topic = new URLSearchParams(location.search).get('topic');
  if (!TOPICS[topic]) topic = 'controlofthevehicle';
  var pool = [], questions = [], answers = [], at = 0, left = 45 * 60, timer = null, done = false;

  function idOf(q) { return q.topic + '_' + q.question.substring(0, 50); }

  function begin() {
    questions = shuffle(pool.slice());
    if (mock) questions = questions.slice(0, 40);
    answers = []; at = 0; done = false;
    if (!questions.length) {
      stage.innerHTML = '<div class="empty"><p>' + (topic === 'starred' ? 'Nothing starred yet. Tap the star on any question to keep it here.'
        : 'Nothing to work on yet. Questions you get wrong land here.') + '</p><a class="btn" href="practice-theory-questions.html">Pick a topic</a></div>';
      $('questionSelect').closest('.tools').hidden = true;
      return;
    }
    if (mock) {
      clearInterval(timer);
      var end = Date.now() + left * 1000;
      timer = setInterval(function () {
        left = Math.max(0, Math.round((end - Date.now()) / 1000));
        clock();
        if (!left) finish();
      }, 1000);
      clock();
    } else {
      $('questionSelect').innerHTML = '<option value="">Select a question...</option>' + questions.map(function (q, i) {
        return '<option value="' + i + '">Question ' + (i + 1) + ': ' + q.question.substring(0, 60) + (q.question.length > 60 ? '...' : '') + '</option>';
      }).join('');
    }
    render();
  }

  function clock() {
    $('timer').textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
    $('timer').classList.toggle('low', left <= 300);
  }

  function render(fresh) {
    var q = questions[at], given = answers[at], answered = given !== undefined;
    stage.innerHTML = '<div class="quiz' + (fresh ? ' fresh' : '') + '"><p class="kind">Question ' + (at + 1) + ' of ' + questions.length + '</p>' +
      '<img class="sign" src="signs copy/' + q.id + '.png" alt="' + (mock ? 'Mock' : 'Theory') + ' test question illustration for question ' + q.id + '" onerror="this.remove()">' +
      '<p class="q">' + q.question + '</p><div class="grid list">' + q.options.map(function (text, i) {
        var state = !answered ? '' : i === q.right ? ' ok' : i === given ? ' no' : '';
        return '<button type="button" class="opt' + state + '" data-i="' + i + '"' + (answered ? ' disabled' : '') + '><span class="key">' + 'ABCD'[i] + '</span><span>' + text + '</span></button>';
      }).join('') + '</div>' +
      '<p class="said" aria-live="polite">' + (!answered ? '' : given === q.right ? 'Correct!' : 'Incorrect') + '</p>' +
      (answered && q.explanation ? '<p class="explain">' + q.explanation + '</p>' : '') +
      '<div class="actions"><button type="button" class="btn ghost" data-go="-1"' + (at ? '' : ' disabled') + '>Previous</button>' +
      '<button type="button" class="btn" data-go="1"' + (answered ? '' : ' disabled') + '>' + (at < questions.length - 1 ? 'Next' : mock ? 'Finish Test' : 'Finish') + '</button></div></div>';
    $('progressFill').style.width = Object.keys(answers).length / questions.length * 100 + '%';
    if (!mock) { $('questionSelect').value = at; star(); }
  }

  function answer(i) {
    var q = questions[at];
    if (done || answers[at] !== undefined || i >= q.options.length) return;
    answers[at] = i;
    var wrong = read(WRONG, {});
    if (i !== q.right) {
      wrong[idOf(q)] = { question: q.question, options: q.options, correctAnswer: q.right, explanation: q.explanation, topic: q.topic, userAnswer: i };
      write(WRONG, wrong);
    } else if (topic === 'questions-to-work-on' && !mock) {
      delete wrong[idOf(q)];
      write(WRONG, wrong);
    }
    render(true);
  }

  function go(step) {
    if (done || (step > 0 && answers[at] === undefined)) return;
    if (at + step >= questions.length) return finish();
    at = Math.max(0, at + step);
    render();
    if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView();
  }

  async function finish() {
    done = true;
    clearInterval(timer);
    var missed = questions.filter(function (q, i) { return answers[i] !== q.right; });
    var score = questions.length - missed.length, pass = score >= 35;
    var again = '<button type="button" class="btn" data-again>' + (mock ? 'Take Another Test' : 'Practice Again') + '</button>';
    $('progressFill').style.width = '100%';
    if (!mock) $('questionSelect').closest('.tools').hidden = true;
    stage.innerHTML = '<div class="results"><p class="big">' + score + '<span>/' + questions.length + '</span></p>' +
      '<h2>' + (!mock ? 'Practice Complete!' : pass ? 'Pass' : 'Fail') + '</h2>' +
      '<p class="muted">' + (!mock ? Math.round(score / questions.length * 100) + '% Correct' : pass ? 'That would get you through the real thing.' : (35 - score) + ' more to pass.') + '</p>' +
      '<div class="actions">' + again + '<a class="btn ghost" href="' + (mock ? 'practice-theory-questions.html' : 'theory-test.html') + '">' + (mock ? 'Practice a topic' : 'Theory test home') + '</a></div>' +
      (mock ? '<div class="part"><h2>Your Test Scores</h2><div id="history"></div></div>' : '') +
      (mock && missed.length ? '<div class="more" id="review"><h2><button type="button" class="acc-trigger" aria-expanded="false" aria-controls="review-panel"><span>Review the ' + missed.length + ' you missed</span>' +
        '<svg class="chevron" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button></h2>' +
        '<div class="acc-panel" id="review-panel"><div class="acc-clip"><div class="acc-answer missed">' + missed.map(function (q) {
          return '<div class="row"><h3>' + q.question + '</h3><p>' + q.options[q.right] + '</p></div>';
        }).join('') + '</div></div></div></div>' : '') + '</div>';
    window.scrollTo(0, 0);
    if (!mock) return;
    // Unanswered questions count as ones to work on too
    var wrong = read(WRONG, {});
    missed.forEach(function (q) { wrong[idOf(q)] = wrong[idOf(q)] || { question: q.question, options: q.options, correctAnswer: q.right, explanation: q.explanation, topic: q.topic }; });
    write(WRONG, wrong);
    await saveScore(score, questions.length, left);
    var scores = await getScores();
    if ($('history')) $('history').innerHTML = historyHtml(scores);
  }

  function star() {
    var on = read(STARRED, []).includes(idOf(questions[at]));
    $('starButton').setAttribute('aria-pressed', on);
    $('starIcon').textContent = on ? '★' : '☆';
    $('starText').textContent = on ? 'Starred' : 'Star Question';
  }

  stage.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.i) answer(+b.dataset.i);
    else if (b.dataset.go) go(+b.dataset.go);
    else if ('again' in b.dataset) {
      if (mock) return location.reload();
      $('questionSelect').closest('.tools').hidden = false;
      begin();
    } else if (b.classList.contains('acc-trigger')) {
      b.setAttribute('aria-expanded', $('review').classList.toggle('open'));
    }
  });

  // A to D (or 1 to 4) answers, Enter or the arrows move on
  document.addEventListener('keydown', function (e) {
    if (done || !questions.length || e.metaKey || e.ctrlKey || e.altKey || e.target.closest('select, button, a')) return;
    var i = 'abcd'.indexOf(e.key.toLowerCase());
    if (i < 0) i = '1234'.indexOf(e.key);
    if (e.key.length === 1 && i >= 0) answer(i);
    else if (e.key === 'Enter' || e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
  });

  if (mock) {
    window.addEventListener('beforeunload', function (e) { if (!done && Object.keys(answers).length) e.preventDefault(); });
  } else {
    $('topicTitle').textContent = TOPICS[topic][0];
    $('topicDescription').textContent = TOPICS[topic][1];
    $('shuffle').onclick = begin;
    $('questionSelect').onchange = function () { if (this.value !== '') { at = +this.value; render(); } };
    $('starButton').onclick = function () {
      var list = read(STARRED, []), id = idOf(questions[at]), i = list.indexOf(id);
      if (i > -1) list.splice(i, 1); else list.push(id);
      write(STARRED, list);
      star();
    };
  }

  fetch('questions_1_805.json').then(function (r) { return r.json(); }).then(function (data) {
    var slugs = {};
    Object.keys(TOPICS).forEach(function (k) { if (TOPICS[k][2]) slugs[TOPICS[k][2]] = k; });
    pool = data.map(function (q) {
      return { id: q.id, question: q.question, options: q.options, right: q.options.indexOf(q.correct_answer), topic: slugs[q.category],
        explanation: (q.explanation || '').replace(/^\s*Expla\w*\s*:\s*/i, '') };
    }).filter(function (q) { return q.topic && q.right > -1; });
    if (!mock) {
      var wrong = read(WRONG, {}), starred = read(STARRED, []);
      pool = pool.filter(function (q) {
        return topic === 'questions-to-work-on' ? idOf(q) in wrong : topic === 'starred' ? starred.includes(idOf(q)) : q.topic === topic;
      });
    }
    begin();
  }).catch(function (e) {
    console.error(e);
    stage.innerHTML = '<div class="empty"><p>The questions could not be loaded. Check your connection and refresh.</p></div>';
  });
})();
