// 管理画面（/admin/）。スマホで使いやすいよう1ページ完結。※ このファイルのJSには バッククォートと ${ を使わないこと。
export const ADMIN_HTML = String.raw`<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>ブログ管理｜hanamomo</title>
<link rel="icon" href="/favicon.ico" sizes="48x48">
<style>
*{box-sizing:border-box}
body{margin:0;font:16px/1.7 "Zen Maru Gothic",system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;background:#fff8f3;color:#5a3f36}
header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;background:#fff;border-bottom:3px solid #f6c9d0;position:sticky;top:0;z-index:5}
header b{font-size:1.05rem}
header a,header button{font-size:.85rem}
main{max-width:760px;margin:0 auto;padding:16px}
h1{font-size:1.2rem;margin:6px 0 14px}
.card{background:#fff;border-radius:16px;padding:16px;margin:0 0 12px;box-shadow:0 10px 24px -20px rgba(107,74,62,.7)}
label{display:block;font-weight:700;font-size:.85rem;margin:14px 0 4px}
input[type=text],input[type=password],textarea,select{width:100%;font:inherit;padding:12px 14px;border:2px solid #f0dcd5;border-radius:12px;background:#fff;color:inherit}
textarea{min-height:46vh;line-height:1.8;resize:vertical}
input:focus,textarea:focus,select:focus{outline:none;border-color:#ee8497}
.btn{display:inline-block;font:inherit;font-weight:700;border:0;border-radius:99px;padding:12px 22px;background:#ee8497;color:#fff;cursor:pointer;text-decoration:none}
.btn.sub{background:#fbe9e5;color:#a8455a}
.btn.ghost{background:#fff;color:#a8455a;border:2px solid #f0cfd5}
.btn.red{background:#fff;color:#c43b3b;border:2px solid #f0c9c9}
.btn.sm{padding:6px 14px;font-size:.85rem}
.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.tb{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
.tb button{font:inherit;font-size:.85rem;font-weight:700;padding:8px 12px;border:2px solid #f0dcd5;border-radius:10px;background:#fff;color:#5a3f36;cursor:pointer}
.msg{padding:10px 14px;border-radius:12px;background:#eef4e8;color:#3f6b2f;margin:10px 0}
.msg.err{background:#fdeaea;color:#b13333}
.msg.warn{background:#fff6dd;color:#7a5a14}
.item{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.item h3{margin:0;font-size:1rem;line-height:1.5}
.item small{color:#9b7f74}
.pill{display:inline-block;font-size:.72rem;font-weight:700;padding:1px 10px;border-radius:99px;background:#eef4e8;color:#3f6b2f;margin-right:6px}
.pill.d{background:#f1ecea;color:#8a7a74}
.cover{display:flex;gap:12px;align-items:center}
.cover img{width:90px;height:90px;object-fit:cover;border-radius:12px;background:#fbf1ed}
#pv{position:fixed;inset:0;background:rgba(60,40,35,.5);display:none;z-index:20}
#pv>div{position:absolute;inset:3% 3%;background:#fff;border-radius:16px;overflow:hidden;display:flex;flex-direction:column}
#pv iframe{flex:1;border:0}
#pv .bar{padding:8px 12px;text-align:right;background:#fff8f3}
.hint{font-size:.8rem;color:#9b7f74;margin:4px 0}
</style></head><body>
<header><b>🐾 hanamomo ブログ管理</b><span class="row" id="top"></span></header>
<main id="app"><p>読み込み中…</p></main>
<div id="pv"><div><div class="bar"><button class="btn sm sub" id="pvx">閉じる</button></div><iframe id="pvf"></iframe></div></div>
<script>
(function(){
var app=document.getElementById("app"),top=document.getElementById("top");
function $(s,r){return (r||document).querySelector(s)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function api(path,body,raw){
  var o={method:body===undefined?"GET":"POST",headers:{"x-hm":"1"},credentials:"same-origin"};
  if(body!==undefined){ if(raw){o.body=body;o.headers["content-type"]=raw}else{o.body=JSON.stringify(body);o.headers["content-type"]="application/json"} }
  return fetch(path,o).then(function(r){return r.json().then(function(j){j._status=r.status;return j})});
}
function fmt(iso){var d=new Date(new Date(iso).getTime()+9*3600e3);return d.getUTCFullYear()+"/"+(d.getUTCMonth()+1)+"/"+d.getUTCDate()}
function setTop(authed){
  top.innerHTML=authed?'<a class="btn sm sub" href="/blog/" target="_blank">ブログを見る</a><button class="btn sm ghost" id="lo">ログアウト</button>':"";
  var b=$("#lo");if(b)b.onclick=function(){api("/api/logout",{}).then(start)};
}
function start(){
  api("/api/state").then(function(s){
    if(!s.configured){setTop(false);app.innerHTML='<div class="card"><h1>あと少しで使えます</h1><p class="msg warn">'+esc(s.problem||"設定が足りません")+'</p><p>Cloudflareの設定（パスワードの登録など）がまだのようです。手順はClaudeの案内を見てください。</p></div>';return}
    if(!s.authed){setTop(false);login();return}
    setTop(true);list();
  }).catch(function(){app.innerHTML='<p class="msg err">読み込めませんでした。電波の良いところで再読み込みしてください。</p>'});
}
function login(){
  app.innerHTML='<form class="card" id="lf" method="post" action="/api/login"><h1>ログイン</h1><label>ユーザー名（そのままで大丈夫です）</label><input type="text" name="username" autocomplete="username" value="hanamomo" readonly><label>パスワード</label><input type="password" id="pw" name="password" autocomplete="current-password"><p class="hint">一度ログインすると、この端末では1年間ログインしたままになります。ブラウザの「パスワードを保存」も使えます。</p><p id="m"></p><p><button class="btn" id="go" type="submit">ログイン</button></p></form>';
  var go=function(){api("/api/login",{password:$("#pw").value}).then(function(r){if(r.ok)start();else $("#m").innerHTML='<span class="msg err">'+esc(r.error||"ログインできませんでした")+'</span>'})};
  $("#lf").onsubmit=function(e){e.preventDefault();go()};
}
function list(msg){
  api("/api/posts").then(function(r){
    var h='<div class="row" style="justify-content:space-between"><h1>記事の一覧</h1><span class="row"><button class="btn sub" id="ac">アクセス数</button><button class="btn" id="nw">＋ 新しい記事</button></span></div>'+(msg?'<p class="msg">'+esc(msg)+'</p>':"");
    var ps=r.posts||[];
    if(!ps.length)h+='<div class="card"><p>まだ記事がありません。「＋ 新しい記事」から書いてみましょう。</p></div>';
    ps.forEach(function(p){
      h+='<div class="card item"><div><h3>'+esc(p.title)+'</h3><small><span class="pill'+(p.status==="published"?"":" d")+'">'+(p.status==="published"?"公開中":"下書き")+'</span>'+fmt(p.updated)+'</small></div><div class="row">'+(p.status==="published"?'<a class="btn sm sub" target="_blank" href="/blog/'+esc(p.slug)+'/">見る</a>':"")+(p.fixed?'<span class="pill d">Claude作成</span>':'<button class="btn sm" data-e="'+esc(p.id)+'">編集</button>')+'</div></div>';
    });
    app.innerHTML=h;
    $("#nw").onclick=function(){edit(null)};
    $("#ac").onclick=stats;
    [].forEach.call(app.querySelectorAll("[data-e]"),function(b){b.onclick=function(){edit(b.getAttribute("data-e"))}});
  });
}
function stats(){
  app.innerHTML="<p>集計しています…</p>";
  api("/api/stats").then(function(r){
    var ds=r.days||[];
    function sum(n,k){var t=0;for(var i=0;i<n&&i<ds.length;i++)t+=ds[i][k];return t}
    var mx=1;ds.forEach(function(d){if(d.v>mx)mx=d.v});
    var h='<div class="row" style="justify-content:space-between"><h1>アクセス数</h1><button class="btn sub" id="bk">← 記事の一覧</button></div>';
    h+='<div class="card"><table style="width:100%;border-collapse:collapse;text-align:center"><tr><th></th><th>きょう</th><th>きのう</th><th>7日間</th><th>30日間</th></tr>'+
      '<tr><th style="text-align:left">見た人（目安）</th><td><b>'+ds[0].u+'</b></td><td>'+(ds[1]?ds[1].u:0)+'</td><td>'+sum7u(ds)+'</td><td>'+sum30u(ds)+'</td></tr>'+
      '<tr><th style="text-align:left">ページが開かれた回数</th><td><b>'+ds[0].v+'</b></td><td>'+(ds[1]?ds[1].v:0)+'</td><td>'+sum(7,"v")+'</td><td>'+sum(30,"v")+'</td></tr></table>'+
      '<p class="hint">「見た人」は、1日のうちに同じ端末から何度開いても1人と数えます（日をまたぐと別の人として数えるため、7日間・30日間の人数は延べ人数です）。</p></div>';
    h+='<div class="card"><b>日ごとのようす</b>';
    ds.forEach(function(d){var w=Math.max(1,Math.round(d.v/mx*100));h+='<div class="row" style="flex-wrap:nowrap;margin:4px 0;font-size:.85rem"><span style="width:62px">'+d.d.slice(4,6)+"/"+d.d.slice(6)+'</span><span style="flex:1;background:#fbf1ed;border-radius:6px"><i style="display:block;height:14px;width:'+w+'%;background:#ee8497;border-radius:6px"></i></span><span style="width:96px;text-align:right">'+d.u+"人 / "+d.v+"回"+'</span></div>'});
    h+='</div>';
    function ev(n,mode,act,type){var t=0;for(var i=0;i<n&&i<ds.length;i++){var c=ds[i].e||{};for(var k in c){var x=k.split(".");if((!mode||x[0]===mode)&&x[1]===act&&(!type||x[2]===type))t+=c[k]}}return t}
    function table(title,rows){
      var t='<div class="card"><b>'+title+'</b><table style="width:100%;border-collapse:collapse;text-align:center;font-size:.88rem"><tr><th></th><th>きょう</th><th>きのう</th><th>30日間</th></tr>';
      rows.forEach(function(r){var y=ev(2,r[1],r[2],r[3])-ev(1,r[1],r[2],r[3]);t+='<tr style="border-top:1px solid #f6e3df"><th style="text-align:left">'+r[0]+'</th><td><b>'+ev(1,r[1],r[2],r[3])+'</b></td><td>'+y+'</td><td>'+ev(30,r[1],r[2],r[3])+'</td></tr>'});
      return t+'</table></div>';
    }
    var ny=table("お正月企画（通常版）",[["ページを開いた","n","view"],["LINEで送った","n","send"],["受け取って開いた","n","recv"],["結果を知らせた","n","reply"],["ほかの人に共有","n","share"]])+
      table("お正月企画（裏モード）",[["ページを開いた","u","view"],["LINEで送った","u","send"],["受け取って開いた","u","recv"],["結果を知らせた","u","reply"],["ほかの人に共有","u","share"]])+
      table("送られた種類",[["おみくじ","n","send","o"],["運勢","n","send","u"],["スクラッチ","n","send","s"],["カード開封","n","send","c"],["裏：10枚スクラッチ","u","send","sc"],["裏：連打ガチャ","u","send","tap"],["裏：ミームパック","u","send","p"],["裏：爆踊りDJ","u","send","d"],["裏：爆運スロット","u","send","sl"],["裏：福たたき","u","send","mg"],["裏：連打王","u","send","rd"],["裏：福つみタワー","u","send","tw"]])+
      '<p class="hint">※「送った」「共有」はボタンが押された回数です（実際に送信されたかはLINE側のためわかりません）。ログイン中の自分の操作は数えません。数え始めるのは、この機能を公開した後からです。多い日は1日700件で数えるのを止めます。</p>';
    h=h.replace('<div class="card">',ny+'<div class="card">');
    function top(isBlog,title){
      var m={};
      ds.slice(0,7).forEach(function(d){d.p.forEach(function(x){var b=x[0].indexOf("/blog/")===0&&x[0]!=="/blog/";if(isBlog!==b)return;var e=m[x[0]]||(m[x[0]]=[0,0]);e[0]+=x[1];e[1]+=x[2]})});
      var a=Object.keys(m).sort(function(a,b){return m[b][0]-m[a][0]}).slice(0,15);
      var t='<div class="card"><b>'+title+'（直近7日）</b>';
      if(!a.length)t+='<p class="hint">まだデータがありません。</p>';
      a.forEach(function(k){t+='<div class="row" style="flex-wrap:nowrap;justify-content:space-between;margin:6px 0;font-size:.88rem"><a href="'+esc(k)+'" target="_blank" style="word-break:break-all;color:#a8455a">'+esc(k)+'</a><span style="white-space:nowrap">'+m[k][1]+"人 / "+m[k][0]+"回"+'</span></div>'});
      return t+'</div>';
    }
    h+=top(true,"よく見られているブログ記事")+top(false,"よく見られているそのほかのページ");
    h+='<p class="hint">※おおよその数です。ログインしている自分のアクセスや、検索エンジンなどのロボットは数えません。数え始めたのは、この機能を公開した日からです。</p>';
    h+='<div class="card"><b>ゲームのランキング</b><div id="rk"><p class="hint">読み込み中…</p></div><p class="hint">不適切な名前は「消す」で削除できます。</p></div>';
    app.innerHTML=h;
    ranking();
    $("#bk").onclick=function(){list()};
  });
}
function ranking(){
  api("/api/rank-list").then(function(r){
    var box=$("#rk");if(!box)return;
    var a=r.list||[];
    box.innerHTML=a.length?a.map(function(x,i){var gn={mole:"福たたき",renda:"連打王",tower:"タワー"}[x.g]||"";return '<div class="row" style="flex-wrap:nowrap;justify-content:space-between;margin:6px 0;font-size:.9rem"><span>'+gn+' '+Number(x.i)+'位　'+esc(x.n)+'　'+Number(x.s)+'</span><button class="btn sm red" data-r="'+esc(x.id)+'" data-g="'+esc(x.g)+'">消す</button></div>'}).join(""):'<p class="hint">まだ記録がありません。</p>';
    [].forEach.call(box.querySelectorAll("[data-r]"),function(b){b.onclick=function(){if(confirm("この記録を消します。元に戻せません。よろしいですか？"))api("/api/rank-del",{id:b.getAttribute("data-r"),g:b.getAttribute("data-g")}).then(ranking)}});
  });
}
function sum7u(ds){var t=0;for(var i=0;i<7&&i<ds.length;i++)t+=ds[i].u;return t}
function sum30u(ds){var t=0;for(var i=0;i<30&&i<ds.length;i++)t+=ds[i].u;return t}
function edit(id){
  var load=id?api("/api/post?id="+encodeURIComponent(id)):Promise.resolve({post:{title:"",slug:"",body:"",tags:[],excerpt:"",cover:"",status:"draft"}});
  load.then(function(r){
    var p=r.post;if(!p){list("記事が見つかりませんでした");return}
    var dk="hm_draft_"+(id||"new"),saved=null;
    try{saved=JSON.parse(localStorage.getItem(dk)||"null")}catch(e){}
    app.innerHTML='<h1>'+(id?"記事を編集":"新しい記事")+'</h1>'+
    (saved&&(saved.body!==p.body||saved.title!==p.title)?'<p class="msg warn">保存していない書きかけがあります。<button class="btn sm" id="rs">復元する</button></p>':"")+
    '<div class="card"><label>タイトル</label><input type="text" id="t" maxlength="100">'+
    '<label>本文</label><div class="tb"><button data-k="h">見出し</button><button data-k="b">太字</button><button data-k="l">リンク</button><button data-k="li">リスト</button><button data-k="img">📷 写真を入れる</button></div>'+
    '<textarea id="b" placeholder="ここに本文を書きます。段落は、空の行で区切ります。"></textarea>'+
    '<p class="hint">見出しは「## 見出し」、リストは「- 」から始めます。上のボタンで入力できます。</p>'+
    '<input type="file" id="f" accept="image/*" hidden><p id="um"></p>'+
    '<label>ひとこと説明（検索結果に出る文。空なら本文の最初から自動）</label><input type="text" id="ex" maxlength="160">'+
    '<label>タグ（カンマ区切り。例：チワワ, お正月, スタンプ制作）</label><input type="text" id="tg">'+
    '<label>トップ画像</label><div class="cover"><img id="ci" alt="" hidden><div><button class="btn sm sub" id="cb" type="button">画像を選ぶ</button> <button class="btn sm ghost" id="cx" type="button">外す</button><p class="hint">空なら本文の最初の写真を使います。</p></div></div>'+
    '<label>ページのアドレス（半角英数とハイフン。空なら自動）</label><input type="text" id="sl" maxlength="60" placeholder="例：2026-newyear-stamp"></div>'+
    '<div class="card"><label>公開の設定</label><select id="st"><option value="draft">下書き（公開しない）</option><option value="published">公開する</option></select></div>'+
    '<p id="m"></p><div class="row"><button class="btn" id="sv">保存する</button><button class="btn sub" id="pr">プレビュー</button><button class="btn ghost" id="bk">一覧へ戻る</button>'+(id?'<button class="btn red" id="dl" style="margin-left:auto">削除</button>':"")+'</div>';
    var cover=p.cover||"";
    $("#t").value=p.title;$("#b").value=p.body;$("#ex").value=p.excerpt||"";$("#tg").value=(p.tags||[]).join(", ");$("#sl").value=p.slug||"";$("#st").value=p.status||"draft";
    function showCover(){var im=$("#ci");if(cover){im.src=cover;im.hidden=false}else{im.hidden=true}}
    showCover();
    var ta=$("#b");
    function ins(a,z,ph){var s=ta.selectionStart,e=ta.selectionEnd,v=ta.value,sel=v.slice(s,e)||ph||"";ta.value=v.slice(0,s)+a+sel+z+v.slice(e);ta.focus();ta.selectionStart=s+a.length;ta.selectionEnd=s+a.length+sel.length}
    function lineStart(){var s=ta.selectionStart,v=ta.value;return s===0||v.charAt(s-1)==="\n"?"":"\n"}
    [].forEach.call(app.querySelectorAll(".tb button"),function(b){b.onclick=function(){
      var k=b.getAttribute("data-k");
      if(k==="h")ins(lineStart()+"\n## ","\n\n","見出し");
      else if(k==="b")ins("**","**","太字にする文字");
      else if(k==="l"){var u=prompt("リンク先のアドレス（https://…）");if(u)ins("[","]("+u+")","リンクの文字")}
      else if(k==="li")ins(lineStart()+"- ","","項目");
      else if(k==="img"){pick=function(url){ins("\n\n![ここに写真の説明]("+url+")\n\n","","")};$("#f").click()}
    }});
    var pick=null;
    $("#cb").onclick=function(){pick=function(url){cover=url;showCover()};$("#f").click()};
    $("#cx").onclick=function(){cover="";showCover()};
    $("#f").onchange=function(){
      var f=this.files[0];this.value="";if(!f)return;
      $("#um").innerHTML='<span class="msg warn">写真を送っています…</span>';
      resize(f).then(function(blob){return api("/api/upload",blob,"image/jpeg")}).then(function(r){
        if(r.url){$("#um").innerHTML='<span class="msg">写真を入れました。</span>';if(pick)pick(r.url)}else $("#um").innerHTML='<span class="msg err">'+esc(r.error||"送れませんでした")+'</span>';
      }).catch(function(){$("#um").innerHTML='<span class="msg err">写真を送れませんでした</span>'});
    };
    function data(){return {id:id||undefined,title:$("#t").value.trim(),body:$("#b").value,excerpt:$("#ex").value.trim(),tags:$("#tg").value.split(/[,、，]/).map(function(x){return x.trim()}).filter(Boolean),cover:cover,slug:$("#sl").value.trim(),status:$("#st").value}}
    var timer=setInterval(function(){if(!document.getElementById("t")){clearInterval(timer);return}try{localStorage.setItem(dk,JSON.stringify(data()))}catch(e){}},2500);
    if($("#rs"))$("#rs").onclick=function(){$("#t").value=saved.title||"";$("#b").value=saved.body||"";$("#ex").value=saved.excerpt||"";$("#tg").value=(saved.tags||[]).join(", ");cover=saved.cover||"";showCover();$("#sl").value=saved.slug||""};
    $("#sv").onclick=function(){
      var d=data();if(!d.title){$("#m").innerHTML='<span class="msg err">タイトルを入れてください</span>';return}
      $("#sv").disabled=true;
      api("/api/post",d).then(function(r){$("#sv").disabled=false;
        if(r.ok){try{localStorage.removeItem(dk)}catch(e){}clearInterval(timer);list("保存しました"+(d.status==="published"?"（公開中）":"（下書き）"))}
        else $("#m").innerHTML='<span class="msg err">'+esc(r.error||"保存できませんでした")+'</span>';
      });
    };
    $("#pr").onclick=function(){var d=data();api("/api/preview",d).then(function(r){if(r.html){$("#pvf").srcdoc=r.html;$("#pv").style.display="block"}})};
    $("#bk").onclick=function(){if(confirm("一覧へ戻ります。保存していない内容は、次に開いたとき復元できます。"))list()};
    if($("#dl"))$("#dl").onclick=function(){if(confirm("この記事を削除します。元に戻せません。よろしいですか？"))api("/api/delete",{id:id}).then(function(){try{localStorage.removeItem(dk)}catch(e){}clearInterval(timer);list("削除しました")})};
  });
}
$("#pvx").onclick=function(){$("#pv").style.display="none"};
function resize(file){
  return createImageBitmap(file,{imageOrientation:"from-image"}).then(function(bm){
    var M=1600,w=bm.width,h=bm.height,k=Math.min(1,M/Math.max(w,h)),c=document.createElement("canvas");
    c.width=Math.round(w*k);c.height=Math.round(h*k);
    var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);
    return new Promise(function(res,rej){c.toBlob(function(b){b?res(b):rej()},"image/jpeg",0.86)});
  });
}
start();
})();
</script></body></html>`;
