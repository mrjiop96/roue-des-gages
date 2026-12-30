// Lecture anonyme du chat Twitch : aucun compte, aucun mot de passe, impossible d'écrire.
function lireMessage(ligne) {
  const m = /^@(\S+) :(\w+)!\S+ PRIVMSG #\w+ :(.*)$/.exec(ligne);
  if (!m) return null;
  const infos = Object.fromEntries(m[1].split(';').map((p) => { const i = p.indexOf('='); return [p.slice(0, i), p.slice(i + 1)]; }));
  const badges = (infos.badges || '').split(',').map((b) => b.split('/')[0]);
  return {
    nom: infos['display-name'] || m[2],
    texte: m[3].trim(),
    streamer: badges.includes('broadcaster'),
    modo: infos.mod === '1' || badges.some((b) => ['broadcaster', 'moderator', 'lead_moderator'].includes(b)),
  };
}

function ecouterChat(chaine, surMessage, surEtat) {
  let attente = 1000;
  (function connecter() {
    const ws = new WebSocket('wss://irc-ws.chat.twitch.tv:443');
    ws.onopen = () => {
      ws.send('CAP REQ :twitch.tv/tags');
      ws.send('NICK justinfan' + Math.floor(10000 + Math.random() * 80000));
      ws.send('JOIN #' + chaine.toLowerCase());
    };
    ws.onmessage = (e) => {
      for (const ligne of e.data.split('\r\n')) {
        if (ligne.startsWith('PING')) ws.send('PONG' + ligne.slice(4));
        else if (/ 366 /.test(ligne)) { attente = 1000; surEtat(true); }
        else if (/^\S+ RECONNECT/.test(ligne)) ws.close();
        else { const m = lireMessage(ligne); if (m) surMessage(m); }
      }
    };
    ws.onclose = () => { surEtat(false); setTimeout(connecter, attente); attente = Math.min(attente * 2, 60000); };
  })();
}

if (typeof module !== 'undefined') module.exports = { lireMessage };
