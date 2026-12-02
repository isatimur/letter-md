// The page-flow script embedded in every rendered letter.
//
// Page 1 holds the whole letter text in one .flow box. The script moves the
// blocks that do not fit onto continuation pages, splits long paragraphs at a
// line break (never leaving one line alone at the foot or the head of a page),
// keeps the subject and salutation with the text that follows, and writes
// "Page n of N" on every page. It runs again after web fonts load and before
// printing. It sets data-fit ("ok" or "overflow") and data-pages on <html>.
//
// This function is serialised with toString(), so it must not use anything
// outside its own body.

function paginateLetters() {
  var ORIG = new Map();

  function overflows(flow) {
    return flow.scrollHeight > flow.clientHeight + 1;
  }

  // Ratio between layout pixels and screen pixels (1 unless the page is zoomed).
  function scaleOf(page) {
    return page.getBoundingClientRect().width / page.offsetWidth || 1;
  }

  function lineHeight(el, k) {
    var lh = parseFloat(getComputedStyle(el).lineHeight);
    if (!lh) lh = parseFloat(getComputedStyle(el).fontSize) * 1.4;
    return lh * k;
  }

  // Break points: the end of each word, as [textNode, headEnd, tailStart].
  function breaks(el) {
    var out = [];
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      var re = /\s+/g;
      var m;
      while ((m = re.exec(node.data))) out.push([node, m.index, m.index + m[0].length]);
    }
    return out;
  }

  // Split a paragraph so the head fills the space left in flow (or keeps at
  // most maxLines lines). Returns the tail as a new paragraph, or null when it
  // should move whole.
  function splitParagraph(el, flow, k, maxLines) {
    var lh = lineHeight(el, k);
    var box = el.getBoundingClientRect();
    var bottom = flow.getBoundingClientRect().bottom;
    var total = Math.round(box.height / lh);
    var fit = Math.floor((bottom - box.top) / lh + 0.02);
    if (maxLines !== undefined) fit = Math.min(fit, maxLines);
    if (total - fit < 2) fit = total - 2; // no single line at the head of the next page
    if (fit < 2) return null; // no single line at the foot of this page
    var limit = box.top + fit * lh + lh * 0.25;
    var points = breaks(el);
    var range = document.createRange();
    var lo = 0;
    var hi = points.length - 1;
    var best = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      range.setStart(el, 0);
      range.setEnd(points[mid][0], points[mid][1]);
      if (range.getBoundingClientRect().bottom <= limit) {
        best = mid;
        lo = mid + 1;
      } else hi = mid - 1;
    }
    if (best < 0) return null;
    var p = points[best];
    range.setStart(p[0], p[2]);
    range.setEndAfter(el.lastChild);
    var rest = range.extractContents();
    p[0].data = p[0].data.slice(0, p[1]);
    var tail = el.cloneNode(false);
    tail.appendChild(rest);
    el.classList.add('split-head');
    tail.classList.add('split-tail');
    return tail;
  }

  // Split a list between items. Returns the tail list, or null.
  function splitList(el, flow) {
    var tail = el.cloneNode(false);
    while (overflows(flow) && el.children.length > 1) tail.insertBefore(el.lastElementChild, tail.firstChild);
    if (overflows(flow) || !tail.children.length) {
      while (tail.firstChild) el.appendChild(tail.firstChild);
      return null;
    }
    tail.classList.add('split-tail');
    return tail;
  }

  // Push the text below the address, date and info blocks when they run long.
  function clearBlocks(page, flow) {
    var lowest = 0;
    page.querySelectorAll('.addr, .info, .datebox').forEach(function (b) {
      lowest = Math.max(lowest, b.offsetTop + Math.max(b.offsetHeight, b.scrollHeight));
    });
    flow.style.top = '';
    var gap = parseFloat(getComputedStyle(flow).lineHeight) || 16;
    if (lowest + gap > flow.offsetTop) flow.style.top = lowest + gap + 'px';
  }

  function paginate(letter) {
    var first = letter.querySelector('.page');
    var flow = first.querySelector('.flow');
    var tpl = letter.querySelector('template.next');
    if (!ORIG.has(letter)) ORIG.set(letter, flow.innerHTML);
    letter.querySelectorAll('.page-next').forEach(function (p) {
      p.remove();
    });
    flow.innerHTML = ORIG.get(letter);
    clearBlocks(first, flow);
    var k = scaleOf(first);
    var blocks = Array.prototype.slice.call(flow.children);
    flow.innerHTML = '';
    var bad = 0;

    function nextPage() {
      var page = tpl.content.firstElementChild.cloneNode(true);
      letter.insertBefore(page, tpl);
      flow = page.querySelector('.flow');
    }

    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      flow.appendChild(b);
      var guard = 0;
      while (overflows(flow) && guard++ < 50) {
        var tail = null;
        if (b.matches('p.para')) tail = splitParagraph(b, flow, k);
        else if (b.matches('ul.para, ol.para')) tail = splitList(b, flow);
        if (tail) {
          nextPage();
          flow.appendChild(tail);
          b = tail;
          continue;
        }
        if (flow.children.length === 1) {
          bad++; // too tall for an empty page
          break;
        }
        var carry = [b];
        flow.removeChild(b);
        while (flow.children.length > 1 && flow.lastElementChild.classList.contains('keep')) {
          carry.unshift(flow.lastElementChild);
          flow.removeChild(flow.lastElementChild);
        }
        // The sign-off never starts a page alone: two lines of text come with it.
        if (carry[0].classList.contains('f-sign') && flow.children.length > 1) {
          var prev = flow.lastElementChild;
          var lines = prev.matches('p.para') ? Math.round(prev.getBoundingClientRect().height / lineHeight(prev, k)) : 0;
          var moved = lines >= 4 ? splitParagraph(prev, flow, k, lines - 2) : null;
          if (moved) carry.unshift(moved);
          else {
            carry.unshift(prev);
            flow.removeChild(prev);
          }
        }
        nextPage();
        carry.forEach(function (c) {
          flow.appendChild(c);
        });
      }
    }

    var pages = letter.querySelectorAll('.page');
    pages.forEach(function (page, n) {
      page.querySelectorAll('.pno').forEach(function (el) {
        el.textContent = (el.getAttribute('data-fmt') || '{n} / {total}').replace('{n}', n + 1).replace('{total}', pages.length);
        el.hidden = pages.length < 2;
      });
      page.querySelectorAll('.flow').forEach(function (f) {
        if (overflows(f)) bad++;
      });
    });
    letter.setAttribute('data-pages', String(pages.length));
    return { bad: bad, pages: pages.length };
  }

  function run() {
    var bad = 0;
    var pages = 0;
    document.querySelectorAll('.letter').forEach(function (letter) {
      var r = paginate(letter);
      bad += r.bad;
      pages += r.pages;
    });
    document.documentElement.setAttribute('data-pages', String(pages));
    document.documentElement.setAttribute('data-fit', bad ? 'overflow' : 'ok');
  }

  run();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
  addEventListener('load', run);
  addEventListener('beforeprint', run);
}

export const PAGINATE_SCRIPT = `(${paginateLetters.toString()})();`;
