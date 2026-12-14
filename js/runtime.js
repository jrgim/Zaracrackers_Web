/* Mini-motor de plantillas de la web de Zaracrackers (sin dependencias).
   Admite {{valor}}, <sc-if value>, <sc-for list as>, ref y eventos onClick/onChange/onSubmit. */
(function () {
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(patch, done) {
      Object.assign(this.state, typeof patch === 'function' ? patch(this.state, this.props) : patch);
      if (done) (this._done = this._done || []).push(done);
      if (this._render && !this._pending) { this._pending = true; Promise.resolve().then(this._render); }
    }
  }
  const SVG = 'http://www.w3.org/2000/svg';
  const CASE = { viewbox: 'viewBox', preserveaspectratio: 'preserveAspectRatio' };
  const EVENTS = { onclick: 'click', onchange: 'input', oninput: 'input', onsubmit: 'submit', onkeydown: 'keydown' };
  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  const look = (scope, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), scope);
  // un atributo que es solo {{x}} conserva el tipo del valor (funciones, listas, booleanos)
  function value(str, scope) {
    const one = /^\{\{\s*([^}]+?)\s*\}\}$/.exec(str);
    if (one) { const k = one[1]; return k === 'true' ? true : k === 'false' ? false : look(scope, k); }
    return str.replace(HOLE, (_, k) => { const v = look(scope, k); return v == null ? '' : v; });
  }
  // plantilla + valores -> arbol virtual
  function build(nodes, scope, svg) {
    return nodes.map((n) => {
      if (typeof n === 'string') return { text: String(value(n, scope) ?? '') };
      const [tag, attrs, kids] = n;
      if (tag === 'sc-if') return { tag: 'span', svg, a: { style: 'display: contents' }, c: value(attrs.value, scope) ? build(kids, scope, svg) : [] };
      if (tag === 'sc-for') {
        const out = [];
        (value(attrs.list, scope) || []).forEach((item, i) => {
          out.push({ tag: 'span', svg, a: { style: 'display: contents' }, c: build(kids, Object.assign({}, scope, { [attrs.as]: item, $index: i }), svg) });
        });
        return { tag: 'span', svg, a: { style: 'display: contents' }, c: out };
      }
      const isSvg = svg || tag === 'svg';
      const a = {};
      for (const k in attrs) if (!k.startsWith('hint-')) a[k] = value(attrs[k], scope);
      return { tag, svg: isSvg, a, c: build(kids, scope, isSvg) };
    });
  }
  function apply(el, v, refs) {
    const prev = el._a || (el._a = {});
    for (const k in v.a) {
      const val = v.a[k];
      if (k === 'ref') { if (prev.ref !== val && typeof val === 'function') refs.push([val, el]); prev.ref = val; continue; }
      if (EVENTS[k]) {
        const type = EVENTS[k]; el._h = el._h || {};
        if (!(type in el._h)) el.addEventListener(type, (e) => el._h[type] && el._h[type](e));
        el._h[type] = val; continue;
      }
      if (k === 'value' && 'value' in el) { if (el.value !== String(val ?? '')) el.value = val ?? ''; continue; }
      if (prev[k] === val) continue;           // no pisa estilos que cambia el propio script (el leon)
      prev[k] = val;
      const name = CASE[k] || k;
      if (val === false && !name.startsWith('aria-')) el.removeAttribute(name);
      else if (val == null) el.removeAttribute(name);
      else el.setAttribute(name, val === true && !name.startsWith('aria-') ? '' : String(val));
    }
  }
  function release(node) {
    if (node.nodeType !== 1) return;
    if (node._a && typeof node._a.ref === 'function') node._a.ref(null);
    node.childNodes.forEach(release);
  }
  function patch(parent, vnodes, refs) {
    vnodes.forEach((v, i) => {
      let el = parent.childNodes[i];
      const same = el && (v.text !== undefined ? el.nodeType === 3 : el.nodeType === 1 && el.localName === v.tag);
      if (!same) {
        const made = v.text !== undefined ? document.createTextNode(v.text) : v.svg ? document.createElementNS(SVG, v.tag) : document.createElement(v.tag);
        if (el) { release(el); parent.replaceChild(made, el); } else parent.appendChild(made);
        el = made;
      }
      if (v.text !== undefined) { if (el.nodeValue !== v.text) el.nodeValue = v.text; return; }
      apply(el, v, refs); patch(el, v.c, refs);
    });
    while (parent.childNodes.length > vnodes.length) { release(parent.lastChild); parent.removeChild(parent.lastChild); }
  }
  function mount(Component, template, defaults) {
    const comp = new Component(Object.assign({}, defaults));
    const host = document.getElementById('app');
    let mounted = false;
    comp._render = () => {
      comp._pending = false;
      const refs = [];
      const scope = Object.assign({}, comp.props, comp.renderVals ? comp.renderVals() : {});
      patch(host, build(template, scope, false), refs);
      refs.forEach(([fn, el]) => fn(el));      // cuando todo el arbol ya esta en la pagina
      if (!mounted) { mounted = true; comp.componentDidMount && comp.componentDidMount(); }
      else comp.componentDidUpdate && comp.componentDidUpdate();
      (comp._done || []).splice(0).forEach((f) => f());
    };
    comp._render();
    window.addEventListener('resize', () => comp.placeBubble && comp.placeBubble());
    if (location.hash) setTimeout(() => { const t = document.getElementById(location.hash.slice(1)); t && t.scrollIntoView(); }, 50);
    return comp;
  }
  window.DCLogic = DCLogic;
  window.ZC = { mount };
})();
