  // src/parts.js
  var parts = [];
  var muted = false;
  function mute(v) {
    muted = v;
  }
  var byKey = {};
  var byId = {};
  function part(node, info) {
    if (muted) return { node, ...info };
    const id = parts.length + 1;
    node.pickId = id;
    const p = Object.assign({ id, node, level: 1, sys: [], cat: "hw", anchor: [0, 0, 0], lines: [], short: "" }, info);
    if (byKey[p.key]) console.warn("dup key", p.key);
    parts.push(p);
    byKey[p.key] = p;
    byId[id] = p;
    node.ud.part = p;
    return p;
  }
  function point(parentNode, local, info) {
    if (muted) return { node: parentNode, ...info };
    const p = Object.assign({ id: 0, node: parentNode, level: 2, sys: [], cat: "el", anchor: local, lines: [], short: "", pointOnly: true }, info);
    p.id = 1e5 + parts.length;
    parts.push(p);
    byKey[p.key] = p;
    byId[p.id] = p;
    return p;
  }

