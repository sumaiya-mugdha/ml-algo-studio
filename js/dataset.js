// Raw model coordinates and display bounds are independent.
(function (root) {
  function parse(raw, maxClasses = 3) {
    const rows = [];
    const labels = new Set();
    let columns;
    for (const [i, line] of raw.split(/\r?\n/).entries()) {
      if (!line.trim()) continue;
      const fields = line.trim().split(/[,;]/.test(line) ? /[,;]/ : /\s+/).map(v => v.trim());
      if (!rows.length && /^x$/i.test(fields[0]) && /^y$/i.test(fields[1])) continue;
      const [a,b,name = '0'] = fields;
      columns ??= fields.length;
      if (![2,3].includes(fields.length) || fields.length !== columns || !a || !b || !name ||
          ![a,b].every(v => Number.isFinite(Number(v)) && Math.abs(Number(v)) <= 1e6)) {
        throw Error('Row ' + (i+1) + ' needs x, y and an optional label. Use finite coordinates within ±1,000,000.');
      }
      labels.add(name);
      if (labels.size > maxClasses) throw Error('This model supports up to ' + maxClasses + ' classes.');
      rows.push({x:Number(a), y:Number(b), name});
      if (rows.length > 500) throw Error('Use at most 500 points for live visualization.');
    }
    if (!rows.length) throw Error('No data rows found.');
    const names = [];
    for (const name of labels) if (/^[012]$/.test(name) && Number(name)<maxClasses) names[Number(name)] = name;
    for (const name of labels) if (!names.includes(name)) {
      const slot = names.findIndex(v => v === undefined);
      names[slot < 0 ? names.length : slot] = name;
    }
    // Encode sparse IDs (e.g. 0, 2) contiguously without losing exported names.
    const dense = names.filter(name => name !== undefined);
    names.splice(0,names.length,...dense);
    const points = rows.map(({x,y,name}) => ({x,y,label:names.indexOf(name)}));
    return {points,names};
  }
  function extent(points) {
    return points.reduce((r,p) => Math.max(r, Math.ceil(Math.max(Math.abs(p.x),Math.abs(p.y))*1.1)),5);
  }
  function serialize(points,names) {
    return points.map(p => [p.x,p.y,names[p.label] ?? p.label].join(',')).join('\n');
  }
  const api = {parse,extent,serialize};
  if (typeof module !== 'undefined') module.exports = api;
  else root.MLData = api;
})(globalThis);
