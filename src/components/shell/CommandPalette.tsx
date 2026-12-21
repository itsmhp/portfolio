import { useEffect, useMemo, useRef, useState } from 'react';
import './command-palette.css';
import { Kbd } from '@/components/base/kbd/kbd'; // BoardUI
import { EmptyState } from '@/components/ui/empty-state'; // affectUI
import '@/styles/ui.css';

type Command = { id: string; label: string; hint: string; run: () => void };

type Props = {
  sections: { id: string; label: string }[];
  pages: { href: string; label: string }[];
  links: { label: string; href: string; note: string }[];
};

export default function CommandPalette({ sections, pages, links }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const ranCommand = useRef(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const commands = useMemo<Command[]>(
    () => [
      ...sections.map((s) => ({
        id: `go-${s.id}`,
        label: s.label,
        hint: 'Section',
        run: () => {
          const el = document.getElementById(s.id);
          if (!el) return;
          // Focus moves to the section so keyboard users continue from there
          if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
          el.focus({ preventScroll: true });
          // Instant jump: a palette is for getting somewhere, not for watching the page move
          el.scrollIntoView({ behavior: 'auto' });
          history.replaceState(null, '', `#${s.id}`);
        },
      })),
      ...pages
        .map((p) => ({
          id: `page-${p.href}`,
          label: p.label,
          hint: 'Page',
          run: () => {
            location.href = p.href;
          },
        })),
      ...links.map((l) => ({
        id: `link-${l.label}`,
        label: `Open ${l.label}`,
        hint: l.note,
        run: () => window.open(l.href, '_blank', 'noopener'),
      })),
    ],
    [sections, pages, links],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => `${c.label} ${c.hint}`.toLowerCase().includes(q));
  }, [commands, query]);

  const open = () => {
    const d = dialogRef.current;
    if (!d || d.open) return;
    opener.current = document.activeElement as HTMLElement;
    setQuery('');
    setActive(0);
    d.showModal();
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const close = () => dialogRef.current?.close();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        dialogRef.current?.open ? close() : open();
      }
    };
    const triggers = Array.from(document.querySelectorAll<HTMLElement>('[data-palette-open]'));
    triggers.forEach((t) => t.addEventListener('click', open));
    document.addEventListener('keydown', onKey);

    const d = dialogRef.current;
    const onClose = () => {
      if (ranCommand.current) {
        ranCommand.current = false;
        return;
      }
      opener.current?.focus({ preventScroll: true });
    };
    d?.addEventListener('close', onClose);
    return () => {
      triggers.forEach((t) => t.removeEventListener('click', open));
      document.removeEventListener('keydown', onKey);
      d?.removeEventListener('close', onClose);
    };
  }, []);

  useEffect(() => setActive(0), [query]);

  const runAt = (i: number) => {
    const cmd = results[i];
    if (!cmd) return;
    // Section jumps take focus themselves; other commands return focus to the opener
    ranCommand.current = cmd.id.startsWith('go-');
    close();
    if (!ranCommand.current) opener.current?.focus({ preventScroll: true });
    cmd.run();
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (results.length ? (a + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (results.length ? (a - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runAt(active);
    }
  };

  const activeId = results[active] ? `cmd-${results[active].id}` : undefined;

  return (
    <dialog
      ref={dialogRef}
      className="palette"
      aria-label="Jump to"
      onClick={(e) => {
        if (e.target === dialogRef.current) close();
      }}
    >
      <div className="palette-box">
        <label className="palette-label" htmlFor="palette-input">
          Jump to a section, link or setting
        </label>
        <input
          ref={inputRef}
          id="palette-input"
          className="palette-input"
          type="text"
          autoComplete="off"
          spellCheck={false}
          placeholder="Type to filter, for example Infsight"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={activeId}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onInputKey}
        />
        {results.length > 0 ? (
          <ul id="palette-list" className="palette-list" role="listbox" aria-label="Results">
            {results.map((c, i) => (
              <li
                key={c.id}
                id={`cmd-${c.id}`}
                role="option"
                aria-selected={i === active}
                className="palette-item"
                onMouseMove={() => setActive(i)}
                onClick={() => runAt(i)}
              >
                <span>{c.label}</span>
                <span className="palette-hint">{c.hint}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div role="status">
            <EmptyState bare title={`Nothing matches "${query}"`} text="Try a section name such as Career or Contact." />
          </div>
        )}
        <p className="palette-foot">
          <span><Kbd>↑</Kbd> <Kbd>↓</Kbd> to move</span>
          <span><Kbd>Enter</Kbd> to open</span>
          <span><Kbd>Esc</Kbd> to close</span>
        </p>
      </div>
    </dialog>
  );
}
