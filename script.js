// <!--script src="https://ymmtdisk.com/script.js"></script-->
// <script type="text/javascript">
/**
 * 括弧の文字列にspan設定
 * innerHTMLを書き換えるとiframeが再読み込みされるため、括弧の範囲だけをspanで囲む
 */
function spanParentheses(expr)
{
  jQuery(expr).each(function(){
    var root = this;
    var matches = Array.from(root.textContent.matchAll(/（(?:[^（）]*|[^（）]*（[^）]*）[^（）]*)）/g));
    // 囲むとテキストノードが分割されるため、後ろから処理する
    matches.reverse().forEach(function(match){
      var start = match.index;
      var end = start + match[0].length;
      var range = document.createRange();
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      var pos = 0;
      var node;
      while (node = walker.nextNode()) {
        var next = pos + node.data.length;
        if (pos <= start && start < next) range.setStart(node, start - pos);
        if (end <= next) {
          range.setEnd(node, end - pos);
          break;
        }
        pos = next;
      }
      var parent = range.startContainer.parentNode;
      // タグをまたぐ括弧と、処理済みの括弧は対象外
      if (parent !== range.endContainer.parentNode || parent.closest("span.parentheses")) return;
      var span = document.createElement("span");
      span.className = "parentheses";
      range.surroundContents(span);
    });
  });
}

jQuery(function($) {
  // console.log(location.protocol+"//"+location.hostname+location.pathname);

  var ua = navigator.userAgent;
  if (
    ua.indexOf("iPhone") > 0 ||
    ua.indexOf("iPod") > 0 ||
    (ua.indexOf("Android") > 0 && ua.indexOf("Mobile") > 0)
  ) {
    ua = "mobile";
  } else if (ua.indexOf("iPad") > 0 || ua.indexOf("Android") > 0) {
    ua = "tablet";
  } else {
    ua = "pc";
  }

  // [PC・スマホ]サイト上の画像の保存をできる限り阻止する対策法 | hi-posi Front-End blog http://hi-posi.co.jp/tech/?p=232
  $("img").on("contextmenu", function() {
    return false;
  });

  /**
   * 括弧書きの装飾
   */
  spanParentheses(".entry-content :header, .entry-content p, .entry-content li");
  // コメント部分にも適用を試みる。
  // 非推奨になった Mutation events を Mutation Observers に置き換えよう - ログろいど
  // https://logroid.blogspot.com/2013/07/javascript-dom-mutation-events-observer.html
  var mo = new MutationObserver(function(){
    spanParentheses(".comment-content p, .comment-content li");
  });
  // 固定ページや一覧ページには.comment-boxがない
  $(".comment-box").each(function(){
    mo.observe(this, {
      childList: true,
      subtree: true
    });
  });

  /**
   * hostnameを判別して、外部サイトへのリンクは新しいタブで開く
   */
  $("a[href^='http']").each(function(){
    if(!$(this).is('[href*="' + location.hostname + '"]'))
    {
      $(this)
        .attr({ target: "_blank" });
    }
      // .not('[href*="' + location.hostname + '"]')
    if($(this).is('[href*="amazon\.co\.jp"]') || $(this).is('[href*="amzn\.to"]') || $(this).is('[href*="\/\/link\.amazon\/"]'))
    {
      $(this)
        .addClass("amzn_link");
    }
    else if($(this).is('[href*="d.hatena.ne.jp"]'))
    {
      $(this)
        .addClass("hatena_keyword");
    }
    else
    {
      $(this)
        .addClass("external_link");
    }
  });

  /**
   * #で始まるリンクをクリックしたら実行されます
   * http://code-life.hatenablog.com/entry/2015/10/19/225957
   */
  $("a[href^='#']").click(scrollToAnchor);
  // はてなブログが見出しに付けるリンクは後から追加されることがあるため、記事本文でも受け取る
  $(".entry-content").on("click", "a.heading-anchor-link", scrollToAnchor);

  function scrollToAnchor() {
    // スクロールの速度
    var speed = 400; // ミリ秒で記述
    var href = $(this).attr("href");
    // 脚注の「:」やURLエンコードされた日本語はセレクタとして解釈できないため、idで探す
    var id = href.slice(1);
    var target = id == ""
      ? document.documentElement
      : document.getElementById(id) || document.getElementById(decodeURIComponent(id));
    if (!target) return; // 行き先がなければブラウザの動作に任せる
    var adjust = 0;
    if ($("#header")) {
      if (ua == "pc") {
        adjust = -40;
      } else {
        adjust = 0;
      }
    }
    var position = $(target).offset().top + adjust;
    $("body,html").animate({ scrollTop: position }, speed, "swing");
    return false;
  }

  /**
   * リンクリストにはてブ画像を付加
   * 2019/01/09
   * 2020/02/25 表示仕様を変更。.entry-content全体に適用。
   */
  $(".entry-content a").not(".keyword").not(".entry-see-more").each(function(i, obj) {
    var $item = $(obj);
    var href = $item.attr("href");
    if (!href || !href.match(/^(https?:\/)?\//i)) return; // hrefなし、アンカー、mailto:などであれば次へ
    $item.after(hateb(href));
  });

  /**
   * はてブ画像作成
   * 20140730 はてブ数を表示 http://h2plus.biz/hiromitsu/entry/484
   */
  function hateb(url) {
    // http://iwb.jp/jquery-abbr-text/
    if (url.match(/^\/\//)) {
      url = "https:" + url;
    } else if (url.match(/^\//)) {
      url = "https://blog.ymmtdisk.jp" + url;
    }
    var hateb_api = "https://b.hatena.ne.jp/entry/";
    // 画像はリンクが画面に近づいてから読み込む
    var $hateb_icon = $("<img />", { "data-src": hateb_api + "image/" + url });
    var css_class = "hateb_link ready";
    return $("<a/>", {
      href: hateb_api + url,
      class: css_class,
      target: "_blank"
    }).append($hateb_icon);
  }

  /**
   * はてブ画像の遅延読み込み
   * ページの読み込み完了を待たせないよう、完了後に、画面に近いリンクの分から読み込む。
   * はてブ0件(幅1pxの画像)と読み込み失敗のときは、readyを外さず非表示のままにする。
   */
  function loadHatebImage(link) {
    var img = link.querySelector("img");
    img.onload = function() {
      if (img.naturalWidth > 1) $(link).removeClass("ready");
    };
    img.src = img.getAttribute("data-src");
  }

  function observeHatebLinks() {
    var $links = $("a.hateb_link");
    if (!("IntersectionObserver" in window)) {
      $links.each(function(i, link) { loadHatebImage(link); });
      return;
    }
    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        loadHatebImage(entry.target.nextElementSibling);
      });
    }, { rootMargin: "600px 0px" });
    // はてブ画像は読み込むまで非表示で位置を持たないため、直前にある元のリンクを監視する
    $links.each(function(i, link) { observer.observe(link.previousElementSibling); });
  }

  if (document.readyState === "complete") {
    observeHatebLinks();
  } else {
    $(window).on("load", observeHatebLinks);
  }

  /**
   * Markdownの脚注をツールチップで表示
   * 20151222 ライブラリ依存しないように修正
   * 20160120 smallipopでの表示は廃止
   * CSSやJavaScriptでツールチップを表示させる方法まとめ | アンギス http://unguis.cre8or.jp/web/1934
   */
   $("sup[id^=fnref]").each(function(i, sup) {
    $ref = $(
      $(sup)
        .find("a")
        .get(0)
    );
    var $note = $(".footnotes li" + $ref.attr("href").replace("\:","\\:"));
    $ref
      .attr("title", $note.text().slice(0, $note.text().length - 1))
      .text("[" + $ref.text() + "]");
  });
  /**
   * はてな記法の脚注をいじる
   */
  $("a[href^='#f-']").each(function(i, a_sup) {
	  $(a_sup).addClass("hatena-footnote");
  });

  /**
   * 記事下プロフィールを、タグ・スター・ソーシャル共有の下へ
   */
  if ($("footer.entry-footer div.entry-footer-modules")) {
    let $footer_modules = $("footer.entry-footer div.entry-footer-modules");
    $footer_modules.insertAfter($("footer.entry-footer div.social-buttons"));
  }
  /**
   * pagerを、タグ・スター・ソーシャル共有の下へ
   */
  if ($("body").hasClass("page-entry") && $("div.pager.pager-permalink.permalink")) {
    let $pager = $("div.pager.pager-permalink.permalink");
    $pager.clone(true).insertAfter($("footer.entry-footer div.social-buttons"));
  }

});
//</script>
