/* BentoKit: Bento components missing from the PX recreation (dropdown, phone number field,
   sidepanel, modal with sticky actions, file uploader, payment method, structured list, table,
   summary grid). Sizes, colours and states follow @adyen/bento-vue2 1.95 CSS; field label,
   description and error layout matches PXDesignSystem_25da7e.InputField so both sit together. */
(function () {
  function define() {
    if (window.BentoKit) return;
    var R = window.React;
    var h = R.createElement;
    var useState = R.useState, useRef = R.useRef, useEffect = R.useEffect;

    if (!document.getElementById('bento-kit-style')) {
      var st = document.createElement('style');
      st.id = 'bento-kit-style';
      st.textContent =
        '@keyframes bk-fade{from{opacity:0}to{opacity:1}}' +
        '@keyframes bk-slide{from{translate:100% 0}to{translate:0 0}}' +
        '@keyframes bk-rise{from{opacity:0;translate:0 24px}to{opacity:1;translate:0 0}}' +
        '.bk-scroll{scrollbar-color:var(--b-color-background-quaternary, #c4c8cc) transparent}' +
        '.bk-focus:focus-visible{outline:none;box-shadow:0 0 0 1px var(--b-color-background-primary),0 0 0 3px rgba(15,117,220,0.8)}' +
        '.bk-link{font:inherit;color:var(--b-color-link-quiet);text-decoration:underline;border-radius:var(--b-border-radius-xs);cursor:pointer}' +
        '.bk-link:hover,.bk-link:active{color:var(--b-color-link-quiet);text-decoration:none}' +
        '.bk-link:focus-visible{outline:none;box-shadow:0 0 0 1px var(--b-color-background-primary),0 0 0 3px rgba(15,117,220,0.8)}' +
        '.bk-link--quiet{text-decoration:none}.bk-link--quiet:hover{color:var(--b-color-link-quiet-hover)}.bk-link--quiet:hover,.bk-link--quiet:focus-visible{text-decoration:underline}' +
        '.bk-link--primary{color:var(--b-color-link-primary)}.bk-link--primary:hover{color:var(--b-color-link-primary-hover)}';
      document.head.appendChild(st);
    }

    var DS = function () { return window.PXDesignSystem_25da7e || {}; };
    function Icon(p) {
      var I = DS().Icon;
      return I ? h(I, p) : h('span', { style: { display: 'inline-block', width: p.size || 16, height: p.size || 16 } });
    }
    function IconBtn(p) {
      var B = DS().IconButton;
      return B ? h(B, p) : null;
    }
    var BODY = { fontFamily: 'var(--b-text-body-font-family)', fontSize: 'var(--b-text-body-font-size)', lineHeight: 'var(--b-text-body-line-height)' };
    var CAPTION = { fontFamily: 'var(--b-text-body-font-family)', fontSize: 'var(--b-text-caption-font-size)', lineHeight: 'var(--b-text-caption-line-height)' };
    var C = {
      ink: 'var(--b-color-label-primary)', sec: 'var(--b-color-label-secondary)', dis: 'var(--b-color-label-disabled)',
      crit: 'var(--b-color-label-critical)', outline: 'var(--b-color-outline-tertiary)', active: 'var(--b-color-outline-tertiary-active)',
      outlineDis: 'var(--b-color-outline-disabled)', outlineCrit: 'var(--b-color-outline-critical)',
      bg: 'var(--b-color-background-primary)', bgDis: 'var(--b-color-background-disabled)', bgSec: 'var(--b-color-background-secondary)',
      sep: 'var(--b-color-separator-primary)',
      optHover: 'var(--b-color-background-modal-hover, var(--b-color-background-primary-hover))',
      optSel: 'var(--b-color-background-modal-active, var(--b-color-background-primary-active))'
    };
    var LOGO_CDN = 'https://checkoutshopper-live.cdn.adyen.com/checkoutshopper/images/logos/';
    var toKata = function (s) { return String(s || '').replace(/[\u3041-\u3096]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 0x60); }); };
    var uid = 0;
    function useUid(prefix) { var r = useRef(null); if (r.current == null) r.current = prefix + '-' + (++uid); return r.current; }

    function useOutside(ref, open, close) {
      useEffect(function () {
        if (!open) return undefined;
        var fn = function (e) { if (ref.current && !ref.current.contains(e.target)) close(); };
        document.addEventListener('mousedown', fn);
        return function () { document.removeEventListener('mousedown', fn); };
      }, [open]);
    }

    function FieldShell(p) {
      return h('div', { style: Object.assign({ display: 'flex', flexDirection: 'column', minWidth: 0 }, p.style) },
        p.label ? h('label', { htmlFor: p.htmlFor, id: p.labelId, style: Object.assign({}, BODY, { fontWeight: 'var(--b-text-body-stronger-font-weight)', color: C.ink, marginBottom: 'var(--b-spacer-020)' }) }, p.label) : null,
        p.description ? h('span', { style: Object.assign({}, CAPTION, { color: C.sec, marginBottom: 'var(--b-spacer-040)' }) }, p.description) : null,
        p.children,
        p.errorMessage || p.hint ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 'var(--b-spacer-020)', marginTop: 'var(--b-spacer-040)' } },
          p.errorMessage ? h('span', { style: Object.assign({}, CAPTION, { color: C.crit }) }, p.errorMessage) : null,
          p.hint ? h('span', { style: Object.assign({}, CAPTION, { color: C.sec }) }, p.hint) : null) : null);
    }

    function Listbox(p) {
      var ref = useRef(null);
      useEffect(function () {
        var el = ref.current && ref.current.querySelector('[data-active="true"]');
        if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
      }, [p.active, p.options.length]);
      return h('div', {
        ref: ref, id: p.id, role: 'listbox', className: 'bk-scroll',
        style: { position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, minWidth: p.minWidth || 0, zIndex: 'var(--b-z-index-dropdown)', background: 'var(--b-color-background-modal)', borderRadius: 'var(--b-border-radius-m)', boxShadow: 'var(--b-shadow-medium-border)', maxHeight: p.maxHeight || 340, overflowY: 'auto', padding: 'var(--b-spacer-020) 0', boxSizing: 'border-box' }
      }, p.options.length ? p.options.map(function (o, i) {
        var sel = o.value === p.value;
        var act = i === p.active;
        return h('div', {
          key: String(o.value), role: 'option', 'aria-selected': sel ? 'true' : 'false', 'data-active': act ? 'true' : 'false', 'data-value': o.value,
          onMouseDown: function (e) { e.preventDefault(); },
          onMouseEnter: function () { p.setActive(i); },
          onClick: function () { p.onPick(o); },
          style: Object.assign({}, BODY, { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--b-spacer-040) var(--b-spacer-070)', cursor: 'pointer', color: C.ink, overflowWrap: 'anywhere', background: sel ? C.optSel : (act ? C.optHover : 'transparent') })
        },
          o.logo ? h('img', { src: LOGO_CDN + o.logo + '.svg', alt: '', width: 40, height: 26, style: { display: 'block', flexShrink: 0, marginRight: 'var(--b-spacer-060)' } }) : null,
          h('span', { lang: o.lang, style: { display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 } },
            h('span', null, o.label),
            o.description ? h('span', { style: { color: C.sec, marginTop: 'var(--b-spacer-020)' } }, o.description) : null),
          sel ? h('span', { style: { display: 'flex', alignItems: 'center', marginLeft: 'var(--b-spacer-070)', flexShrink: 0 } }, h(Icon, { name: 'checkmark', size: 16 })) : null);
      }) : h('div', { style: Object.assign({}, BODY, { padding: 'var(--b-spacer-040) var(--b-spacer-070)', color: C.sec }) }, p.emptyText || 'No results'));
    }

    function useListNav(list, value, onPick, setOpenState, open) {
      var a = useState(-1); var active = a[0], setActive = a[1];
      var openList = function () { setOpenState(true); var i = list.findIndex(function (o) { return o.value === value; }); setActive(i < 0 ? 0 : i); };
      var onKey = function (e, close) {
        if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) openList(); else setActive(Math.min(list.length - 1, active + 1)); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); if (open) setActive(Math.max(0, active - 1)); }
        else if (e.key === 'Enter' || (e.key === ' ' && !e.target.value && e.target.tagName !== 'INPUT')) {
          e.preventDefault();
          if (open && list[active]) onPick(list[active]); else if (!open) openList();
        }
        else if (e.key === 'Escape') { if (open) { e.preventDefault(); close(); } }
        else if (e.key === 'Tab') close();
      };
      return { active: active, setActive: setActive, openList: openList, onKey: onKey };
    }

    /* Single-select dropdown. options: [{ value, label, description?, selectedLabel?, search?, lang? }].
       onChange(value, option). filterable switches the textbox to a search input while open. */
    function Dropdown(p) {
      var options = p.options || [];
      var o1 = useState(false); var open = o1[0], setOpen = o1[1];
      var q1 = useState(''); var q = q1[0], setQ = q1[1];
      var f1 = useState(false); var focus = f1[0], setFocus = f1[1];
      var hv = useState(false); var hover = hv[0], setHover = hv[1];
      var root = useRef(null); var ctl = useRef(null);
      var lbId = useUid('bk-lb');
      var dis = !!(p.disabled || p.readonly);
      var ql = q.trim().toLowerCase();
      var qk = toKata(ql);
      var list = p.filterable && ql ? options.filter(function (o) {
        var hay = String(o.search || (o.label + ' ' + (o.description || ''))).toLowerCase();
        return hay.indexOf(ql) !== -1 || hay.indexOf(qk) !== -1;
      }) : options;
      var sel = options.find(function (o) { return o.value === p.value; });
      var close = function () { setOpen(false); setQ(''); };
      var pick = function (o) {
        close();
        if (p.onChange) p.onChange(o.value, o);
        setTimeout(function () { if (ctl.current) ctl.current.focus({ preventScroll: true }); }, 0);
      };
      var nav = useListNav(list, p.value, pick, setOpen, open);
      useOutside(root, open, close);
      var err = !!p.errorMessage;
      var border = C.outline;
      if (dis) border = C.outlineDis;
      else if (focus || open) border = C.active;
      else if (err) border = C.outlineCrit;
      else if (hover) border = C.active;
      var labelColor = sel ? (dis ? C.dis : C.ink) : (dis ? C.dis : C.sec);
      var ctrlCommon = {
        id: p.id, ref: ctl, role: 'combobox', 'aria-expanded': open ? 'true' : 'false', 'aria-controls': lbId, 'aria-haspopup': 'listbox',
        'aria-invalid': err ? 'true' : undefined, 'aria-label': p.label ? undefined : (p.ariaLabel || p.placeholder),
        onFocus: function () { setFocus(true); }, onBlur: function () { setFocus(false); },
        onKeyDown: function (e) { nav.onKey(e, close); }
      };
      var textStyle = Object.assign({}, BODY, { flex: 1, minWidth: 0, height: 34, padding: 0, border: 0, outline: 'none', background: 'transparent', color: labelColor, cursor: 'inherit', textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' });
      var control = p.filterable && open
        ? h('input', Object.assign({}, ctrlCommon, {
            autoFocus: true, value: q, placeholder: p.filterPlaceholder || (sel ? (sel.selectedLabel || sel.label) : (p.placeholder || 'Select')),
            'aria-autocomplete': 'list', autoComplete: 'off', spellCheck: false,
            onChange: function (e) { setQ(e.target.value); nav.setActive(0); },
            style: Object.assign({}, textStyle, { color: C.ink, cursor: 'text' })
          }))
        : h('button', Object.assign({}, ctrlCommon, { type: 'button', disabled: dis, lang: sel && sel.lang, style: textStyle }),
            sel ? (sel.selectedLabel || sel.label) : (p.placeholder || 'Select'));
      return h(FieldShell, { label: p.label, htmlFor: p.id, description: p.description, errorMessage: p.errorMessage, hint: p.hint, style: p.style },
        h('div', { ref: root, style: { position: 'relative' } },
          h('div', {
            onMouseEnter: function () { setHover(true); }, onMouseLeave: function () { setHover(false); },
            onClick: function () { if (dis) return; if (!open) { nav.openList(); if (ctl.current) ctl.current.focus({ preventScroll: true }); } else if (!p.filterable) close(); },
            style: { display: 'flex', alignItems: 'center', gap: 'var(--b-spacer-060)', minHeight: 36, padding: '0 var(--b-spacer-060)', boxSizing: 'border-box', background: dis ? C.bgDis : C.bg, border: '1px solid ' + border, outline: (focus || open) && !dis ? '0.5px solid ' + C.active : 'none', borderRadius: 'var(--b-border-radius-m)', cursor: dis ? 'not-allowed' : (p.filterable && open ? 'text' : 'pointer'), transition: 'border-color 100ms linear' }
          }, p.staticValue ? h(LangTag, { lang: p.staticLang, style: { marginLeft: 'calc(var(--b-spacer-020) - var(--b-spacer-060))', marginRight: 0 } }, p.staticValue) : null, control,
            h('span', { style: { display: 'flex', alignItems: 'center', color: dis ? C.dis : C.ink, pointerEvents: 'none', flexShrink: 0 } }, h(Icon, { name: open ? 'chevron-up' : 'chevron-down', size: 16 }))),
          open ? h(Listbox, { id: lbId, options: list, value: p.value, active: nav.active, setActive: nav.setActive, onPick: pick, emptyText: p.emptyText, maxHeight: p.maxHeight }) : null));
    }

    /* Language chip shown inside a field, like Bento's static value (EN / 漢字 / カナ). */
    function LangTag(p) {
      return h('span', { lang: p.lang, 'aria-hidden': 'true', style: Object.assign({}, BODY, { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, minWidth: 44, height: 28, margin: '0 0 0 var(--b-spacer-020)', padding: '0 var(--b-spacer-030)', boxSizing: 'border-box', background: C.bgSec, borderRadius: 'var(--b-border-radius-s)', color: C.sec, whiteSpace: 'nowrap' }, p.style) }, p.children);
    }
    /* Text input with a language chip in front. Used inside FieldGroup, so it has no label of its own:
       pass ariaLabel (for example "City, Kanji"). */
    function LangInput(p) {
      var f1 = useState(false); var focus = f1[0], setFocus = f1[1];
      var err = !!p.errorMessage;
      var ro = !!p.readonly;
      var border = err ? C.outlineCrit : focus ? C.active : C.outline;
      return h(FieldShell, { errorMessage: p.errorMessage, hint: p.hint, style: p.style },
        h('div', { style: { display: 'flex', alignItems: 'center', height: 36, boxSizing: 'border-box', background: ro ? C.bgDis : C.bg, border: '1px solid ' + border, outline: focus && !err && !ro ? '0.5px solid ' + C.active : 'none', borderRadius: 'var(--b-border-radius-m)' } },
          p.tag ? h(LangTag, { lang: p.tagLang }, p.tag) : null,
          h('input', {
            id: p.id, type: 'text', value: p.value == null ? '' : p.value, placeholder: p.placeholder, readOnly: ro, lang: p.lang, onChange: p.onChange,
            'aria-label': p.ariaLabel, 'aria-invalid': err ? 'true' : undefined,
            onFocus: function () { setFocus(true); }, onBlur: function () { setFocus(false); },
            style: Object.assign({}, BODY, { flex: 1, minWidth: 0, border: 0, outline: 'none', background: 'transparent', color: ro ? C.dis : C.ink, margin: 'var(--b-spacer-040) var(--b-spacer-060)', padding: 0 })
          })));
    }
    /* One field asked for in several languages: label and description once, then one row per language. */
    function FieldGroup(p) {
      var id = useUid('bk-fg');
      return h('div', { role: 'group', 'aria-labelledby': id, id: p.id, style: { display: 'flex', flexDirection: 'column', minWidth: 0 } },
        h('span', { id: id, style: Object.assign({}, BODY, { fontWeight: 'var(--b-text-body-stronger-font-weight)', color: C.ink, marginBottom: 'var(--b-spacer-020)' }) }, p.label),
        p.description ? h('span', { style: Object.assign({}, CAPTION, { color: C.sec, marginBottom: 'var(--b-spacer-040)' }) }, p.description) : null,
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 'var(--b-spacer-040)' } }, p.children));
    }

    /* Bento InputFieldPhoneNumber: country code dropdown inside the input box. */
    function PhoneField(p) {
      var opts = p.dialOptions || [];
      var o1 = useState(false); var open = o1[0], setOpen = o1[1];
      var f1 = useState(false); var focus = f1[0], setFocus = f1[1];
      var hv = useState(false); var hover = hv[0], setHover = hv[1];
      var root = useRef(null); var dialRef = useRef(null);
      var lbId = useUid('bk-dial');
      var close = function () { setOpen(false); };
      var pick = function (o) { close(); if (p.onDialChange) p.onDialChange(o.value, o); setTimeout(function () { if (dialRef.current) dialRef.current.focus({ preventScroll: true }); }, 0); };
      var nav = useListNav(opts, p.dial, pick, setOpen, open);
      useOutside(root, open, close);
      var err = !!p.errorMessage;
      var dis = !!p.disabled;
      var border = dis ? C.outlineDis : (focus || open) ? C.active : err ? C.outlineCrit : hover ? C.active : C.outline;
      var sel = opts.find(function (o) { return o.value === p.dial; });
      return h(FieldShell, { label: p.label, htmlFor: p.id, description: p.description, errorMessage: p.errorMessage, hint: p.hint, style: p.style },
        h('div', { ref: root, style: { position: 'relative' } },
          h('div', {
            onMouseEnter: function () { setHover(true); }, onMouseLeave: function () { setHover(false); },
            style: { display: 'flex', alignItems: 'center', height: 36, boxSizing: 'border-box', background: dis ? C.bgDis : C.bg, border: '1px solid ' + border, outline: (focus || open) && !dis ? '0.5px solid ' + C.active : 'none', borderRadius: 'var(--b-border-radius-m)' }
          },
            h('button', {
              id: p.id ? p.id + '-dial' : undefined, ref: dialRef, type: 'button', disabled: dis || p.dialDisabled, className: 'bk-focus',
              'aria-label': 'Country code' + (sel ? ', ' + sel.label : ''), 'aria-haspopup': 'listbox', 'aria-expanded': open ? 'true' : 'false', 'aria-controls': lbId,
              onClick: function () { if (open) close(); else nav.openList(); },
              onKeyDown: function (e) { nav.onKey(e, close); },
              onFocus: function () { setFocus(true); }, onBlur: function () { setFocus(false); },
              style: Object.assign({}, BODY, { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--b-spacer-020)', height: 28, minWidth: 70, margin: '0 0 0 var(--b-spacer-020)', padding: '0 var(--b-spacer-030)', border: 0, borderRadius: 'var(--b-border-radius-s)', background: dis ? C.bgDis : C.bgSec, color: dis ? C.dis : C.ink, cursor: dis || p.dialDisabled ? 'not-allowed' : 'pointer', flexShrink: 0 })
            }, h('span', null, p.dial || '+'), h('span', { style: { display: 'flex', paddingLeft: 2 } }, h(Icon, { name: open ? 'chevron-up' : 'chevron-down', size: 16 }))),
            h('input', {
              id: p.id, type: 'tel', value: p.value == null ? '' : p.value, placeholder: p.placeholder, disabled: dis, onChange: p.onChange,
              'aria-invalid': err ? 'true' : undefined, autoComplete: 'tel-national',
              onFocus: function () { setFocus(true); }, onBlur: function () { setFocus(false); },
              style: Object.assign({}, BODY, { flex: 1, minWidth: 0, border: 0, outline: 'none', background: 'transparent', color: dis ? C.dis : C.ink, margin: 'var(--b-spacer-040) var(--b-spacer-060)', padding: 0 })
            })),
          open ? h(Listbox, { id: lbId, options: opts, value: p.dial, active: nav.active, setActive: nav.setActive, onPick: pick, maxHeight: 280 }) : null));
    }

    function useEscape(open, onClose) {
      useEffect(function () {
        if (!open) return undefined;
        var fn = function (e) { if (e.key === 'Escape' && !e.defaultPrevented && onClose) onClose(); };
        document.addEventListener('keydown', fn);
        return function () { document.removeEventListener('keydown', fn); };
      }, [open, onClose]);
    }

    /* Bento Sidepanel + SidepanelPage: 33% wide, 480–680px, sticky header and actions. */
    function Sidepanel(p) {
      var open = p.open !== false;
      useEscape(open, p.onClose);
      if (!open) return null;
      return h('div', { style: { position: 'fixed', inset: 0, zIndex: 9996 } },
        h('div', { onClick: p.onClose, style: { position: 'absolute', inset: 0, background: 'rgba(0,18,34,0.5)', animation: 'bk-fade 250ms linear' } }),
        h('div', {
          role: 'dialog', 'aria-modal': 'true', 'aria-label': p.title,
          style: Object.assign({}, BODY, { position: 'absolute', top: 0, right: 0, bottom: 0, width: p.width || 'clamp(480px, 33vw, 680px)', maxWidth: '100%', display: 'flex', flexDirection: 'column', background: 'var(--b-color-background-modal)', borderRadius: 'var(--b-border-radius-l) 0 0 var(--b-border-radius-l)', overflow: 'hidden', boxShadow: 'var(--b-shadow-high)', color: C.ink, animation: 'bk-slide 250ms var(--b-animation-easing-enter, cubic-bezier(0,0,0.2,1))' })
        },
          h('div', { style: { position: 'relative', flexShrink: 0, display: 'flex', alignItems: 'center', minHeight: 64, padding: 'var(--b-spacer-070) var(--b-spacer-130) var(--b-spacer-070) var(--b-spacer-090)', boxSizing: 'border-box', background: 'var(--b-color-background-modal)' } },
            h('h2', { style: { flex: 1, minWidth: 0, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'var(--b-text-title-font-family)', fontSize: 'var(--b-text-title-font-size)', fontWeight: 'var(--b-text-title-font-weight)', lineHeight: 'var(--b-text-title-line-height)', color: C.ink } }, p.title),
            h('div', { style: { position: 'absolute', top: 0, right: 'var(--b-spacer-090)', height: 64, display: 'flex', alignItems: 'center' } },
              h(IconBtn, { icon: 'cross', variant: 'tertiary', onClick: p.onClose, 'aria-label': 'Close' }))),
          p.children));
    }
    /* Short intro line directly under the Sidepanel title. */
    function SidepanelSubheader(p) {
      return h('div', { style: Object.assign({}, BODY, { flexShrink: 0, padding: '0 var(--b-spacer-130) var(--b-spacer-020) var(--b-spacer-090)', color: C.sec }) }, p.children);
    }
    function SidepanelContent(p) {
      return h('div', { id: p.id, className: 'bk-scroll', style: { flex: 1, minHeight: 0, overflow: 'auto', padding: '0 var(--b-spacer-090) var(--b-spacer-090)' } }, p.children);
    }
    function SidepanelActions(p) {
      return h('div', { style: { flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 'var(--b-spacer-040)', padding: 'var(--b-spacer-070) var(--b-spacer-090)', background: 'var(--b-color-background-modal)', borderBottomLeftRadius: 'var(--b-border-radius-l)' } }, p.children);
    }

    /* Bento Modal (base-modal): small 480 / medium 600 / large 800, sticky header and actions. */
    function Modal(p) {
      var open = p.open !== false;
      useEscape(open, p.onClose);
      if (!open) return null;
      var w = { small: 480, medium: 600, large: 800 }[p.size || 'medium'] || p.size;
      return h('div', { style: { position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'calc(1em + 3px)', boxSizing: 'border-box' } },
        h('div', { onClick: p.onClose, style: { position: 'absolute', inset: 0, background: 'rgba(0,18,34,0.5)', animation: 'bk-fade 150ms linear' } }),
        h('div', {
          role: 'dialog', 'aria-modal': 'true', 'aria-label': p.title,
          style: Object.assign({}, BODY, { position: 'relative', width: w, maxWidth: '100%', maxHeight: '100%', display: 'flex', flexDirection: 'column', background: 'var(--b-color-background-modal)', borderRadius: 'var(--b-border-radius-l)', boxShadow: 'var(--b-shadow-high)', color: C.ink, animation: 'bk-rise 150ms var(--b-animation-easing-enter, cubic-bezier(0,0,0.2,1))' })
        },
          h('div', { style: { position: 'relative', flexShrink: 0, padding: '19px var(--b-spacer-130) 19px var(--b-spacer-090)' } },
            h('div', { style: { fontFamily: 'var(--b-text-title-font-family)', fontSize: 'var(--b-text-title-m-font-size)', fontWeight: 'var(--b-text-title-m-font-weight)', lineHeight: 'var(--b-text-title-m-line-height)' } }, p.title),
            p.description ? h('div', { style: { color: C.sec, marginTop: 'var(--b-spacer-020)' } }, p.description) : null,
            h('div', { style: { position: 'absolute', top: 15, right: 'var(--b-spacer-090)' } }, h(IconBtn, { icon: 'cross', variant: 'tertiary', onClick: p.onClose, 'aria-label': 'Close' }))),
          p.children));
    }
    function ModalContent(p) {
      return h('div', { id: p.id, className: 'bk-scroll', style: { flex: 1, minHeight: 0, overflow: 'auto', padding: '0 var(--b-spacer-090) var(--b-spacer-070)' } }, p.children);
    }
    function ModalActions(p) {
      return h('div', { style: { flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 'var(--b-spacer-040)', padding: 'var(--b-spacer-070) var(--b-spacer-090)', borderTop: '1px solid ' + C.sep } }, p.children);
    }

    /* Bento FileUploader drop area. onFiles(File[]). */
    function FileUploader(p) {
      var d = useState(false); var drag = d[0], setDrag = d[1];
      var hv = useState(false); var hover = hv[0], setHover = hv[1];
      var inp = useRef(null);
      var dis = !!p.disabled;
      var err = !!p.error;
      var send = function (files) { var arr = Array.prototype.slice.call(files || []); if (arr.length && p.onFiles) p.onFiles(arr); };
      var browse = function () { if (dis) return; if (p.onBrowse) { p.onBrowse(); return; } if (inp.current) { inp.current.value = ''; inp.current.click(); } };
      var bg = dis ? C.bgDis : drag ? 'var(--b-color-background-success-weak)' : err ? 'var(--b-color-background-critical-weak)' : hover ? 'var(--b-color-background-primary-hover)' : C.bg;
      var bd = dis ? '2px dashed ' + C.outlineDis : drag ? '2px solid var(--b-color-outline-success)' : err ? '2px solid ' + C.outlineCrit : '2px dashed ' + C.outline;
      var iconBg = drag ? 'var(--b-color-background-success-strong)' : err ? 'var(--b-color-background-critical-strong)' : 'var(--b-color-background-tertiary)';
      var iconFg = drag || err ? 'var(--b-color-label-on-color, #fff)' : C.ink;
      return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 'var(--b-spacer-040)' } },
        p.label ? h('span', { style: Object.assign({}, BODY, { fontWeight: 'var(--b-text-body-stronger-font-weight)' }) }, p.label) : null,
        h('div', {
          role: 'button', tabIndex: dis ? -1 : 0, className: 'bk-focus', 'aria-disabled': dis ? 'true' : undefined, 'aria-label': (p.title || 'Upload a file') + ' ' + (p.buttonLabel || 'Select file'),
          onClick: browse, onKeyDown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); browse(); } },
          onMouseEnter: function () { setHover(true); }, onMouseLeave: function () { setHover(false); },
          onDragOver: function (e) { e.preventDefault(); if (!dis && !drag) setDrag(true); },
          onDragLeave: function () { setDrag(false); },
          onDrop: function (e) { e.preventDefault(); setDrag(false); if (!dis) send(e.dataTransfer && e.dataTransfer.files); },
          style: { display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: 'var(--b-spacer-080) var(--b-spacer-090)', background: bg, border: bd, borderRadius: 'var(--b-border-radius-m)', cursor: dis ? 'not-allowed' : 'pointer', transition: 'background-color 100ms linear' }
        },
          h('span', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, boxSizing: 'border-box', padding: 8, borderRadius: 'var(--b-border-radius-xl)', background: iconBg, color: iconFg, pointerEvents: 'none' } }, h(Icon, { name: 'upload', size: 16 })),
          h('span', { style: Object.assign({}, BODY, { marginTop: 'var(--b-spacer-060)', color: dis ? C.dis : C.ink, fontWeight: 'var(--b-text-body-stronger-font-weight)', pointerEvents: 'none' }) }, p.title || 'Drag and drop a file here'),
          p.description ? h('span', { style: Object.assign({}, BODY, { marginTop: 'var(--b-spacer-020)', color: C.sec, pointerEvents: 'none' }) }, p.description) : null,
          h('span', { style: Object.assign({}, BODY, { marginTop: 'var(--b-spacer-060)', padding: '3px 9px', border: '1px solid ' + (dis ? C.outlineDis : 'var(--b-color-outline-secondary)'), borderRadius: 'var(--b-border-radius-m)', background: C.bg, color: dis ? C.dis : C.ink, fontWeight: 'var(--b-text-body-stronger-font-weight)', pointerEvents: 'none' }) }, p.buttonLabel || 'Select file'),
          p.restrictions ? h('span', { style: Object.assign({}, CAPTION, { marginTop: 'var(--b-spacer-040)', color: err ? 'var(--b-color-label-on-background-critical-weak)' : C.sec, pointerEvents: 'none' }) }, p.restrictions) : null,
          p.children ? h('div', { onClick: function (e) { e.stopPropagation(); }, onKeyDown: function (e) { e.stopPropagation(); }, style: { marginTop: 'var(--b-spacer-070)', width: '100%', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 'var(--b-spacer-040)', cursor: 'default' } }, p.children) : null),
        h('input', {
          id: p.inputId, ref: inp, type: 'file', accept: p.accept, tabIndex: -1, 'aria-hidden': 'true',
          onChange: function (e) { send(e.target.files); },
          style: { position: 'absolute', width: 1, height: 1, margin: -1, padding: 0, border: 0, overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap' }
        }));
    }

    /* Bento FileCard. loading swaps the remove button for a spinner while the file is checked. */
    function FileCard(p) {
      var err = !!p.error;
      var Spin = DS().LoadingIndicator;
      return h('div', { 'aria-busy': p.loading ? 'true' : undefined, style: { display: 'flex', alignItems: 'center', gap: 'var(--b-spacer-040)', padding: 'var(--b-spacer-040) var(--b-spacer-060)', minHeight: 40, boxSizing: 'border-box', borderRadius: 'var(--b-border-radius-m)', background: err ? 'var(--b-color-background-critical-weak)' : C.bgSec } },
        h('span', { style: { display: 'flex', flexShrink: 0, color: err ? C.crit : C.sec } }, h(Icon, { name: err ? 'warning-filled' : 'document-1', size: 16 })),
        h('div', { style: { flex: 1, minWidth: 0 } },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 'var(--b-spacer-040)' } },
            h('span', { style: Object.assign({}, BODY, { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: C.ink }) }, p.name),
            p.meta ? h('span', { style: Object.assign({}, BODY, { flexShrink: 0, whiteSpace: 'nowrap', color: C.sec }) }, p.meta) : null),
          err ? h('div', { style: Object.assign({}, CAPTION, { marginTop: 'var(--b-spacer-020)', color: 'var(--b-color-label-on-background-critical-weak)' }) }, p.error) : null),
        p.loading
          ? h('span', { style: { display: 'flex', flexShrink: 0, padding: '0 var(--b-spacer-030)' } }, Spin ? h(Spin, { size: 16 }) : null)
          : p.onRemove ? h('span', { style: { display: 'flex', flexShrink: 0 } }, h(IconBtn, { icon: 'bin', variant: 'tertiary', condensed: true, onClick: p.onRemove, 'aria-label': p.removeLabel || 'Remove file' })) : null);
    }

    /* Bento AccordionItem, controlled: open + onToggle(nextOpen). contained drops the outer borders
       and indents the header so it can sit inside a bordered card. card turns the item into a
       collapsible Bento Card (outline-primary border, radius l, 16px padding, card title type).
       description sits under the title; meta is plain text, tagLabel/tagVariant/tagIcon render a Bento Tag. */
    function Accordion(p) {
      var cid = useUid('bk-acc');
      var bid = p.id || cid + '-btn';
      var hv = useState(false); var hover = hv[0], setHover = hv[1];
      var open = !!p.open;
      var card = !!p.card;
      var line = '1px solid var(--b-color-outline-primary)';
      var inset = p.contained ? 'var(--b-spacer-070)' : '0';
      var wrap = card
        ? { border: line, borderRadius: 'var(--b-border-radius-l)', overflow: 'hidden', background: C.bg }
        : { borderTop: line, borderBottom: p.contained ? 0 : line };
      var Tag = DS().Tag;
      var titleStyle = card
        ? { fontFamily: 'var(--b-text-title-font-family)', fontSize: 'var(--b-text-title-font-size)', fontWeight: 'var(--b-text-title-font-weight)', lineHeight: 'var(--b-text-title-line-height)' }
        : { fontWeight: 'var(--b-text-body-stronger-font-weight)' };
      return h('div', { style: wrap },
        h('button', {
          type: 'button', id: bid, className: 'bk-focus', 'aria-expanded': open ? 'true' : 'false', 'aria-controls': cid,
          onClick: function () { if (p.onToggle) p.onToggle(!open); },
          onMouseEnter: function () { setHover(true); }, onMouseLeave: function () { setHover(false); },
          style: Object.assign({}, BODY, { display: 'flex', alignItems: card ? 'flex-start' : 'center', gap: card ? 'var(--b-spacer-060)' : 'var(--b-spacer-070)', width: '100%', margin: 0, padding: card ? '16px' : 'var(--b-spacer-060) var(--b-spacer-070) var(--b-spacer-060) ' + inset, border: 0, borderRadius: !card && p.contained && !open ? '0 0 var(--b-border-radius-m) var(--b-border-radius-m)' : 0, background: hover ? 'var(--b-color-background-primary-hover)' : 'transparent', color: C.ink, cursor: 'pointer', textAlign: 'left' })
        },
          h('span', { style: { display: 'flex', flexShrink: 0, paddingTop: card ? 4 : 0 } }, h(Icon, { name: open ? 'chevron-up' : 'chevron-down', size: 16 })),
          h('span', { style: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 'var(--b-spacer-020)' } },
            h('span', { style: titleStyle }, p.title),
            p.description ? h('span', { style: { color: C.sec } }, p.description) : null),
          p.tagLabel && Tag ? h('span', { 'data-acc-meta': '', 'data-tone': p.tagVariant || 'grey', style: { display: 'flex', flexShrink: 0, paddingTop: card ? 2 : 0 } }, h(Tag, { label: p.tagLabel, variant: p.tagVariant || 'grey', icon: p.tagIcon || undefined })) : null,
          p.meta ? h('span', { 'data-acc-meta': '', style: { flexShrink: 0, color: C.sec } }, p.meta) : null),
        open ? h('div', { id: cid, role: 'region', 'aria-labelledby': bid, style: { padding: card ? '0 16px 16px' : 'var(--b-spacer-020) ' + inset + ' var(--b-spacer-070)' } }, p.children) : null);
    }

    /* Bento PaymentMethod: logo from Adyen's checkout logo CDN (same source as bento-vue2). */
    function PaymentMethod(p) {
      var b = useState(false); var bad = b[0], setBad = b[1];
      return h('span', { style: { display: 'flex', alignItems: 'center', minWidth: 0 } },
        bad || !p.type
          ? h('span', { 'aria-hidden': 'true', style: { width: 40, height: 26, flexShrink: 0, borderRadius: 'var(--b-border-radius-s)', background: C.bgSec } })
          : h('img', { src: LOGO_CDN + p.type + '.svg', alt: '', width: 40, height: 26, onError: function () { setBad(true); }, style: { display: 'block', width: 40, height: 26, flexShrink: 0 } }),
        h('span', { style: Object.assign({}, BODY, { paddingLeft: 'var(--b-spacer-060)', color: C.ink }) }, p.label));
    }

    /* Bento Link (link.scss): inline, inherits font and weight, underlined until hover.
       Default uses the label colour (as in Customer Area side panels); variant 'quiet' | 'primary' map to Bento's. */
    function Link(p) {
      var cls = 'bk-link' + (p.variant === 'quiet' ? ' bk-link--quiet' : p.variant === 'primary' ? ' bk-link--primary' : '');
      return h('a', { href: p.href || '#', className: cls, onClick: p.onClick, target: p.external ? '_blank' : undefined, rel: p.external ? 'noopener noreferrer' : undefined }, p.children);
    }

    function PageHeader(p) {
      return h('div', { style: { display: 'flex', alignItems: 'flex-start', gap: 'var(--b-spacer-110)', marginBottom: p.gap != null ? p.gap : 'var(--b-spacer-090)' } },
        h('div', { style: { flex: 1, minWidth: 0 } },
          h('h1', { style: { margin: 'var(--b-spacer-010) 0 0', fontFamily: 'var(--b-text-title-font-family)', fontSize: 'var(--b-text-title-l-font-size)', fontWeight: 'var(--b-text-title-l-font-weight)', lineHeight: 'var(--b-text-title-l-line-height)', color: C.ink } }, p.title),
          p.description ? h('p', { style: Object.assign({}, BODY, { margin: 'var(--b-spacer-020) 0 0', color: C.sec, maxWidth: 760 }) }, p.description) : null),
        p.children ? h('div', { style: { display: 'flex', gap: 'var(--b-spacer-040)', flexShrink: 0 } }, p.children) : null);
    }

    /* Bento FormLayoutTitle */
    function FormTitle(p) {
      return h('div', { style: { display: 'flex', flexDirection: 'column', marginTop: p.subsection ? 'var(--b-spacer-080)' : 0 } },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 'var(--b-spacer-040)' } },
          h('span', { style: { fontFamily: 'var(--b-text-title-font-family)', fontSize: 'var(--b-text-title-font-size)', fontWeight: 'var(--b-text-title-font-weight)', lineHeight: 'var(--b-text-title-line-height)', color: C.ink } }, p.title),
          p.children),
        p.description ? h('span', { style: Object.assign({}, BODY, { marginTop: 'var(--b-spacer-020)', color: C.sec }) }, p.description) : null);
    }

    /* Bento StructuredList: items [{ label, value, lang? }], layout '33-66' | '42-58' | '50-50'. */
    function StructuredList(p) {
      var first = { '25-75': '25%', '33-66': '33.3%', '42-58': '42%', '50-50': '50%' }[p.layout || '33-66'] || '33.3%';
      return h('dl', { style: Object.assign({}, BODY, { margin: 0 }) }, (p.items || []).map(function (it, i) {
        return h('div', { key: i, style: { display: 'flex', padding: 'var(--b-spacer-030) 0' } },
          h('dt', { style: { flex: '0 0 ' + first, paddingRight: 'var(--b-spacer-040)', color: C.sec, boxSizing: 'border-box' } }, it.label),
          h('dd', { lang: it.lang, style: { margin: 0, flex: 1, minWidth: 0, color: C.ink, wordBreak: 'break-word', whiteSpace: 'pre-line' } }, it.value == null || it.value === '' ? '\u2014' : it.value));
      }));
    }

    /* Data grid styling for small read-only tables. columns [{ key, label, width?, mono?, lang?, tone? }].
       A row may carry `<key>Color` to tint one cell and `attr` for rowAttr. */
    function Table(p) {
      var cols = p.columns || [];
      var tmpl = cols.map(function (c) { return c.width || 'minmax(0,1fr)'; }).join(' ');
      var cell = function (c) { return { padding: 'var(--b-spacer-050) var(--b-spacer-060)', minWidth: 0, overflowWrap: 'break-word', wordBreak: 'normal', fontFamily: c.mono ? 'var(--b-font-family-secondary, var(--b-text-body-font-family))' : undefined }; };
      var mw = p.minWidth || null;
      return h('div', { role: 'table', 'aria-label': p.ariaLabel, style: Object.assign({}, BODY, { border: '1px solid var(--b-color-outline-primary)', borderRadius: 'var(--b-border-radius-m)', overflowX: mw ? 'auto' : 'hidden', overflowY: 'hidden', background: C.bg }) },
        h('div', { role: 'row', style: { display: 'grid', gridTemplateColumns: tmpl, minWidth: mw || undefined, borderBottom: '1px solid ' + C.sep, background: C.bg } },
          cols.map(function (c) { return h('div', { key: c.key, role: 'columnheader', style: Object.assign(cell(c), CAPTION, { color: C.sec, fontWeight: 'var(--b-text-caption-stronger-font-weight, 500)', fontFamily: 'var(--b-text-body-font-family)' }) }, c.label); })),
        h('div', { className: 'bk-scroll', style: { minWidth: mw || undefined, maxHeight: p.maxHeight || 'none', overflowY: p.maxHeight ? 'auto' : 'visible' } },
          (p.rows || []).map(function (r, i) {
            var clickable = !!p.onRowClick;
            var attrs = { key: i, role: 'row', style: { display: 'grid', gridTemplateColumns: tmpl, borderTop: i ? '1px solid ' + C.sep : 0, cursor: clickable ? 'pointer' : undefined } };
            if (p.rowAttr) attrs[p.rowAttr] = r.attr;
            if (clickable) {
              attrs.tabIndex = 0;
              attrs.onClick = function () { p.onRowClick(r, i); };
              attrs.onKeyDown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.onRowClick(r, i); } };
              attrs.onMouseEnter = function (e) { e.currentTarget.style.background = 'var(--b-color-background-primary-hover)'; };
              attrs.onMouseLeave = function (e) { e.currentTarget.style.background = ''; };
            }
            return h('div', attrs, cols.map(function (c) {
              var tone = r[c.key + 'Color'] || (c.tone === 'critical' ? C.crit : c.tone === 'secondary' ? C.sec : C.ink);
              return h('div', { key: c.key, role: 'cell', lang: c.lang, style: Object.assign(cell(c), { color: tone }) }, r[c.key]);
            }));
          })));
    }

    /* Bento SummaryGrid (numeric items). items [{ label, value, tone? }] */
    function SummaryGrid(p) {
      var items = p.items || [];
      return h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(' + items.length + ', minmax(0,1fr))', border: '1px solid var(--b-color-outline-primary)', borderRadius: 'var(--b-border-radius-l)', background: C.bg } },
        items.map(function (it, i) {
          var tone = it.tone === 'critical' ? C.crit : it.tone === 'success' ? 'var(--b-color-label-success, ' + C.ink + ')' : C.ink;
          return h('div', { key: i, style: { padding: 'var(--b-spacer-070)', borderLeft: i ? '1px solid ' + C.sep : 0 } },
            h('div', { style: Object.assign({}, BODY, { color: C.sec }) }, it.label),
            h('div', { style: { marginTop: 'var(--b-spacer-020)', fontFamily: 'var(--b-text-title-font-family)', fontSize: 'var(--b-text-title-m-font-size)', fontWeight: 'var(--b-text-title-m-font-weight)', lineHeight: 'var(--b-text-title-m-line-height)', color: tone } }, it.value));
        }));
    }

    window.BentoKit = {
      Dropdown: Dropdown, PhoneField: PhoneField, LangInput: LangInput, FieldGroup: FieldGroup,
      Sidepanel: Sidepanel, SidepanelSubheader: SidepanelSubheader, SidepanelContent: SidepanelContent, SidepanelActions: SidepanelActions,
      Modal: Modal, ModalContent: ModalContent, ModalActions: ModalActions,
      FileUploader: FileUploader, FileCard: FileCard, Accordion: Accordion, PaymentMethod: PaymentMethod, Link: Link,
      PageHeader: PageHeader, FormTitle: FormTitle, StructuredList: StructuredList, Table: Table, SummaryGrid: SummaryGrid
    };
  }
  if (window.React) define();
  else { var t = setInterval(function () { if (window.React) { clearInterval(t); define(); } }, 10); }
})();
